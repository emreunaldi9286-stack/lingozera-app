import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import {
  extractJsonFromModelText,
  formatUserFriendlyAiError,
  generateContentWithModelFallback,
} from "@/lib/ai/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export interface LexaAnalysisResult {
  contextMeaningTr: string;
  idiomaticNuanceTr: string;
  grammarRoleTr: string;
  examples: { en: string; tr: string }[];
}

interface LexaRequestBody {
  word?: string;
  sentence?: string;
  cefrLevel?: string;
}

const LEXA_CACHE_LIMIT = 400;
const lexaMemoryCache = new Map<string, LexaAnalysisResult>();

function buildCacheKey(word: string, sentence: string, cefrLevel: string): string {
  const raw = JSON.stringify({
    w: word.trim().toLowerCase(),
    s: sentence.trim().toLowerCase(),
    c: cefrLevel.trim().toUpperCase(),
  });
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function setLexaCache(key: string, val: LexaAnalysisResult) {
  if (lexaMemoryCache.has(key)) {
    lexaMemoryCache.delete(key);
  } else if (lexaMemoryCache.size >= LEXA_CACHE_LIMIT) {
    const oldest = lexaMemoryCache.keys().next().value;
    if (oldest) lexaMemoryCache.delete(oldest);
  }
  lexaMemoryCache.set(key, val);
}

const LEXA_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    contextMeaningTr: {
      type: Type.STRING,
      description:
        "Concise, clear Turkish explanation of what this word specifically means INSIDE this exact sentence (1-2 sentences).",
    },
    idiomaticNuanceTr: {
      type: Type.STRING,
      description:
        "Turkish explanation of the subtle emotional, stylistic, or idiomatic nuance of using this word here instead of simpler alternatives (1-2 sentences).",
    },
    grammarRoleTr: {
      type: Type.STRING,
      description:
        "Short Turkish label and note explaining its grammatical role in this sentence (e.g. 'Zarf (Adverb) — fiilin şiddetini niteliyor').",
    },
    examples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          en: {
            type: Type.STRING,
            description: "Natural English example sentence at the learner's CEFR level.",
          },
          tr: {
            type: Type.STRING,
            description: "Natural Turkish translation of the example sentence.",
          },
        },
        required: ["en", "tr"],
      },
    },
  },
  required: ["contextMeaningTr", "idiomaticNuanceTr", "grammarRoleTr", "examples"],
};

export async function POST(request: NextRequest) {
  let body: LexaRequestBody;
  try {
    body = (await request.json()) as LexaRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek biçimi." },
      { status: 400 }
    );
  }

  const word = typeof body.word === "string" ? body.word.trim().slice(0, 80) : "";
  const sentence =
    typeof body.sentence === "string" ? body.sentence.trim().slice(0, 500) : "";
  const cefrLevel =
    typeof body.cefrLevel === "string" && body.cefrLevel.trim().length > 0
      ? body.cefrLevel.trim().slice(0, 6)
      : "B1";

  if (!word || !sentence) {
    return NextResponse.json(
      { ok: false, error: "Analiz için kelime ve cümle bilgisi gereklidir." },
      { status: 400 }
    );
  }

  // 1. ZERO-BURN KORUMASI: Giriş yapmış + (credit_balance > 0 VEYA admin) kontrolü
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      {
        ok: false,
        locked: true,
        code: "UNAUTHORIZED",
        error:
          "Canlı Lexa AI bağlam analizi için giriş yapın. Hazır vitrin sözlük açıklamaları 0 TL olarak ücretsizdir.",
      },
      { status: 401 }
    );
  }

  const isAdmin =
    String(user.app_metadata?.role || "").toLowerCase() === "admin";

  if (!isAdmin) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("credit_balance")
      .eq("id", user.id)
      .maybeSingle();

    const creditBalance = Number(profile?.credit_balance ?? 0);
    if (creditBalance <= 0) {
      return NextResponse.json(
        {
          ok: false,
          locked: true,
          code: "FREE_WALL",
          error:
            "Canlı Lexa AI bağlam analizi kredi paketi sahiplerine özeldir. Shopier kredi paketi ekleyerek her cümlede anlık AI nüans analizi açabilirsiniz.",
        },
        { status: 402 }
      );
    }
  }

  // 2. SUNUCU BELLEK ÖNBELLEĞİ (Aynı kelime + cümle tekrar istenirse 0 API çağrısı)
  const cacheKey = buildCacheKey(word, sentence, cefrLevel);
  const cachedHit = lexaMemoryCache.get(cacheKey);
  if (cachedHit) {
    return NextResponse.json(
      { ok: true, cached: true, analysis: cachedHit },
      { status: 200 }
    );
  }

  // 3. CANLI KEŞFEDİLEN GÜNCEL GEMINI MODELİ İLE BAĞLAMSAL ANALİZ
  try {
    const systemInstruction = [
      "You are Lexa AI, Lingozera Akademi's warm, insightful English-to-Turkish language tutor.",
      "Explain the target English word/phrase strictly in the context of the given sentence for a Turkish learner.",
      "Be concise, crystal-clear, practical, and natural in Turkish — never academic jargon.",
      "Provide exactly 2 natural, relatable example sentences (EN + TR) matched to the learner's CEFR level.",
      "Return ONLY valid JSON matching the schema.",
    ].join("\n");

    const prompt = [
      `Target Word / Phrase: "${word}"`,
      `Exact Context Sentence: "${sentence}"`,
      `Learner CEFR Level: ${cefrLevel}`,
      "Analyze this word inside this exact sentence in Turkish and provide 2 fresh natural examples.",
    ].join("\n");

    const { text: rawText } = await generateContentWithModelFallback({
      contents: prompt,
      systemInstruction,
      temperature: 0.45,
      maxOutputTokens: 2048,
      responseSchema: LEXA_RESPONSE_SCHEMA,
      preferLowThinking: true,
    });

    const parsed = extractJsonFromModelText<Partial<LexaAnalysisResult>>(rawText);

    const analysis: LexaAnalysisResult = {
      contextMeaningTr:
        typeof parsed.contextMeaningTr === "string" &&
        parsed.contextMeaningTr.trim().length > 0
          ? parsed.contextMeaningTr.trim()
          : `"${word}" bu cümlede anlatımın temel anlamını taşıyan anahtar ifadedir.`,
      idiomaticNuanceTr:
        typeof parsed.idiomaticNuanceTr === "string" &&
        parsed.idiomaticNuanceTr.trim().length > 0
          ? parsed.idiomaticNuanceTr.trim()
          : "Cümleye doğal bir akış ve sahneye uygun ton kazandırır.",
      grammarRoleTr:
        typeof parsed.grammarRoleTr === "string" &&
        parsed.grammarRoleTr.trim().length > 0
          ? parsed.grammarRoleTr.trim()
          : "Bağlamsal sözcük ögesi",
      examples: Array.isArray(parsed.examples)
        ? parsed.examples
            .filter(
              (ex) =>
                ex &&
                typeof ex.en === "string" &&
                ex.en.trim().length > 0 &&
                typeof ex.tr === "string" &&
                ex.tr.trim().length > 0
            )
            .slice(0, 2)
            .map((ex) => ({ en: ex.en.trim(), tr: ex.tr.trim() }))
        : [],
    };

    setLexaCache(cacheKey, analysis);

    return NextResponse.json(
      { ok: true, cached: false, analysis },
      { status: 200 }
    );
  } catch (err) {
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
      `[api/lexa] Analiz başarısız (Tanı: ${diagCode} | HTTP: ${httpStatus ?? "-"} | Kapı: ${gateway} | ${attemptsTrace || summary || "-"})`
    );
    return NextResponse.json(
      {
        ok: false,
        diagnosticCode: isAdmin ? diagCode : undefined,
        diagnosticHttpStatus: isAdmin ? httpStatus : undefined,
        diagnosticGateway: isAdmin ? gateway : undefined,
        diagnosticAttempts: isAdmin ? attempts : undefined,
        error: messageTr,
      },
      { status: 503 }
    );
  }
}
