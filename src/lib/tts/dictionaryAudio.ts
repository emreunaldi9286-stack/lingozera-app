"use client";

import type { TtsApiResponse } from "./types";
import { DEFAULT_NARRATOR_VOICE_ID, type NarratorVoiceId } from "./voices";

export interface DictionaryEnrichment {
  word: string;
  ipa: string | null;
  audioUrl: string | null;
  source: "free-dictionary-api" | "neural-tts-fallback";
}

const dictClientCache = new Map<string, DictionaryEnrichment>();
const ttsSnippetCache = new Map<string, string>();

let sharedDictAudioEl: HTMLAudioElement | null = null;

function getDictAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedDictAudioEl) {
    sharedDictAudioEl = new Audio();
    sharedDictAudioEl.preload = "auto";
  }
  return sharedDictAudioEl;
}

export async function fetchDictionaryEnrichment(
  word: string
): Promise<DictionaryEnrichment | null> {
  const key = word.trim().toLowerCase();
  if (!key) return null;

  const cached = dictClientCache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch(
      `/api/dictionary?word=${encodeURIComponent(key)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      word?: string;
      ipa?: string | null;
      audioUrl?: string | null;
      source?: "free-dictionary-api" | "neural-tts-fallback";
    };
    if (!data.ok) return null;

    const entry: DictionaryEnrichment = {
      word: data.word || key,
      ipa: data.ipa || null,
      audioUrl: data.audioUrl || null,
      source: data.source || "neural-tts-fallback",
    };
    dictClientCache.set(key, entry);
    return entry;
  } catch {
    return null;
  }
}

async function playAudioUrl(url: string, rate = 1.0): Promise<boolean> {
  const audio = getDictAudioElement();
  if (!audio) return false;

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.src = url;
    audio.playbackRate = Math.min(1.5, Math.max(0.75, rate));
    audio.preservesPitch = true;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Breeze Sözlük Hibrit Telaffuz Motoru:
 * 1. Varsa Free Dictionary API gerçek insan MP3 sesini çalar.
 * 2. Yoksa (veya phrasal verb / örnek cümle ise) /api/tts Nöral motorundan
 *    0 TL doğal insan sesi üretir ve önbellekten çalar.
 * Robotik tarayıcı sesi (speechSynthesis) Breeze sözlükte ASLA kullanılmaz.
 */
export async function playDictionaryAudio(opts: {
  text: string;
  directAudioUrl?: string | null;
  voiceId?: NarratorVoiceId;
  rate?: number;
}): Promise<{ ok: boolean; source: "human-dictionary" | "neural-tts" | "failed" }> {
  const text = opts.text.trim();
  if (!text) return { ok: false, source: "failed" };

  // 1. Gerçek insan sözlük kaydı (Free Dictionary API MP3)
  if (opts.directAudioUrl) {
    const played = await playAudioUrl(opts.directAudioUrl, 1.0);
    if (played) {
      return { ok: true, source: "human-dictionary" };
    }
  }

  // 2. Bizim 0 TL Nöral TTS motorumuz (/api/tts) + istemci önbelleği
  const voiceId = opts.voiceId || DEFAULT_NARRATOR_VOICE_ID;
  const cacheKey = `${voiceId}::${text.toLowerCase()}`;
  const cachedAudioUrl = ttsSnippetCache.get(cacheKey);
  if (cachedAudioUrl) {
    const played = await playAudioUrl(cachedAudioUrl, opts.rate ?? 0.96);
    if (played) {
      return { ok: true, source: "neural-tts" };
    }
  }

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceId }),
    });
    if (!res.ok) return { ok: false, source: "failed" };
    const data = (await res.json()) as TtsApiResponse;
    if (!data.ok || !data.audioUrl) return { ok: false, source: "failed" };

    ttsSnippetCache.set(cacheKey, data.audioUrl);
    const played = await playAudioUrl(data.audioUrl, opts.rate ?? 0.96);
    return played
      ? { ok: true, source: "neural-tts" }
      : { ok: false, source: "failed" };
  } catch {
    return { ok: false, source: "failed" };
  }
}
