import { Type } from "@google/genai";
import {
  extractJsonFromModelText,
  generateContentWithModelFallback,
} from "./gemini";
import {
  LINGOZERA_GRAMMAR_CURRICULUM,
  type CefrSubLevel,
} from "@/data/grammarData";

export type DbVisualMode = "text_only" | "low_visual" | "rich_visual";

export interface StoryGenerationParams {
  cefrLevel: CefrSubLevel;
  pageCount: number;
  targetWords: string[];
  excludedGrammarCodes: string[];
  topicText: string;
  interests: string[];
  visualMode: DbVisualMode;
  artStyle: string;
}

export interface GeneratedStorySentence {
  id: string;
  en: string;
  tr: string;
  chunks: string[];
}

export interface GeneratedStoryPage {
  pageNumber: number;
  chapterHeading: string;
  illustrationCaptionTr: string;
  imagePrompt: string;
  sentences: GeneratedStorySentence[];
}

export interface GeneratedStoryResult {
  title: string;
  subtitleTr: string;
  summaryTr: string;
  coverImagePrompt: string;
  pages: GeneratedStoryPage[];
}

const GRAMMAR_BY_CODE = new Map(
  LINGOZERA_GRAMMAR_CURRICULUM.map((g) => [g.code, g])
);

const CEFR_GUIDANCE: Record<CefrSubLevel, string> = {
  A1: "Very short, crystal-clear present/basic sentences (6-10 words). Concrete everyday vocabulary.",
  "A1+": "Simple, clear sentences (8-12 words) bridging A1 to A2 with gentle connectors (and, but, because).",
  A2: "Everyday clear storytelling (9-14 words). Natural basic past and future tenses.",
  "A2+": "Engaging accessible prose (10-16 words) bridging A2 to B1 with natural idioms and phrasal verbs.",
  B1: "Fluent intermediate narrative (12-18 words) with clear context clues for new vocabulary.",
  "B1+": "Rich upper-intermediate bridge (13-20 words), expressive imagery and natural phrasal verbs.",
  B2: "Confident upper-intermediate storytelling with varied rhythm, nuanced dialogue and vivid tone.",
  "B2+": "Polished narrative bridging B2 to C1 with refined expressions and atmospheric detail.",
  C1: "Sophisticated, idiomatic, literary storytelling with rich precision and smooth cadence.",
  "C1+": "Highly nuanced, evocative advanced prose bridging C1 to C2 mastery.",
  C2: "Mastery-level literary English with effortless subtlety, metaphor, and stylistic elegance.",
};

function splitSentenceIntoNaturalChunks(en: string): string[] {
  const cleaned = en.trim().replace(/\s+/g, " ");
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  if (words.length <= 5) return [cleaned];

  const chunks: string[] = [];
  let current: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    current.push(word);
    const endsWithPause = /[,;:—]$/.test(word);
    const remaining = words.length - (i + 1);

    if (
      (endsWithPause && current.length >= 2 && remaining >= 2) ||
      (current.length >= 4 && remaining >= 2)
    ) {
      chunks.push(current.join(" "));
      current = [];
    }
  }

  if (current.length > 0) {
    if (current.length === 1 && chunks.length > 0) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${current[0]}`;
    } else {
      chunks.push(current.join(" "));
    }
  }

  return chunks;
}

function normalizeChunksForSentence(en: string, rawChunks?: unknown): string[] {
  if (Array.isArray(rawChunks)) {
    const valid = rawChunks
      .map((c) => (typeof c === "string" ? c.trim().replace(/\s+/g, " ") : ""))
      .filter(Boolean);

    if (valid.length > 0) {
      const joinedAlpha = valid.join(" ").toLowerCase().replace(/[^a-z0-9]/g, "");
      const enAlpha = en.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (joinedAlpha === enAlpha) {
        return valid;
      }
    }
  }
  return splitSentenceIntoNaturalChunks(en);
}

const STORY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Evocative English story book title (2-6 words).",
    },
    subtitleTr: {
      type: Type.STRING,
      description: "Short natural Turkish subtitle (4-10 words).",
    },
    summaryTr: {
      type: Type.STRING,
      description: "1-2 sentence Turkish summary of the story.",
    },
    coverImagePrompt: {
      type: Type.STRING,
      description:
        "Vivid English visual scene description for the book cover (no text/letters in image).",
    },
    pages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          pageNumber: { type: Type.INTEGER },
          chapterHeading: {
            type: Type.STRING,
            description: "Format: PAGE N • SHORT ENGLISH SCENE TITLE",
          },
          illustrationCaptionTr: {
            type: Type.STRING,
            description: "Natural Turkish 1-sentence visual scene caption.",
          },
          imagePrompt: {
            type: Type.STRING,
            description:
              "Detailed English visual scene prompt for this page matching the story moment (no text).",
          },
          sentences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: {
                  type: Type.STRING,
                  description: "Natural English story sentence at target CEFR level.",
                },
                tr: {
                  type: Type.STRING,
                  description: "Natural, idiomatic Turkish translation of this exact sentence.",
                },
                chunks: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    "Meaningful reading/speaking chunks (2-5 words each) that concatenate verbatim into `en`.",
                },
              },
              required: ["en", "tr", "chunks"],
            },
          },
        },
        required: [
          "pageNumber",
          "chapterHeading",
          "illustrationCaptionTr",
          "imagePrompt",
          "sentences",
        ],
      },
    },
  },
  required: ["title", "subtitleTr", "summaryTr", "coverImagePrompt", "pages"],
};

export async function generateStoryWithGemini(
  params: StoryGenerationParams
): Promise<GeneratedStoryResult> {
  // 8+ sayfalık kitapları kesintisiz desteklemek için 3–10 sayfa aralığı
  const safePageCount = Math.min(10, Math.max(3, Math.round(params.pageCount)));
  const sentencesPerPage = safePageCount >= 7 ? 4 : safePageCount >= 5 ? 4 : 5;

  const targetWordsList = params.targetWords
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 18);

  const excludedDetails = params.excludedGrammarCodes
    .map((code) => {
      const topic = GRAMMAR_BY_CODE.get(code);
      if (!topic) return code;
      return `${topic.code}: ${topic.titleTr} (${topic.scopeTr})`;
    })
    .slice(0, 25);

  const topicLine =
    params.topicText.trim() ||
    "An atmospheric, inspiring discovery journey with warm human emotion";
  const interestsLine =
    params.interests.length > 0
      ? params.interests.join(", ")
      : "Macera & Keşif";

  const systemInstruction = [
    "You are Lingozera Akademi's master Comprehensible Input (i+1) English storybook author for Turkish learners.",
    "Write engaging, emotionally resonant, cohesive stories with memorable characters, vivid sensory details, and a satisfying arc.",
    "CRITICAL RULES:",
    "1. Strictly match the requested CEFR level.",
    "2. Weave the requested target words/phrasal verbs naturally into context so the learner grasps their meaning effortlessly.",
    "3. STRICT GRAMMAR EXCLUSION: Never use any of the excluded grammar structures listed by the user.",
    "4. Every sentence MUST have a fluent, natural Turkish translation (`tr`) — never robotic word-for-word translation.",
    "5. Every sentence MUST be split into natural spoken reading `chunks` (2-5 words each) that join with single spaces to match `en` verbatim.",
    "6. Return ONLY valid JSON adhering strictly to the schema. Do not wrap in markdown code fences.",
  ].join("\n");

  const userPrompt = [
    `CEFR Level: ${params.cefrLevel} — ${CEFR_GUIDANCE[params.cefrLevel]}`,
    `Exact Page Count: ${safePageCount} pages`,
    `Sentences Per Page: ${sentencesPerPage} sentences on each page`,
    `Story Topic / Premise: ${topicLine}`,
    `Reader Interests / Themes: ${interestsLine}`,
    `Visual Mode: ${params.visualMode} | Art Style: ${params.artStyle}`,
    targetWordsList.length > 0
      ? `Target Vocabulary / Phrasal Verbs to weave naturally into the story: ${targetWordsList.join(", ")}`
      : "Target Vocabulary: Use high-frequency natural vocabulary suited to the CEFR level.",
    excludedDetails.length > 0
      ? `STRICTLY FORBIDDEN GRAMMAR STRUCTURES (DO NOT USE ANY OF THESE):\n- ${excludedDetails.join("\n- ")}`
      : "Forbidden Grammar Structures: None.",
    "Create the complete multi-page story now.",
  ].join("\n\n");

  // Canlı keşfedilen güncel aktif Gemini modelleriyle otomatik yedekli hikâye üretimi
  const { text: rawText } = await generateContentWithModelFallback({
    contents: userPrompt,
    systemInstruction,
    temperature: 0.82,
    maxOutputTokens: 16384,
    responseSchema: STORY_RESPONSE_SCHEMA,
    preferLowThinking: true,
    checkTruncatedJson: true,
  });

  const parsed = extractJsonFromModelText<{
    title?: string;
    subtitleTr?: string;
    summaryTr?: string;
    coverImagePrompt?: string;
    pages?: Array<{
      pageNumber?: number;
      chapterHeading?: string;
      illustrationCaptionTr?: string;
      imagePrompt?: string;
      sentences?: Array<{
        en?: string;
        tr?: string;
        chunks?: unknown;
      }>;
    }>;
  }>(rawText);

  if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
    throw new Error(
      "[JSON_TRUNCATED] Gemini hikâye sayfalarını eksiksiz üretemedi."
    );
  }

  const title =
    typeof parsed.title === "string" && parsed.title.trim().length > 1
      ? parsed.title.trim()
      : `Lingozera ${params.cefrLevel} Story`;

  const subtitleTr =
    typeof parsed.subtitleTr === "string" && parsed.subtitleTr.trim().length > 1
      ? parsed.subtitleTr.trim()
      : `${params.cefrLevel} Kişisel Stüdyo Hikâyesi`;

  const summaryTr =
    typeof parsed.summaryTr === "string" && parsed.summaryTr.trim().length > 1
      ? parsed.summaryTr.trim()
      : subtitleTr;

  const coverImagePrompt =
    typeof parsed.coverImagePrompt === "string" &&
    parsed.coverImagePrompt.trim().length > 5
      ? parsed.coverImagePrompt.trim()
      : `Atmospheric storybook cover scene for "${title}", ${topicLine}`;

  const normalizedPages: GeneratedStoryPage[] = parsed.pages
    .slice(0, safePageCount)
    .map((p, pageIdx) => {
      const pageNum = pageIdx + 1;
      const rawSentences = Array.isArray(p.sentences) ? p.sentences : [];
      const sentences: GeneratedStorySentence[] = rawSentences
        .map((s, sIdx) => {
          const en = typeof s?.en === "string" ? s.en.trim() : "";
          if (!en) return null;
          const tr =
            typeof s?.tr === "string" && s.tr.trim().length > 0
              ? s.tr.trim()
              : "Cümle çevirisi hazırlandı.";
          const chunks = normalizeChunksForSentence(en, s?.chunks);
          return {
            id: `p${pageNum}-s${sIdx + 1}`,
            en,
            tr,
            chunks,
          };
        })
        .filter((item): item is GeneratedStorySentence => item !== null);

      if (sentences.length === 0) {
        return null;
      }

      const rawHeading =
        typeof p.chapterHeading === "string" && p.chapterHeading.trim().length > 0
          ? p.chapterHeading.trim()
          : `PAGE ${pageNum} • ${title.toUpperCase()}`;

      return {
        pageNumber: pageNum,
        chapterHeading: rawHeading,
        illustrationCaptionTr:
          typeof p.illustrationCaptionTr === "string" &&
          p.illustrationCaptionTr.trim().length > 0
            ? p.illustrationCaptionTr.trim()
            : summaryTr,
        imagePrompt:
          typeof p.imagePrompt === "string" && p.imagePrompt.trim().length > 5
            ? p.imagePrompt.trim()
            : `Storybook scene for page ${pageNum} of "${title}": ${sentences[0].en}`,
        sentences,
      };
    })
    .filter((item): item is GeneratedStoryPage => item !== null);

  if (normalizedPages.length === 0) {
    throw new Error(
      "[JSON_TRUNCATED] Üretilen hikâyede geçerli sayfa içeriği bulunamadı."
    );
  }

  return {
    title,
    subtitleTr,
    summaryTr,
    coverImagePrompt,
    pages: normalizedPages,
  };
}
