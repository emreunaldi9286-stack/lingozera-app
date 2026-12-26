import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, uploadBookMedia } from "@/lib/supabase/admin";
import { formatUserFriendlyAiError } from "@/lib/ai/gemini";
import {
  generateStoryWithGemini,
  type DbVisualMode,
} from "@/lib/ai/storyGenerator";
import {
  BookImageCircuitBreaker,
  generateBookSceneImage,
  type SceneImageResult,
} from "@/lib/ai/imageProvider";
import { getActiveTtsProvider, resolveNarratorVoice } from "@/lib/tts";
import {
  mapDbBookToShowcase,
  toCefrLevel,
  type DbBookPageRow,
  type DbBookRow,
} from "@/lib/supabase/mappers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface GenerateBookRequestBody {
  cefrLevel?: string;
  targetPages?: number;
  targetWords?: string[];
  excludedGrammarCodes?: string[];
  topicText?: string;
  interests?: string[];
  visualMode?: "visual" | "text_only" | "low_visual" | "rich_visual";
  visualFrequency?: "low" | "rich" | "ai_auto";
  visualQuality?: "standard" | "studio_hd" | "ai_auto";
  artStyle?: string;
  narratorVoiceId?: string;
}

/**
 * Deterministik Sunucu Maliyet Hesabı (SOP 00 & GEMINI.md):
 * İstemciden gelen kredi sayısına ASLA güvenilmez; görsel modundan doğrudan hesaplanır.
 */
function resolveVisualModeAndCost(body: GenerateBookRequestBody): {
  dbVisualMode: DbVisualMode;
  creditCost: 1 | 2 | 4;
} {
  if (body.visualMode === "text_only") {
    return { dbVisualMode: "text_only", creditCost: 1 };
  }
  if (body.visualMode === "low_visual" || body.visualFrequency === "low") {
    return { dbVisualMode: "low_visual", creditCost: 2 };
  }
  return { dbVisualMode: "rich_visual", creditCost: 4 };
}

function shouldGenerateImageForPage(
  dbVisualMode: DbVisualMode,
  pageNumber: number,
  totalPages: number
): boolean {
  if (dbVisualMode === "text_only") return false;
  if (dbVisualMode === "rich_visual") return true;
  // low_visual (2 kredi): kapak + ilk sayfa + orta/son kritik sahneler (en fazla 2-3 sahne)
  if (pageNumber === 1) return true;
  if (totalPages >= 4 && pageNumber === Math.ceil(totalPages / 2)) return true;
  if (totalPages >= 6 && pageNumber === totalPages) return true;
  return false;
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;

  async function runner() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const count = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: count }, () => runner()));
  return results;
}

export async function POST(request: NextRequest) {
  // 1. OTURUM DOĞRULAMA (Misafir / oturumsuz istek 401 ile kesin reddedilir)
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      {
        ok: false,
        code: "UNAUTHORIZED",
        error:
          "Kişiye özel kitap üretebilmek için önce Lingozera hesabınızla giriş yapmalısınız.",
      },
      { status: 401 }
    );
  }

  let body: GenerateBookRequestBody;
  try {
    body = (await request.json()) as GenerateBookRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek verisi." },
      { status: 400 }
    );
  }

  const isAdmin =
    String(user.app_metadata?.role || "").toLowerCase() === "admin";

  // 2. DETERMİNİSTİK MALİYET HESABI
  const { dbVisualMode, creditCost } = resolveVisualModeAndCost(body);
  const cefrLevel = toCefrLevel(body.cefrLevel, "B1+");
  const requestedPages = Math.min(
    10,
    Math.max(3, Number(body.targetPages) || 4)
  );
  const targetWords = Array.isArray(body.targetWords)
    ? body.targetWords
        .map((w) => String(w).trim())
        .filter(Boolean)
        .slice(0, 18)
    : [];
  const excludedGrammarCodes = Array.isArray(body.excludedGrammarCodes)
    ? body.excludedGrammarCodes
        .map((c) => String(c).trim())
        .filter((c) => /^LG-\d{2}$/.test(c))
        .slice(0, 30)
    : [];
  const topicText =
    typeof body.topicText === "string" ? body.topicText.trim().slice(0, 600) : "";
  const interests = Array.isArray(body.interests)
    ? body.interests
        .map((i) => String(i).trim())
        .filter(Boolean)
        .slice(0, 8)
    : [];
  const artStyle =
    typeof body.artStyle === "string" && body.artStyle.trim().length > 0
      ? body.artStyle.trim().slice(0, 60)
      : "Sinematik Film Kalitesi";
  const visualQuality =
    body.visualQuality === "standard" ||
    body.visualQuality === "studio_hd" ||
    body.visualQuality === "ai_auto"
      ? body.visualQuality
      : "studio_hd";
  const voiceOption = resolveNarratorVoice(body.narratorVoiceId);

  const admin = createAdminClient();
  const bookId = crypto.randomUUID();

  // 3. ATOMİK KREDİ DÜŞÜMÜ (ÖNCE KREDİ KONTROLÜ — Yetersizse Gemini'ye TEK İSTEK BİLE ATILMAZ!)
  const { data: balanceAfterSpend, error: spendError } = await admin.rpc(
    "spend_credits",
    {
      p_user_id: user.id,
      p_amount: creditCost,
      p_reason: "book_generation",
      p_reference_id: bookId,
    }
  );

  if (spendError) {
    const msg = spendError.message || "";
    const isInsufficient =
      spendError.code === "P0001" ||
      msg.toLowerCase().includes("insufficient credits");

    if (isInsufficient) {
      const { data: prof } = await admin
        .from("profiles")
        .select("credit_balance")
        .eq("id", user.id)
        .maybeSingle();

      return NextResponse.json(
        {
          ok: false,
          code: "INSUFFICIENT_CREDITS",
          error:
            "Yetersiz kredi. Yeni kişisel kitap üretmek için Shopier kredi paketlerinden yükleyebilirsiniz.",
          requiredCredits: creditCost,
          creditBalance: Number(prof?.credit_balance ?? 0),
        },
        { status: 402 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: "CREDIT_ERROR",
        error: "Kredi bakiyesi doğrulanırken bir sorun oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }

  let bookRowInserted = false;

  // 4. KENDİ KENDİNİ İYİLEŞTİREN ÜRETİM HATTI (Herhangi bir hatada otomatik refund_credits)
  try {
    // 4A. Gemini 2.5 Flash — Yapılandırılmış JSON Comprehensible Input Hikâyesi
    const story = await generateStoryWithGemini({
      cefrLevel,
      pageCount: requestedPages,
      targetWords,
      excludedGrammarCodes,
      topicText,
      interests,
      visualMode: dbVisualMode,
      artStyle,
    });

    // 4B + 4C (1. Faz): Nöral TTS (4 paralel kanal, 15 sn koruma) + Kapak Görseli (Cloudflare FLUX) AYNI ANDA!
    // Böylece 401/403/429 gibi bir yetki/kota sorunu varsa Devre Kesici anında kilitlenir ve toplam süre ~20-35 sn içinde biter.
    const ttsProvider = getActiveTtsProvider();
    const imageCircuitBreaker = new BookImageCircuitBreaker();

    const ttsPromise = runWithConcurrency(story.pages, 4, async (page) => {
      try {
        const synth = await Promise.race([
          ttsProvider.synthesize({
            text: page.sentences.map((s) => s.en).join(" "),
            voiceId: voiceOption.id,
            sentences: page.sentences.map((s) => ({
              id: s.id,
              en: s.en,
              tr: s.tr,
              chunks: s.chunks,
            })),
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("TTS_TIMEOUT")), 15000)
          ),
        ]);

        const audioPublicUrl = await uploadBookMedia({
          storagePath: `books/${user.id}/${bookId}/audio/page-${page.pageNumber}.mp3`,
          buffer: synth.audioBuffer,
          contentType: "audio/mpeg",
        });

        return {
          audioUrl: audioPublicUrl,
          durationMs: synth.durationMs,
          sentencesJson: synth.sentences.map((s) => ({
            id: s.id,
            en: s.en,
            tr: s.tr || "",
            start_ms: s.start_ms,
            end_ms: s.end_ms,
            chunks: s.chunks,
          })),
        };
      } catch {
        // Edge TTS anlık ağ hatası yaşarsa kitabı iptal etme; okuyucu /api/tts ile yeniden sentezleyebilir
        return {
          audioUrl: null,
          durationMs: page.sentences.length * 4200,
          sentencesJson: page.sentences.map((s) => ({
            id: s.id,
            en: s.en,
            tr: s.tr,
            chunks: s.chunks,
          })),
        };
      }
    });

    const coverPromise: Promise<SceneImageResult | null> =
      dbVisualMode !== "text_only"
        ? generateBookSceneImage(
            {
              prompt: story.coverImagePrompt,
              artStyle,
              title: story.title,
              captionTr: story.subtitleTr,
              isCover: true,
              visualMode: dbVisualMode,
              visualQuality,
              storagePath: `books/${user.id}/${bookId}/images/cover`,
            },
            imageCircuitBreaker
          )
        : Promise.resolve(null);

    const [ttsResults, coverResult] = await Promise.all([
      ttsPromise,
      coverPromise,
    ]);

    let coverImageUrl: string | null = null;
    let firstImageFallbackReasonTr: string | null = null;
    let firstImageDiagCode: string | null = null;
    let realImagesGenerated = 0;
    let fallbackImagesUsed = 0;
    let usedFluxModel = false;
    let usedSdxlBackupModel = false;

    if (coverResult) {
      coverImageUrl = coverResult.url;
      if (coverResult.fallbackUsed) {
        fallbackImagesUsed += 1;
        if (!firstImageFallbackReasonTr && coverResult.fallbackReasonTr) {
          firstImageFallbackReasonTr = coverResult.fallbackReasonTr;
        }
        if (!firstImageDiagCode && coverResult.diagnosticCode) {
          firstImageDiagCode = coverResult.diagnosticCode;
        }
      } else if (coverResult.url) {
        realImagesGenerated += 1;
        if (coverResult.provider === "cloudflare-flux") {
          usedFluxModel = true;
        } else if (coverResult.provider === "cloudflare-sdxl") {
          usedSdxlBackupModel = true;
        }
      }
    }

    // 4C (2. Faz): Sayfa Görselleri — Cloudflare FLUX için 3'lü paralel grup (devre kesici açıksa 4'lü anlık SVG yedeği)
    const pageImageResults =
      dbVisualMode === "text_only"
        ? story.pages.map(() => null)
        : await runWithConcurrency(
            story.pages,
            imageCircuitBreaker.isCloudflareBlocked() ? 4 : 3,
            async (page) => {
              if (
                !shouldGenerateImageForPage(
                  dbVisualMode,
                  page.pageNumber,
                  story.pages.length
                )
              ) {
                return null;
              }
              return generateBookSceneImage(
                {
                  prompt: page.imagePrompt,
                  artStyle,
                  title: story.title,
                  captionTr: page.illustrationCaptionTr,
                  pageNumber: page.pageNumber,
                  isCover: false,
                  visualMode: dbVisualMode,
                  visualQuality,
                  storagePath: `books/${user.id}/${bookId}/images/page-${page.pageNumber}`,
                },
                imageCircuitBreaker
              );
            }
          );

    const pageImageUrls = pageImageResults.map((res) => {
      if (!res) return null;
      if (res.fallbackUsed) {
        fallbackImagesUsed += 1;
        if (!firstImageFallbackReasonTr && res.fallbackReasonTr) {
          firstImageFallbackReasonTr = res.fallbackReasonTr;
        }
        if (!firstImageDiagCode && res.diagnosticCode) {
          firstImageDiagCode = res.diagnosticCode;
        }
      } else if (res.url) {
        realImagesGenerated += 1;
        if (res.provider === "cloudflare-flux") {
          usedFluxModel = true;
        } else if (res.provider === "cloudflare-sdxl") {
          usedSdxlBackupModel = true;
        }
      }
      return res.url;
    });

    let adminImageStatusTr: string | undefined;
    if (isAdmin && dbVisualMode !== "text_only") {
      if (realImagesGenerated > 0 && fallbackImagesUsed === 0) {
        adminImageStatusTr =
          usedSdxlBackupModel && !usedFluxModel
            ? "Gerçek AI görseller Cloudflare Workers AI (SDXL yedek modeli) ile üretildi."
            : "Gerçek AI görseller Cloudflare Workers AI (FLUX) ile üretildi.";
      } else if (realImagesGenerated > 0 && fallbackImagesUsed > 0) {
        const diagSuffix = firstImageDiagCode
          ? ` [Tanı: ${firstImageDiagCode}]`
          : "";
        adminImageStatusTr = `Kısmi Cloudflare AI görsel üretildi (${realImagesGenerated} gerçek AI, ${fallbackImagesUsed} 0 TL stilize sahne yedeği)${diagSuffix}.`;
      } else {
        adminImageStatusTr =
          firstImageFallbackReasonTr ||
          "Cloudflare FLUX erişilemedi [Tanı: CF_ERROR], 0 TL stilize sahne yedeği kullanıldı.";
      }
    }

    if (dbVisualMode !== "text_only" && fallbackImagesUsed > 0 && firstImageFallbackReasonTr) {
      console.info(
        `[books/generate] Görsel özeti: ${realImagesGenerated} gerçek AI görsel, ${fallbackImagesUsed} 0 TL yedek. Not: ${firstImageFallbackReasonTr}`
      );
    }

    // 4D. Hedef kelimelerin words_master ID'lerini bul (en iyi çaba)
    let includedWordIds: number[] = [];
    if (targetWords.length > 0) {
      const singleWords = targetWords
        .map((w) => w.toLowerCase())
        .filter((w) => !w.includes(" "));
      if (singleWords.length > 0) {
        const { data: matchedWords } = await admin
          .from("words_master")
          .select("id")
          .in("headword", singleWords)
          .limit(30);
        if (matchedWords) {
          includedWordIds = matchedWords.map((r) => Number(r.id));
        }
      }
    }

    // 4E. Kalıcı Supabase Kaydı (`books` + `book_pages`)
    const totalAudioMs = ttsResults.reduce((acc, r) => acc + r.durationMs, 0);
    const estimatedAudioSeconds = Math.max(
      90,
      Math.round(totalAudioMs / 1000)
    );
    const slug = `${story.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48)}-${bookId.slice(0, 6)}`;

    const { data: insertedBook, error: bookInsertErr } = await admin
      .from("books")
      .insert({
        id: bookId,
        slug,
        owner_id: user.id,
        visibility: "private",
        title: story.title,
        subtitle_tr: story.subtitleTr,
        cefr_level: cefrLevel,
        topic_prompt: topicText || story.summaryTr,
        visual_mode: dbVisualMode,
        art_style: dbVisualMode === "text_only" ? "Sadece Yazı" : artStyle,
        total_pages: story.pages.length,
        estimated_audio_seconds: estimatedAudioSeconds,
        credits_spent: creditCost,
        included_word_ids: includedWordIds,
        excluded_grammar_codes: excludedGrammarCodes,
        cover_image_url: coverImageUrl,
      })
      .select(
        "id, slug, owner_id, visibility, title, subtitle_tr, cefr_level, topic_prompt, visual_mode, art_style, total_pages, estimated_audio_seconds, credits_spent, included_word_ids, excluded_grammar_codes, cover_image_url, created_at"
      )
      .single();

    if (bookInsertErr || !insertedBook) {
      throw new Error(
        `Kitap veritabanına kaydedilemedi: ${bookInsertErr?.message || "Bilinmeyen hata"}`
      );
    }
    bookRowInserted = true;

    const pageRowsToInsert = story.pages.map((page, idx) => ({
      book_id: bookId,
      page_number: page.pageNumber,
      chapter_heading: page.chapterHeading,
      illustration_url: pageImageUrls[idx],
      illustration_caption: page.illustrationCaptionTr,
      audio_url: ttsResults[idx]?.audioUrl ?? null,
      sentences_json: ttsResults[idx]?.sentencesJson ?? page.sentences,
    }));

    const { data: insertedPages, error: pagesInsertErr } = await admin
      .from("book_pages")
      .insert(pageRowsToInsert)
      .select(
        "id, book_id, page_number, chapter_heading, illustration_url, illustration_caption, audio_url, sentences_json"
      );

    if (pagesInsertErr || !insertedPages) {
      throw new Error(
        `Kitap sayfaları kaydedilemedi: ${pagesInsertErr?.message || "Bilinmeyen hata"}`
      );
    }

    const showcaseBook = mapDbBookToShowcase(
      {
        ...(insertedBook as DbBookRow),
        book_pages: insertedPages as DbBookPageRow[],
      },
      user.id
    );

    // Üretilen sesin hangi anlatıcıyla üretildiğini sayfalara işle
    showcaseBook.pages = showcaseBook.pages.map((p) => ({
      ...p,
      audioVoiceId: p.audioUrl ? voiceOption.id : undefined,
    }));

    return NextResponse.json(
      {
        ok: true,
        book: showcaseBook,
        summaryTr: story.summaryTr,
        creditBalance: Number(balanceAfterSpend),
        creditsSpent: creditCost,
        adminImageNoteTr: adminImageStatusTr,
        adminImageStatusTr,
      },
      { status: 200 }
    );
  } catch (err) {
    // Yarım kalan kitap satırı varsa temizle
    if (bookRowInserted) {
      await admin.from("books").delete().eq("id", bookId);
    }

    // KRİTİK: Otomatik Kredi İadesi (Self-Annealing)
    let refundedBalance: number | null = null;
    try {
      const { data: refundRes } = await admin.rpc("refund_credits", {
        p_user_id: user.id,
        p_amount: creditCost,
        p_reason: "refund",
        p_reference_id: bookId,
      });
      if (typeof refundRes === "number") {
        refundedBalance = refundRes;
      }
    } catch (refundErr) {
      console.error("Otomatik kredi iadesi sırasında hata:", refundErr);
    }

    const {
      messageTr,
      code: diagCode,
      httpStatus,
      gateway,
      summary,
      attempts,
      attemptsTrace,
    } = formatUserFriendlyAiError(err, {
      isAdmin,
    });
    console.error(
      `[books/generate] Üretim başarısız (Tanı: ${diagCode} | HTTP: ${httpStatus ?? "-"} | Kapı: ${gateway} | ${attemptsTrace || summary || "-"})`
    );

    return NextResponse.json(
      {
        ok: false,
        code: "GENERATION_FAILED_REFUNDED",
        diagnosticCode: isAdmin ? diagCode : undefined,
        diagnosticHttpStatus: isAdmin ? httpStatus : undefined,
        diagnosticGateway: isAdmin ? gateway : undefined,
        diagnosticAttempts: isAdmin ? attempts : undefined,
        error: `${messageTr} Harcanan ${creditCost} krediniz otomatik olarak hesabınıza iade edildi.`,
        refunded: true,
        creditBalance: refundedBalance,
      },
      { status: 500 }
    );
  }
}
