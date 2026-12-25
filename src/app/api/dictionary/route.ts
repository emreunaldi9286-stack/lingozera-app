import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface DictionaryApiEntry {
  word: string;
  ipa: string | null;
  audioUrl: string | null;
  partOfSpeech: string | null;
  definitionEn: string | null;
  source: "free-dictionary-api" | "neural-tts-fallback";
}

interface FreeDictPhonetic {
  text?: string;
  audio?: string;
}

interface FreeDictMeaning {
  partOfSpeech?: string;
  definitions?: { definition?: string }[];
}

interface FreeDictEntry {
  word?: string;
  phonetic?: string;
  phonetics?: FreeDictPhonetic[];
  meanings?: FreeDictMeaning[];
}

const CACHE_LIMIT = 500;
const dictCache = new Map<string, DictionaryApiEntry>();

function setDictCache(key: string, val: DictionaryApiEntry) {
  if (dictCache.has(key)) {
    dictCache.delete(key);
  } else if (dictCache.size >= CACHE_LIMIT) {
    const oldest = dictCache.keys().next().value;
    if (oldest) dictCache.delete(oldest);
  }
  dictCache.set(key, val);
}

function cleanIpa(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^\/+|\/+$/g, "").replace(/^\[+|\]+$/g, "").trim();
  return trimmed || null;
}

function normalizeAudioUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return null;
}

export async function GET(request: NextRequest) {
  const rawWord = request.nextUrl.searchParams.get("word") || "";
  const cleaned = rawWord
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z'-]+$/gi, "");

  if (!cleaned) {
    return NextResponse.json(
      { ok: false, error: "Kelime parametresi gerekli." },
      { status: 400 }
    );
  }

  const cachedHit = dictCache.get(cleaned);
  if (cachedHit) {
    return NextResponse.json(
      { ok: true, cached: true, ...cachedHit },
      {
        status: 200,
        headers: { "Cache-Control": "public, max-age=86400" },
      }
    );
  }

  // Phrasal verb veya çok kelimeli ifadelerde Free Dictionary API yerine doğrudan Nöral TTS kullanılır
  if (cleaned.includes(" ")) {
    const fallbackEntry: DictionaryApiEntry = {
      word: cleaned,
      ipa: null,
      audioUrl: null,
      partOfSpeech: "phrasal verb",
      definitionEn: null,
      source: "neural-tts-fallback",
    };
    setDictCache(cleaned, fallbackEntry);
    return NextResponse.json(
      { ok: true, cached: false, ...fallbackEntry },
      { status: 200 }
    );
  }

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`,
      {
        signal: AbortSignal.timeout(6500),
        headers: {
          Accept: "application/json",
        },
        cache: "force-cache",
      }
    );

    if (!res.ok) {
      const fallbackEntry: DictionaryApiEntry = {
        word: cleaned,
        ipa: null,
        audioUrl: null,
        partOfSpeech: null,
        definitionEn: null,
        source: "neural-tts-fallback",
      };
      setDictCache(cleaned, fallbackEntry);
      return NextResponse.json(
        { ok: true, cached: false, ...fallbackEntry },
        { status: 200 }
      );
    }

    const entries = (await res.json()) as FreeDictEntry[];
    const first = Array.isArray(entries) ? entries[0] : null;
    const phonetics = Array.isArray(first?.phonetics) ? first.phonetics : [];

    // Önce US/UK gerçek insan MP3 sesini bul
    const validAudios = phonetics
      .map((p) => ({
        audio: normalizeAudioUrl(p.audio),
        text: cleanIpa(p.text),
      }))
      .filter((p) => p.audio);

    const preferredAudio =
      validAudios.find((a) => a.audio!.includes("-us.mp3")) ||
      validAudios.find((a) => a.audio!.includes("-uk.mp3")) ||
      validAudios[0];

    const bestIpa =
      preferredAudio?.text ||
      phonetics.map((p) => cleanIpa(p.text)).find(Boolean) ||
      cleanIpa(first?.phonetic) ||
      null;

    const firstMeaning = Array.isArray(first?.meanings)
      ? first.meanings[0]
      : null;

    const resultEntry: DictionaryApiEntry = {
      word: cleaned,
      ipa: bestIpa,
      audioUrl: preferredAudio?.audio || null,
      partOfSpeech: firstMeaning?.partOfSpeech || null,
      definitionEn: firstMeaning?.definitions?.[0]?.definition || null,
      source: preferredAudio?.audio
        ? "free-dictionary-api"
        : "neural-tts-fallback",
    };

    setDictCache(cleaned, resultEntry);

    return NextResponse.json(
      { ok: true, cached: false, ...resultEntry },
      {
        status: 200,
        headers: { "Cache-Control": "public, max-age=86400" },
      }
    );
  } catch {
    const fallbackEntry: DictionaryApiEntry = {
      word: cleaned,
      ipa: null,
      audioUrl: null,
      partOfSpeech: null,
      definitionEn: null,
      source: "neural-tts-fallback",
    };
    return NextResponse.json(
      { ok: true, cached: false, ...fallbackEntry },
      { status: 200 }
    );
  }
}
