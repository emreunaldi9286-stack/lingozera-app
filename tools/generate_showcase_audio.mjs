/**
 * Lingozera Akademi — Deterministik Vitrin Kitapları Stüdyo Seslendirme Aracı (0 TL)
 *
 * Görev:
 * 1. Veritabanındaki 2 ücretsiz vitrin kitabının ("The Cold Descent" ve
 *    "Breeze of the Emerald Library") tüm sayfalarını Microsoft Edge Nöral TTS
 *    (en-US-AndrewNeural) ile MP3'e dönüştürür ve `public/audio/showcase/` altına kaydeder.
 * 2. Gerçek kelime zaman damgalarından (WordBoundary) her cümle ve anlam öbeği için
 *    milisaniyelik başlangıç/bitiş sürelerini hesaplar.
 * 3. `src/data/showcaseAudioManifest.ts` ve `tools/update_showcase_audio_timings.sql`
 *    çıktılarını üretir.
 */

import fs from "fs/promises";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { EdgeTTS } = require("@andresaya/edge-tts");

const ROOT_DIR = process.cwd();
const AUDIO_OUT_DIR = path.join(ROOT_DIR, "public", "audio", "showcase");
const MANIFEST_TS_PATH = path.join(ROOT_DIR, "src", "data", "showcaseAudioManifest.ts");
const SQL_OUT_PATH = path.join(ROOT_DIR, "tools", "update_showcase_audio_timings.sql");

const DEFAULT_VOICE_ID = "andrew-us";
const EDGE_VOICE_NAME = "en-US-AndrewNeural";
const OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";

const SHOWCASE_PAGES = [
  {
    bookId: "4bc512ca-e5d8-44a7-af9f-8c97c35ed724",
    bookSlug: "the-cold-descent",
    pageId: "ffb4d20b-380d-4139-94e3-6c0567bcf351",
    pageNumber: 1,
    fileName: "the-cold-descent-p1.mp3",
    sentences: [
      {
        id: "cd-1-1",
        en: "The old narrator sat closer to the fire as a cold breeze touched the camp.",
        tr: "Soğuk bir esinti kampa dokunurken yaşlı anlatıcı ateşe daha yakın oturdu.",
        chunks: ["The old narrator", "sat closer to the fire", "as a cold breeze", "touched the camp."],
      },
      {
        id: "cd-1-2",
        en: "Long ago, there was an unbelievable planet called Glacies, a world of eternal ice.",
        tr: "Uzun zaman önce, sonsuz buzlarla kaplı Glacies adında inanılmaz bir gezegen vardı.",
        chunks: ["Long ago,", "there was an unbelievable planet", "called Glacies,", "a world of eternal ice."],
      },
      {
        id: "cd-1-3",
        en: "Kaelen had to buckle up as the helicopter shook violently in the freezing wind.",
        tr: "Helikopter dondurucu rüzgârda şiddetle sarsılırken Kaelen emniyet kemerini bağlamak zorundaydı.",
        chunks: ["Kaelen had to buckle up", "as the helicopter", "shook violently", "in the freezing wind."],
      },
      {
        id: "cd-1-4",
        en: "He did not chicken out even though the dark storm was getting worse.",
        tr: "Karanlık fırtına giderek kötüleşmesine rağmen korkup vazgeçmedi.",
        chunks: ["He did not chicken out", "even though", "the dark storm", "was getting worse."],
      },
      {
        id: "cd-1-5",
        en: "He had to account for all his gear, and every detail had to add up to a perfect plan.",
        tr: "Tüm ekipmanından sorumlu olmak zorundaydı ve her detay kusursuz bir plana oturmalıydı.",
        chunks: ["He had to account for", "all his gear,", "and every detail", "had to add up", "to a perfect plan."],
      },
    ],
  },
  {
    bookId: "4bc512ca-e5d8-44a7-af9f-8c97c35ed724",
    bookSlug: "the-cold-descent",
    pageId: "2de76f48-b904-4584-99fa-10adde286e81",
    pageNumber: 2,
    fileName: "the-cold-descent-p2.mp3",
    sentences: [
      {
        id: "cd-2-1",
        en: "As the cargo door opened, the fierce wind tried to blow away everything inside.",
        tr: "Kargo kapısı açılırken sert rüzgâr içerideki her şeyi uçurup savurmaya çalıştı.",
        chunks: ["As the cargo door opened,", "the fierce wind", "tried to blow away", "everything inside."],
      },
      {
        id: "cd-2-2",
        en: "Kaelen had to cling on to the metal handle with extraordinary strength.",
        tr: "Kaelen olağanüstü bir güçle metal tutamağa sıkıca tutunmak zorundaydı.",
        chunks: ["Kaelen had to cling on", "to the metal handle", "with extraordinary strength."],
      },
      {
        id: "cd-2-3",
        en: "Suddenly, a massive flying serpent started to close in on the aircraft.",
        tr: "Aniden devasa bir uçan yılan hava aracına tehditkâr biçimde yaklaşmaya başladı.",
        chunks: ["Suddenly,", "a massive flying serpent", "started to close in", "on the aircraft."],
      },
      {
        id: "cd-2-4",
        en: "Kaelen saw the beast and did not back away; he was ready to face off now.",
        tr: "Kaelen canavarı gördü ve geri çekilmedi; şimdi karşı karşıya gelmeye hazırdı.",
        chunks: ["Kaelen saw the beast", "and did not back away;", "he was ready", "to face off now."],
      },
      {
        id: "cd-2-5",
        en: "He was the only warrior who could bail out the mission before the base would black out.",
        tr: "Aşağıdaki üs tamamen karanlığa gömülmeden önce görevi kurtarabilecek tek savaşçı oydu.",
        chunks: ["He was the only warrior", "who could bail out the mission", "before the base", "would black out."],
      },
    ],
  },
  {
    bookId: "4bc512ca-e5d8-44a7-af9f-8c97c35ed724",
    bookSlug: "the-cold-descent",
    pageId: "8d8c00b2-2c88-439c-8674-c393e3001e1e",
    pageNumber: 3,
    fileName: "the-cold-descent-p3.mp3",
    sentences: [
      {
        id: "cd-3-1",
        en: "Kaelen stood at the edge and had to figure out the exact second to jump.",
        tr: "Kaelen rampanın ucunda durdu ve atlamak için en doğru saniyeyi çözmek zorundaydı.",
        chunks: ["Kaelen stood at the edge", "and had to figure out", "the exact second", "to jump."],
      },
      {
        id: "cd-3-2",
        en: "He could not call off the mission; the world needed him to carry out his duty.",
        tr: "Görevi iptal edemezdi; dünyanın onun bu görevi yerine getirmesine ihtiyacı vardı.",
        chunks: ["He could not call off", "the mission;", "the world needed him", "to carry out his duty."],
      },
      {
        id: "cd-3-3",
        en: "As he leaped, his blue axe began to give off a bright emerald and sapphire light.",
        tr: "Sıçradığı anda mavi baltası parlak bir zümrüt ve safir ışığı yaymaya başladı.",
        chunks: ["As he leaped,", "his blue axe", "began to give off", "a bright emerald and sapphire light."],
      },
      {
        id: "cd-3-4",
        en: "He landed on the stone-hard scales and had to hold on as the creature turned around.",
        tr: "Taş sertliğindeki pulların üzerine indi ve yaratık hızla dönerken sıkıca tutunmak zorunda kaldı.",
        chunks: ["He landed on", "the stone-hard scales", "and had to hold on", "as the creature turned around."],
      },
    ],
  },
  {
    bookId: "4bc512ca-e5d8-44a7-af9f-8c97c35ed724",
    bookSlug: "the-cold-descent",
    pageId: "a3112004-886c-419c-99b8-ab4b14d9eca5",
    pageNumber: 4,
    fileName: "the-cold-descent-p4.mp3",
    sentences: [
      {
        id: "cd-4-1",
        en: "His fingers were freezing, yet he refused to give up and chose to carry on.",
        tr: "Parmakları donuyordu, yine de pes etmeyi reddetti ve devam etmeyi seçti.",
        chunks: ["His fingers were freezing,", "yet he refused to give up", "and chose to carry on."],
      },
      {
        id: "cd-4-2",
        en: "For three months in the sky, he had to get by with very little food and water.",
        tr: "Gökyüzündeki üç ay boyunca çok az yiyecek ve suyla idare etmek zorunda kaldı.",
        chunks: ["For three months in the sky,", "he had to get by", "with very little", "food and water."],
      },
      {
        id: "cd-4-3",
        en: "He learned to put up with the silence and look forward to the morning sun.",
        tr: "Sessizliğe katlanmayı ve sabah güneşini dört gözle beklemeyi öğrendi.",
        chunks: ["He learned", "to put up with the silence", "and look forward to", "the morning sun."],
      },
      {
        id: "cd-4-4",
        en: "At last, he discovered the weak spot and raised his glowing axe for victory.",
        tr: "Sonunda zayıf noktayı keşfetti ve zafer için parlayan baltasını kaldırdı.",
        chunks: ["At last,", "he discovered the weak spot", "and raised his glowing axe", "for victory."],
      },
    ],
  },
  {
    bookId: "ad7c8eeb-edd2-4325-9ce8-a606cc8ae0b3",
    bookSlug: "emerald-coast-breeze",
    pageId: "fd26f49b-4398-4a10-ba46-ee695025e67d",
    pageNumber: 1,
    fileName: "emerald-coast-breeze-p1.mp3",
    sentences: [
      {
        id: "eb-1-1",
        en: "The cool breeze blowing through the window felt refreshing on Selin's face.",
        tr: "Pencereden esen serin meltem Selin'in yüzünde ferahlatıcı bir his bıraktı.",
        chunks: ["The cool breeze", "blowing through the window", "felt refreshing", "on Selin's face."],
      },
      {
        id: "eb-1-2",
        en: "She opened an ancient notebook and felt serene, grateful, and deeply inspired.",
        tr: "Çok eski bir defteri açtı ve kendini huzurlu, minnettar ve derinden ilham almış hissetti.",
        chunks: ["She opened", "an ancient notebook", "and felt serene,", "grateful, and deeply inspired."],
      },
      {
        id: "eb-1-3",
        en: "When you come across an unfamiliar word, you can figure out its meaning from the story.",
        tr: "Tanıdık olmayan bir kelimeye rastladığında anlamını hikâyenin bağlamından çözebilirsin.",
        chunks: ["When you come across", "an unfamiliar word,", "you can figure out", "its meaning from the story."],
      },
    ],
  },
  {
    bookId: "ad7c8eeb-edd2-4325-9ce8-a606cc8ae0b3",
    bookSlug: "emerald-coast-breeze",
    pageId: "730d359d-33ee-430c-a8d1-83d0dfe7a4d4",
    pageNumber: 2,
    fileName: "emerald-coast-breeze-p2.mp3",
    sentences: [
      {
        id: "eb-2-1",
        en: "Every sentence added a clear picture to her imagination without exhausting translation.",
        tr: "Her cümle yorucu ezber çevirisi olmadan onun hayal gücüne berrak bir resim ekledi.",
        chunks: ["Every sentence added", "a clear picture", "to her imagination", "without exhausting translation."],
      },
      {
        id: "eb-2-2",
        en: "She decided to carry on reading twenty minutes every evening before sleep.",
        tr: "Her akşam uyumadan önce yirmi dakika okumaya devam etmeye karar verdi.",
        chunks: ["She decided", "to carry on reading", "twenty minutes every evening", "before sleep."],
      },
    ],
  },
];

function normalizeToken(raw) {
  return String(raw || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function splitToNormalizedTokens(text) {
  return String(text || "")
    .split(/[\s—–-]+/)
    .map((p) => normalizeToken(p))
    .filter(Boolean);
}

function alignWordsToSentences(wordBoundaries, sentences, durationMs) {
  const flatWords = wordBoundaries
    .map((wb) => {
      const start_ms = Math.round((wb.offset || 0) / 10000);
      const dur_ms = Math.round((wb.duration || 0) / 10000);
      return {
        norm: normalizeToken(wb.text),
        start_ms,
        end_ms: start_ms + Math.max(40, dur_ms),
      };
    })
    .filter((w) => w.norm.length > 0);

  let cursor = 0;
  const rawResults = [];

  for (const sent of sentences) {
    const chunkMatches = [];
    for (const chunkText of sent.chunks) {
      const expectedTokens = splitToNormalizedTokens(chunkText);
      let firstIdx = null;
      let lastIdx = null;

      for (const expected of expectedTokens) {
        if (cursor >= flatWords.length) break;
        const maxLook = Math.min(flatWords.length - 1, cursor + 6);
        let found = -1;
        for (let p = cursor; p <= maxLook; p++) {
          const cand = flatWords[p].norm;
          if (
            cand === expected ||
            (cand.length >= 3 && expected.startsWith(cand)) ||
            (expected.length >= 3 && cand.startsWith(expected))
          ) {
            found = p;
            break;
          }
        }
        if (found !== -1) {
          if (firstIdx === null) firstIdx = found;
          lastIdx = found;
          cursor = found + 1;
        } else {
          if (firstIdx === null) firstIdx = cursor;
          lastIdx = cursor;
          cursor = Math.min(flatWords.length, cursor + 1);
        }
      }

      if (firstIdx !== null && lastIdx !== null) {
        chunkMatches.push({
          text: chunkText,
          start_ms: flatWords[firstIdx].start_ms,
          end_ms: flatWords[lastIdx].end_ms,
        });
      } else {
        chunkMatches.push({ text: chunkText, start_ms: null, end_ms: null });
      }
    }
    rawResults.push({ sent, chunks: chunkMatches });
  }

  const flatChunks = rawResults.flatMap((r) => r.chunks);
  const effectiveEnd = Math.max(
    durationMs,
    flatWords[flatWords.length - 1]?.end_ms ?? 0
  );

  for (let i = 0; i < flatChunks.length; i++) {
    const cur = flatChunks[i];
    if (cur.start_ms === null || cur.end_ms === null) {
      const prevEnd = i > 0 ? flatChunks[i - 1].end_ms ?? 0 : 0;
      let nextStart = effectiveEnd;
      for (let j = i + 1; j < flatChunks.length; j++) {
        if (flatChunks[j].start_ms !== null) {
          nextStart = flatChunks[j].start_ms;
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

  return rawResults.map(({ sent, chunks }) => ({
    id: sent.id,
    en: sent.en,
    tr: sent.tr,
    start_ms: chunks[0]?.start_ms ?? 0,
    end_ms: chunks[chunks.length - 1]?.end_ms ?? 0,
    chunks: chunks.map((c) => ({
      text: c.text,
      start_ms: Math.round(c.start_ms),
      end_ms: Math.round(c.end_ms),
    })),
  }));
}

function escapeSqlLiteral(str) {
  return str.replace(/'/g, "''");
}

async function synthesizePageWithRetry(fullText) {
  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const tts = new EdgeTTS({ timeout: 25000 });
      return await tts.generate(fullText, EDGE_VOICE_NAME, {
        outputFormat: OUTPUT_FORMAT,
        timeout: 25000,
      });
    } catch (err) {
      lastErr = err;
      const waitMs = 2000 * (attempt + 1);
      console.log(`  [Retry ${attempt + 1}/5] ${err?.message || err} -> ${waitMs}ms bekleniyor...`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

async function main() {
  await fs.mkdir(AUDIO_OUT_DIR, { recursive: true });

  const manifest = {};
  const sqlStatements = [];

  for (let idx = 0; idx < SHOWCASE_PAGES.length; idx++) {
    const page = SHOWCASE_PAGES[idx];
    if (idx > 0) {
      await new Promise((r) => setTimeout(r, 1800));
    }
    const fullText = page.sentences.map((s) => s.en).join(" ");
    const res = await synthesizePageWithRetry(fullText);

    const audioBuffer = Buffer.isBuffer(res.audio)
      ? res.audio
      : Buffer.from(res.audio);
    const outPath = path.join(AUDIO_OUT_DIR, page.fileName);
    await fs.writeFile(outPath, audioBuffer);

    const durationMs = Math.max(
      Math.round((res.duration || 0) * 1000),
      res.wordBoundaries.length > 0
        ? Math.round(
            (res.wordBoundaries[res.wordBoundaries.length - 1].offset +
              res.wordBoundaries[res.wordBoundaries.length - 1].duration) /
              10000
          )
        : 0
    );

    const timedSentences = alignWordsToSentences(
      res.wordBoundaries,
      page.sentences,
      durationMs
    );

    const audioUrl = `/audio/showcase/${page.fileName}`;
    const key = `${page.bookSlug}:p${page.pageNumber}`;

    manifest[key] = {
      bookSlug: page.bookSlug,
      pageNumber: page.pageNumber,
      audioUrl,
      voiceId: DEFAULT_VOICE_ID,
      durationMs,
      sentences: timedSentences,
    };

    const jsonLiteral = escapeSqlLiteral(JSON.stringify(timedSentences));
    sqlStatements.push(
      `UPDATE public.book_pages\n` +
        `SET audio_url = '${escapeSqlLiteral(audioUrl)}',\n` +
        `    sentences_json = '${jsonLiteral}'::jsonb\n` +
        `WHERE id = '${page.pageId}';`
    );

    console.log(
      `[OK] ${page.fileName} -> ${(audioBuffer.length / 1024).toFixed(1)} KB | ${(durationMs / 1000).toFixed(2)}s | ${res.wordBoundaries.length} words | ${timedSentences.length} sentences`
    );
  }

  const tsContent =
    `// Otomatik üretildi: tools/generate_showcase_audio.mjs (0 TL Edge Nöral TTS)\n` +
    `import type { TimedSentence } from "@/lib/tts/types";\n` +
    `import type { NarratorVoiceId } from "@/lib/tts/voices";\n\n` +
    `export interface ShowcasePageAudioEntry {\n` +
    `  bookSlug: string;\n` +
    `  pageNumber: number;\n` +
    `  audioUrl: string;\n` +
    `  voiceId: NarratorVoiceId;\n` +
    `  durationMs: number;\n` +
    `  sentences: TimedSentence[];\n` +
    `}\n\n` +
    `export const SHOWCASE_AUDIO_MANIFEST: Record<string, ShowcasePageAudioEntry> = ${JSON.stringify(
      manifest,
      null,
      2
    )};\n`;

  await fs.writeFile(MANIFEST_TS_PATH, tsContent, "utf-8");
  await fs.writeFile(SQL_OUT_PATH, sqlStatements.join("\n\n") + "\n", "utf-8");

  console.log(`\nManifest yazildi: ${MANIFEST_TS_PATH}`);
  console.log(`SQL yazildi: ${SQL_OUT_PATH}`);
}

main().catch((err) => {
  console.error("Hata:", err);
  process.exit(1);
});
