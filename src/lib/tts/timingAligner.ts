import type {
  TimedChunk,
  TimedSentence,
  TtsSentenceInput,
  WordTiming,
} from "./types";

function normalizeToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function splitToNormalizedTokens(text: string): string[] {
  // Tireli kelimeleri ("stone-hard" -> "stone", "hard") ve boşlukları ayır
  return text
    .split(/[\s—–-]+/)
    .map((part) => normalizeToken(part))
    .filter(Boolean);
}

/**
 * Düz bir İngilizce metni otomatik cümle ve 3-5 kelimelik doğal öbeklere ayırır.
 */
export function buildDefaultSentencesFromText(text: string): TtsSentenceInput[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const rawSentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const list = rawSentences.length > 0 ? rawSentences : [cleaned];
  return list.map((en, idx) => {
    const words = en.split(/\s+/).filter(Boolean);
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += 4) {
      chunks.push(words.slice(i, i + 4).join(" "));
    }
    return {
      id: `s-${idx + 1}`,
      en,
      chunks: chunks.length > 0 ? chunks : [en],
    };
  });
}

/**
 * Nöral TTS'ten gelen gerçek kelime zaman damgalarını (WordBoundary)
 * cümle ve anlam öbekleriyle (chunks) deterministik olarak milisaniyesi milisaniyesine eşleştirir.
 */
export function alignWordTimingsToSentences(
  wordTimings: WordTiming[],
  inputSentences: TtsSentenceInput[],
  totalDurationMs: number
): TimedSentence[] {
  if (inputSentences.length === 0) return [];

  // WordBoundary akışını tekil normalize tokenlara hazırla
  const flatWords = wordTimings
    .map((wt) => ({
      norm: normalizeToken(wt.text),
      start_ms: Math.max(0, Math.round(wt.start_ms)),
      end_ms: Math.max(0, Math.round(wt.end_ms)),
    }))
    .filter((w) => w.norm.length > 0);

  // Eğer hiç WordBoundary gelmediyse toplam süreyi kelime ağırlığına göre orantılı dağıt (güvenli yedek)
  if (flatWords.length === 0) {
    const allChunksCount = inputSentences.reduce(
      (sum, s) => sum + Math.max(1, s.chunks.length),
      0
    );
    const fallbackTotal = Math.max(
      totalDurationMs,
      allChunksCount * 1100
    );
    const totalWordCount = Math.max(
      1,
      inputSentences.reduce(
        (sum, s) =>
          sum +
          s.chunks.reduce(
            (cSum, c) => cSum + Math.max(1, splitToNormalizedTokens(c).length),
            0
          ),
        0
      )
    );

    let cursorMs = 0;
    return inputSentences.map((sent) => {
      const timedChunks: TimedChunk[] = sent.chunks.map((chunkText) => {
        const wc = Math.max(1, splitToNormalizedTokens(chunkText).length);
        const dur = Math.round((wc / totalWordCount) * fallbackTotal);
        const start_ms = cursorMs;
        const end_ms = Math.min(fallbackTotal, cursorMs + Math.max(250, dur));
        cursorMs = end_ms;
        return { text: chunkText, start_ms, end_ms };
      });
      return {
        id: sent.id,
        en: sent.en,
        tr: sent.tr,
        start_ms: timedChunks[0]?.start_ms ?? 0,
        end_ms: timedChunks[timedChunks.length - 1]?.end_ms ?? cursorMs,
        chunks: timedChunks,
      };
    });
  }

  let cursor = 0;

  // Her bir öbeğin eşleştiği ilk ve son WordBoundary indeksini bul
  const rawResults: {
    sent: TtsSentenceInput;
    chunks: { text: string; start_ms: number | null; end_ms: number | null }[];
  }[] = [];

  for (const sent of inputSentences) {
    const chunkMatches: {
      text: string;
      start_ms: number | null;
      end_ms: number | null;
    }[] = [];

    for (const chunkText of sent.chunks) {
      const expectedTokens = splitToNormalizedTokens(chunkText);
      let firstMatchedIdx: number | null = null;
      let lastMatchedIdx: number | null = null;

      for (const expected of expectedTokens) {
        if (cursor >= flatWords.length) break;

        // İleriye doğru en fazla 6 kelime tarayarak tam veya önek/kök eşleşmesi bul
        const maxLookahead = Math.min(flatWords.length - 1, cursor + 6);
        let foundIdx = -1;

        for (let probe = cursor; probe <= maxLookahead; probe++) {
          const cand = flatWords[probe].norm;
          if (
            cand === expected ||
            (cand.length >= 3 && expected.startsWith(cand)) ||
            (expected.length >= 3 && cand.startsWith(expected))
          ) {
            foundIdx = probe;
            break;
          }
        }

        if (foundIdx !== -1) {
          if (firstMatchedIdx === null) firstMatchedIdx = foundIdx;
          lastMatchedIdx = foundIdx;
          cursor = foundIdx + 1;
        } else {
          // Birebir eşleşmeyen kısaltma/rakam durumunda akışı 1 adım ilerlet
          if (firstMatchedIdx === null) firstMatchedIdx = cursor;
          lastMatchedIdx = cursor;
          cursor = Math.min(flatWords.length, cursor + 1);
        }
      }

      if (firstMatchedIdx !== null && lastMatchedIdx !== null) {
        chunkMatches.push({
          text: chunkText,
          start_ms: flatWords[firstMatchedIdx].start_ms,
          end_ms: flatWords[lastMatchedIdx].end_ms,
        });
      } else {
        chunkMatches.push({
          text: chunkText,
          start_ms: null,
          end_ms: null,
        });
      }
    }

    rawResults.push({ sent, chunks: chunkMatches });
  }

  // Boş kalan (eşleşmeyen) nadir öbekleri komşularından enterpole et ve monotonik yap
  const flatChunks = rawResults.flatMap((r) => r.chunks);
  const effectiveEnd = Math.max(
    totalDurationMs,
    flatWords[flatWords.length - 1]?.end_ms ?? 0
  );

  for (let i = 0; i < flatChunks.length; i++) {
    const cur = flatChunks[i];
    if (cur.start_ms === null || cur.end_ms === null) {
      const prevEnd = i > 0 ? flatChunks[i - 1].end_ms ?? 0 : 0;
      let nextStart = effectiveEnd;
      for (let j = i + 1; j < flatChunks.length; j++) {
        if (flatChunks[j].start_ms !== null) {
          nextStart = flatChunks[j].start_ms!;
          break;
        }
      }
      cur.start_ms = prevEnd;
      cur.end_ms = Math.max(prevEnd + 180, Math.min(nextStart, prevEnd + 650));
    }
    if (cur.end_ms < cur.start_ms) {
      cur.end_ms = cur.start_ms + 150;
    }
  }

  return rawResults.map(({ sent, chunks }) => {
    const finalizedChunks: TimedChunk[] = chunks.map((c) => ({
      text: c.text,
      start_ms: Math.round(c.start_ms ?? 0),
      end_ms: Math.round(c.end_ms ?? 0),
    }));

    const start_ms = finalizedChunks[0]?.start_ms ?? 0;
    const end_ms =
      finalizedChunks[finalizedChunks.length - 1]?.end_ms ?? start_ms;

    return {
      id: sent.id,
      en: sent.en,
      tr: sent.tr,
      start_ms,
      end_ms,
      chunks: finalizedChunks,
    };
  });
}
