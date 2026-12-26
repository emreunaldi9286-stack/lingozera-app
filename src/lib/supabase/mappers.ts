import {
  CefrSubLevel,
  GrammarTopic,
  LINGOZERA_GRAMMAR_CURRICULUM,
} from "@/data/grammarData";
import {
  RawAffixItem,
  RawPhrasalVerbItem,
  RawWordItem,
  ShowcaseBook,
  StoryPage,
  StorySentence,
} from "@/data/booksAndDictionary";

export interface DbGrammarRow {
  id: number;
  code: string;
  cefr_level: string;
  stage_number: number;
  title_tr: string;
  scope_summary_tr: string;
  lesson_notes_md: string | null;
  youtube_url: string | null;
  is_youtube_visible?: boolean | null;
  sort_order: number;
}

export interface DbWordRow {
  id: number;
  headword: string;
  pos: string | null;
  cefr_level: string;
  frequency_rank: number;
  ipa: string | null;
  meanings_tr: string[] | null;
  definition_en: string | null;
  definition_tr: string | null;
  emoji: string | null;
  source_list: string;
}

export interface DbPhrasalRow {
  id: number;
  group_no: number;
  verb: string;
  meaning_tr: string;
  separable: boolean;
  cefr_level: string;
  example_en: string | null;
  example_tr: string | null;
}

export interface DbAffixRow {
  id: number;
  affix: string;
  affix_type: string;
  meaning_tr: string;
  meaning_en: string | null;
  examples: string[] | null;
  example_sentence_en: string | null;
  example_sentence_tr: string | null;
}

export interface DbBookPageRow {
  id: string;
  book_id: string;
  page_number: number;
  chapter_heading: string | null;
  illustration_url: string | null;
  illustration_caption: string | null;
  audio_url: string | null;
  sentences_json: unknown;
}

export interface DbBookRow {
  id: string;
  slug: string | null;
  owner_id: string | null;
  visibility: string;
  title: string;
  subtitle_tr: string | null;
  cefr_level: string;
  topic_prompt: string | null;
  visual_mode: string;
  art_style: string | null;
  total_pages: number;
  estimated_audio_seconds: number;
  credits_spent: number;
  included_word_ids: number[] | null;
  excluded_grammar_codes: string[] | null;
  cover_image_url: string | null;
  created_at: string;
  book_pages?: DbBookPageRow[];
}

export interface DbUserUploadRow {
  id: string;
  user_id: string;
  title: string;
  source_type: string;
  parsed_pages_json: unknown;
  created_at: string;
}

const VALID_CEFR = new Set<string>([
  "A1",
  "A1+",
  "A2",
  "A2+",
  "B1",
  "B1+",
  "B2",
  "B2+",
  "C1",
  "C1+",
  "C2",
]);

export function toCefrLevel(val?: string | null, fallback: CefrSubLevel = "B1"): CefrSubLevel {
  if (val && VALID_CEFR.has(val)) return val as CefrSubLevel;
  return fallback;
}

const STAGE_DEFAULT_TITLES: Record<number, string> = {
  1: "1. Temel Aşama: A1 & A1+ (Dil Temeli ve İlk İfade Kalıpları)",
  2: "2. Gelişim Aşaması: A2 & A2+ (Geçmiş, Gelecek ve Bağlantılar)",
  3: "3. Bağımsız Aşama: B1 & B1+ (Akıcı Anlatım ve Nüanslar)",
  4: "4. Üst Orta Aşama: B2 & B2+ (Karmaşık Yapılar ve Doğal Akış)",
  5: "5. İleri ve Ustalık Aşaması: C1, C1+ & C2 (Üslup, Vurgu ve Zarafet)",
};

const FALLBACK_GRAMMAR_BY_CODE = new Map<string, GrammarTopic>(
  LINGOZERA_GRAMMAR_CURRICULUM.map((g) => [g.code, g])
);

export function mapDbGrammarToTopic(row: DbGrammarRow): GrammarTopic {
  const md = row.lesson_notes_md || "";
  const fallback = FALLBACK_GRAMMAR_BY_CODE.get(row.code);

  const stageMatch = md.match(/\*\*Aşama:\*\*\s*(.+)/);
  const formulaMatch = md.match(/\*\*Yapı\s*\/\s*Formül:\*\*\s*`?([^`\n]+)`?/);
  const enMatch = md.match(/-\s*\*\*EN:\*\*\s*(.+)/);
  const trMatch = md.match(/-\s*\*\*TR:\*\*\s*(.+)/);
  const tipMatch = md.match(/\*\*Lingozera İpucu:\*\*\s*(.+)/);

  return {
    code: row.code,
    level: toCefrLevel(row.cefr_level, fallback?.level ?? "A1"),
    stage: row.stage_number,
    stageTitle:
      stageMatch?.[1]?.trim() ||
      fallback?.stageTitle ||
      STAGE_DEFAULT_TITLES[row.stage_number] ||
      "Lingozera Gramer Müfredatı",
    titleTr: row.title_tr,
    scopeTr: row.scope_summary_tr,
    formula: formulaMatch?.[1]?.trim() || fallback?.formula || row.scope_summary_tr,
    exampleEn: enMatch?.[1]?.trim() || fallback?.exampleEn || "",
    exampleTr: trMatch?.[1]?.trim() || fallback?.exampleTr || "",
    tipTr: tipMatch?.[1]?.trim() || fallback?.tipTr || "",
    youtubeUrl:
      row.youtube_url ||
      fallback?.youtubeUrl ||
      "https://www.youtube.com/embed/M7lc1UVf-VE",
    youtubeVisible: row.is_youtube_visible !== false,
  };
}

export function mapDbWordToItem(row: DbWordRow): RawWordItem {
  const sourceMap: Record<string, string> = {
    oxford_3000: "Oxford 3000",
    oxford_5000: "Oxford 5000",
    feelings_270: "Duygular 270+",
  };

  return {
    id: Number(row.id),
    word: row.headword,
    level: toCefrLevel(row.cefr_level, "B1"),
    rank: row.frequency_rank,
    emoji: row.emoji || "📘",
    meaningsTr:
      Array.isArray(row.meanings_tr) && row.meanings_tr.length > 0
        ? row.meanings_tr
        : ["Anlam eklenecek"],
    definitionEn:
      row.definition_en ||
      (row.pos ? `${row.headword} (${row.pos})` : row.headword),
    definitionTr:
      row.definition_tr ||
      (Array.isArray(row.meanings_tr) && row.meanings_tr.length > 0
        ? row.meanings_tr.join(", ")
        : ""),
    source: sourceMap[row.source_list] || row.source_list || "Oxford",
  };
}

export function mapDbPhrasalToItem(row: DbPhrasalRow): RawPhrasalVerbItem {
  return {
    id: Number(row.id),
    group: `${row.group_no}/38`,
    groupNum: row.group_no,
    verb: row.verb,
    meaningTr: row.meaning_tr,
    level: toCefrLevel(row.cefr_level, "B1"),
  };
}

export function mapDbAffixToItem(row: DbAffixRow): RawAffixItem {
  const validType: RawAffixItem["type"] =
    row.affix_type === "prefix" ||
    row.affix_type === "suffix" ||
    row.affix_type === "root" ||
    row.affix_type === "combo"
      ? row.affix_type
      : "combo";

  const partLabel: Record<string, string> = {
    prefix: "Önek (Prefix)",
    suffix: "Sonek (Suffix)",
    root: "Kök (Root)",
    infix: "İç-ek (Infix)",
    combo: "Birleşik Ek",
  };

  return {
    id: Number(row.id),
    affix: row.affix,
    type: validType,
    meaningTr: row.meaning_tr,
    examples: Array.isArray(row.examples) ? row.examples : [],
    sentenceEn: row.example_sentence_en || "",
    sentenceTr: row.example_sentence_tr || "",
    part: partLabel[row.affix_type] || "Ek / Kök",
  };
}

export function normalizeSentencesJson(raw: unknown): StorySentence[] {
  if (!Array.isArray(raw)) return [];
  const results: StorySentence[] = [];
  for (let idx = 0; idx < raw.length; idx++) {
    const item = raw[idx];
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const en = typeof obj.en === "string" ? obj.en : "";
    if (!en) continue;
    const tr = typeof obj.tr === "string" ? obj.tr : "";
    const rawChunks = Array.isArray(obj.chunks) ? obj.chunks : [];
    const chunks: string[] = [];
    const chunkTimings: { text: string; startMs: number; endMs: number }[] = [];

    for (const c of rawChunks) {
      if (typeof c === "string" && c.trim()) {
        chunks.push(c);
      } else if (
        c &&
        typeof c === "object" &&
        typeof (c as Record<string, unknown>).text === "string"
      ) {
        const rec = c as Record<string, unknown>;
        const text = String(rec.text);
        if (!text.trim()) continue;
        chunks.push(text);
        const sMs =
          typeof rec.start_ms === "number"
            ? rec.start_ms
            : typeof rec.startMs === "number"
            ? rec.startMs
            : null;
        const eMs =
          typeof rec.end_ms === "number"
            ? rec.end_ms
            : typeof rec.endMs === "number"
            ? rec.endMs
            : null;
        if (sMs !== null && eMs !== null) {
          chunkTimings.push({ text, startMs: sMs, endMs: eMs });
        }
      }
    }

    const startMs =
      typeof obj.start_ms === "number"
        ? obj.start_ms
        : typeof obj.startMs === "number"
        ? obj.startMs
        : chunkTimings[0]?.startMs;
    const endMs =
      typeof obj.end_ms === "number"
        ? obj.end_ms
        : typeof obj.endMs === "number"
        ? obj.endMs
        : chunkTimings[chunkTimings.length - 1]?.endMs;

    results.push({
      id: typeof obj.id === "string" ? obj.id : `s-${idx + 1}`,
      en,
      tr,
      chunks: chunks.length > 0 ? chunks : [en],
      startMs,
      endMs,
      chunkTimings:
        chunkTimings.length === chunks.length && chunkTimings.length > 0
          ? chunkTimings
          : undefined,
    });
  }
  return results;
}

function inferIllustrationTheme(
  slug?: string | null,
  title?: string
): StoryPage["illustrationTheme"] {
  const s = `${slug || ""} ${title || ""}`.toLowerCase();
  if (s.includes("cold") || s.includes("descent") || s.includes("glacies")) {
    return "glacier_beast";
  }
  if (s.includes("breeze") || s.includes("bosphorus") || s.includes("sea")) {
    return "bosphorus_breeze";
  }
  if (s.includes("focus") || s.includes("quantum")) {
    return "deep_focus";
  }
  return "emerald_library";
}

function inferCoverAccent(
  slug?: string | null,
  title?: string,
  visibility?: string
): ShowcaseBook["coverAccent"] {
  const s = `${slug || ""} ${title || ""}`.toLowerCase();
  if (s.includes("cold") || s.includes("descent")) return "glacier";
  if (s.includes("focus")) return "gold";
  if (visibility === "community_opt_in") return "amber";
  return "emerald";
}

export function mapDbBookToShowcase(
  row: DbBookRow,
  currentUserId?: string | null
): ShowcaseBook {
  const sortedPages = [...(row.book_pages || [])].sort(
    (a, b) => a.page_number - b.page_number
  );

  const defaultTheme = inferIllustrationTheme(row.slug, row.title);

  const pages: StoryPage[] =
    sortedPages.length > 0
      ? sortedPages.map((p) => {
          const normalizedSentences = normalizeSentencesJson(p.sentences_json);
          const lastEndMs = normalizedSentences.reduce(
            (max, s) => Math.max(max, s.endMs || 0),
            0
          );
          return {
            pageNumber: p.page_number,
            chapterHeading:
              p.chapter_heading || `PAGE ${p.page_number} • ${row.title.toUpperCase()}`,
            illustrationTheme: defaultTheme,
            illustrationUrl: p.illustration_url || null,
            illustrationCaption: p.illustration_caption || row.subtitle_tr || row.title,
            audioUrl: p.audio_url || null,
            audioVoiceId: p.audio_url?.startsWith("/audio/showcase/")
              ? "andrew-us"
              : undefined,
            audioDurationMs: lastEndMs > 0 ? lastEndMs : undefined,
            sentences: normalizedSentences,
          };
        })
      : [
          {
            pageNumber: 1,
            chapterHeading: `PAGE 1 • ${row.title.toUpperCase()}`,
            illustrationTheme: defaultTheme,
            illustrationCaption: row.subtitle_tr || row.title,
            sentences: [
              {
                id: `${row.id}-fallback-1`,
                en: "The cool breeze blowing through the window felt refreshing.",
                tr: "Pencereden esen serin meltem ferahlatıcı hissettirdi.",
                chunks: ["The cool breeze", "blowing through the window", "felt refreshing."],
              },
            ],
          },
        ];

  const isOwn = Boolean(currentUserId && row.owner_id === currentUserId);
  const category: ShowcaseBook["category"] = isOwn
    ? "my_books"
    : row.visibility === "community_opt_in"
    ? "community"
    : "showcase_free";

  const visualMode: ShowcaseBook["visualMode"] =
    row.visual_mode === "rich_visual"
      ? "Bol Görselli Stüdyo"
      : row.visual_mode === "low_visual"
      ? "Az Görselli"
      : "Sadece Yazı";

  return {
    id: row.id,
    slug: row.slug || undefined,
    title: row.title,
    subtitleTr:
      row.subtitle_tr ||
      (row.visibility === "showcase_free"
        ? `Ücretsiz Vitrin Kitabı (${row.cefr_level})`
        : `Kişisel Stüdyo Kitabı (${row.cefr_level})`),
    level: toCefrLevel(row.cefr_level, "B1"),
    category,
    status: "in_progress",
    progressPercent: row.slug === "the-cold-descent" ? 35 : 0,
    artStyle: row.art_style || "Sıcak İllüstrasyon",
    visualMode,
    estimatedMinutes: Math.max(
      3,
      Math.round((row.estimated_audio_seconds || 300) / 60)
    ),
    creditsSpent: row.credits_spent || 0,
    authorLabel: isOwn
      ? "Kişisel Stüdyo Üretimi"
      : row.visibility === "community_opt_in"
      ? "Topluluk Seçkisi"
      : "Lingozera Ücretsiz Vitrin",
    targetPhrasalCount: Array.isArray(row.included_word_ids)
      ? row.included_word_ids.length
      : 12,
    excludedGrammarCodes: Array.isArray(row.excluded_grammar_codes)
      ? row.excluded_grammar_codes
      : [],
    coverAccent: inferCoverAccent(row.slug, row.title, row.visibility),
    coverImageUrl: row.cover_image_url || null,
    pages,
  };
}

export function mapDbUploadToShowcase(
  row: DbUserUploadRow,
  userLevel: CefrSubLevel
): ShowcaseBook {
  const rawPages = Array.isArray(row.parsed_pages_json)
    ? (row.parsed_pages_json as Record<string, unknown>[])
    : [];

  const sourceLabelMap: Record<string, string> = {
    text: "Metin Yapıştır",
    epub: "EPUB Dosya",
    pdf: "PDF Dosya",
    article: "Web Makalesi",
  };
  const sourceLabel = sourceLabelMap[row.source_type] || "Özel Metin";

  const pages: StoryPage[] =
    rawPages.length > 0
      ? rawPages.map((p, idx) => ({
          pageNumber: Number(p.pageNumber ?? idx + 1),
          chapterHeading:
            typeof p.chapterHeading === "string"
              ? p.chapterHeading
              : `ÖZEL YÜKLEME • ${sourceLabel.toUpperCase()}`,
          illustrationTheme: "custom_scroll",
          illustrationCaption:
            typeof p.illustrationCaption === "string"
              ? p.illustrationCaption
              : "Yalnızca sizin kütüphanenizde görünür; toplulukla paylaşılmaz.",
          sentences: normalizeSentencesJson(p.sentences),
        }))
      : [
          {
            pageNumber: 1,
            chapterHeading: `ÖZEL YÜKLEME • ${sourceLabel.toUpperCase()}`,
            illustrationTheme: "custom_scroll",
            illustrationCaption:
              "Yalnızca sizin kütüphanenizde görünür; toplulukla paylaşılmaz.",
            sentences: [
              {
                id: `up-${row.id}-1`,
                en: "The cool breeze blowing through the window felt refreshing.",
                tr: "Kişisel yüklenen metin (0 TL Tarayıcı Sesi).",
                chunks: [
                  "The cool breeze",
                  "blowing through the window",
                  "felt refreshing.",
                ],
              },
            ],
          },
        ];

  const totalSentences = pages.reduce((acc, p) => acc + p.sentences.length, 0);

  return {
    id: `upload-${row.id}`,
    title: row.title,
    subtitleTr: `${sourceLabel} • Yalnızca Bana Özel (0 TL Tarayıcı Sesi)`,
    level: userLevel,
    category: "my_books",
    status: "in_progress",
    progressPercent: 5,
    artStyle: "Özel Metin",
    visualMode: "Sadece Yazı",
    estimatedMinutes: Math.max(3, Math.ceil(totalSentences * 0.8)),
    creditsSpent: 0,
    authorLabel: "Kişisel Özel Yükleme",
    targetPhrasalCount: 0,
    excludedGrammarCodes: [],
    coverAccent: "amber",
    pages,
  };
}
