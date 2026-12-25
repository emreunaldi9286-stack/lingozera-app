import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { EdgeNeuralTtsProvider } from "./edgeNeuralProvider";
import type {
  TtsApiResponse,
  TtsProvider,
  TtsSentenceInput,
  TtsSynthesisInput,
} from "./types";
import { resolveNarratorVoice, type NarratorVoiceId } from "./voices";

const edgeNeuralProvider = new EdgeNeuralTtsProvider();

/**
 * Aktif TTS sağlayıcısını döndürür.
 * Zero-Burn kuralı gereği varsayılan ve aktif sağlayıcı her zaman 0 TL "edge-neural"dır.
 */
export function getActiveTtsProvider(): TtsProvider {
  return edgeNeuralProvider;
}

// ============================================================================
// İKİ KATMANLI ÖNBELLEK (BELLEK LRU + GEÇİCİ DİSK ÖNBELLEĞİ)
// Aynı metin + anlatıcı tekrar istenirse 0 ağ maliyetiyle milisaniyeler içinde döner.
// ============================================================================
interface CachedTtsPayload {
  provider: string;
  voiceId: NarratorVoiceId;
  audioUrl: string;
  durationMs: number;
  wordTimings: TtsApiResponse["wordTimings"];
  sentences: TtsApiResponse["sentences"];
}

const MEMORY_CACHE_LIMIT = 80;
const memoryCache = new Map<string, CachedTtsPayload>();
const DISK_CACHE_DIR = path.join(os.tmpdir(), "lingozera-tts-cache-v1");

function buildCacheKey(
  providerId: string,
  voiceId: NarratorVoiceId,
  text: string,
  sentences?: TtsSentenceInput[]
): string {
  const sig = JSON.stringify({
    p: providerId,
    v: voiceId,
    t: text.trim(),
    s: sentences?.map((x) => ({ id: x.id, en: x.en.trim(), c: x.chunks })),
  });
  return crypto.createHash("sha256").update(sig).digest("hex");
}

function setMemoryCache(key: string, value: CachedTtsPayload) {
  if (memoryCache.has(key)) {
    memoryCache.delete(key);
  } else if (memoryCache.size >= MEMORY_CACHE_LIMIT) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, value);
}

async function readDiskCache(key: string): Promise<CachedTtsPayload | null> {
  try {
    const filePath = path.join(DISK_CACHE_DIR, `${key}.json`);
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as CachedTtsPayload;
    if (parsed && typeof parsed.audioUrl === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeDiskCache(key: string, payload: CachedTtsPayload) {
  try {
    await fs.mkdir(DISK_CACHE_DIR, { recursive: true });
    const filePath = path.join(DISK_CACHE_DIR, `${key}.json`);
    await fs.writeFile(filePath, JSON.stringify(payload), "utf-8");
  } catch {
    // Salt-okunur dosya sistemlerinde (ör. serverless ortam) sessizce bellek önbelleğiyle devam et
  }
}

export async function synthesizeWithCache(
  input: Omit<TtsSynthesisInput, "voiceId"> & { voiceId?: string | null }
): Promise<TtsApiResponse> {
  const provider = getActiveTtsProvider();
  const voice = resolveNarratorVoice(input.voiceId);
  const canonicalText =
    input.sentences && input.sentences.length > 0
      ? input.sentences.map((s) => s.en.trim()).join(" ")
      : input.text.trim();

  const cacheKey = buildCacheKey(
    provider.id,
    voice.id,
    canonicalText,
    input.sentences
  );

  // 1. Bellek önbelleği
  const memHit = memoryCache.get(cacheKey);
  if (memHit) {
    return { ok: true, cached: true, ...memHit };
  }

  // 2. Disk önbelleği
  const diskHit = await readDiskCache(cacheKey);
  if (diskHit) {
    setMemoryCache(cacheKey, diskHit);
    return { ok: true, cached: true, ...diskHit };
  }

  // 3. Canlı Nöral TTS sentezi (0 TL)
  const output = await provider.synthesize({
    text: canonicalText,
    voiceId: voice.id,
    sentences: input.sentences,
  });

  const payload: CachedTtsPayload = {
    provider: output.provider,
    voiceId: output.voiceId,
    audioUrl: `data:${output.mimeType};base64,${output.audioBuffer.toString("base64")}`,
    durationMs: output.durationMs,
    wordTimings: output.wordTimings,
    sentences: output.sentences,
  };

  setMemoryCache(cacheKey, payload);
  void writeDiskCache(cacheKey, payload);

  return {
    ok: true,
    cached: false,
    ...payload,
  };
}

export * from "./types";
export * from "./voices";
