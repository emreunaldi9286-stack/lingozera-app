import { GoogleGenAI, type Schema } from "@google/genai";

export const GEMINI_TEXT_MODEL = "gemini-flash-latest";
export const GEMINI_TEXT_FALLBACK_MODELS = [
  "gemini-flash-latest",
  "gemini-3-flash-preview",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite-preview",
  "gemini-pro-latest",
] as const;

export type ImageModelApiKind = "generateContent" | "generateImages";

export interface DiscoveredImageModel {
  id: string;
  apiKind: ImageModelApiKind;
}

export const GEMINI_IMAGE_MODELS: readonly DiscoveredImageModel[] = [
  { id: "gemini-2.5-flash-image", apiKind: "generateContent" },
  { id: "gemini-3.1-flash-image-preview", apiKind: "generateContent" },
  { id: "gemini-2.0-flash-preview-image-generation", apiKind: "generateContent" },
  { id: "gemini-2.0-flash-exp-image-generation", apiKind: "generateContent" },
  { id: "imagen-4.0-fast-generate-001", apiKind: "generateImages" },
  { id: "imagen-4.0-generate-001", apiKind: "generateImages" },
  { id: "imagen-3.0-generate-002", apiKind: "generateImages" },
  { id: "gemini-3-pro-image-preview", apiKind: "generateContent" },
] as const;

export type AiDiagnosticCode =
  | "GEMINI_API_KEY_MISSING"
  | "GEMINI_API_KEY_FORMAT"
  | "GEMINI_API_KEY_INVALID"
  | "GEMINI_QUOTA_429"
  | "GEMINI_MODEL_UNAVAILABLE"
  | "GEMINI_TIMEOUT"
  | "GEMINI_SAFETY_BLOCKED"
  | "JSON_TRUNCATED"
  | "STORAGE_UPLOAD"
  | "DATABASE_WRITE"
  | "UNKNOWN_AI_ERROR";

export type GeminiGatewayMode = "gemini-dev";

export interface ModelAttemptDiagnostic {
  model: string;
  httpStatus: number | null;
  summary: string;
}

export class GeminiModelChainError extends Error {
  readonly attempts: ModelAttemptDiagnostic[];
  readonly lastError: unknown;

  constructor(attempts: ModelAttemptDiagnostic[], lastError: unknown) {
    const rawMsg =
      lastError instanceof Error ? lastError.message : String(lastError || "");
    super(rawMsg || "Tüm Gemini modelleri yanıt veremedi.");
    this.name = "GeminiModelChainError";
    this.attempts = attempts;
    this.lastError = lastError;
  }
}

export interface ClassifiedAiError {
  code: AiDiagnosticCode;
  messageTr: string;
}

export interface AiErrorDiagnostics {
  httpStatus: number | null;
  summary: string;
  gateway: GeminiGatewayMode;
}

export function supportsThinkingConfig(model: string): boolean {
  const lower = model.toLowerCase();
  if (lower.startsWith("gemma") || lower.includes("2.0")) {
    return false;
  }
  if (modelsWithoutThinkingConfig.has(lower)) {
    return false;
  }
  return (
    lower.includes("flash") ||
    lower.includes("pro") ||
    /^gemini-(?:2\.5|[3-9])/.test(lower)
  );
}

interface DiscoveredModelEntry {
  id: string;
  supportedActions: string[];
}

interface CachedModelCatalog {
  fingerprint: string;
  expiresAt: number;
  textModels: string[];
  imageModels: DiscoveredImageModel[];
  source: "live" | "fallback";
}

const LIVE_MODEL_CACHE_TTL_MS = 60 * 60 * 1000; // 1 saat
const FALLBACK_MODEL_CACHE_TTL_MS = 2 * 60 * 1000; // 2 dk (geçici ağ hatasında hızlı toparlanma)
const MODEL_LIST_TIMEOUT_MS = 6000;
const DEFAULT_TEXT_MODEL_TIMEOUT_MS = 26000; // 26 sn katı zaman aşımı (Vercel 60 sn uyumlu)
const TEXT_MODEL_COOLDOWN_MS = 90 * 1000; // 429 / zaman aşımı veren metin modelini 90 sn beklet

let cachedClient: GoogleGenAI | null = null;
let cachedKeyFingerprint: string | null = null;
let cachedModelCatalog: CachedModelCatalog | null = null;
const unavailableModelUntil = new Map<string, number>();
const textModelCooldownUntil = new Map<string, number>();
const modelsWithoutThinkingConfig = new Set<string>();
const modelsRequiringMinimalThinking = new Set<string>();

function isTextModelInCooldown(model: string): boolean {
  const key = model.trim().toLowerCase();
  const until = textModelCooldownUntil.get(key);
  if (!until) return false;
  if (Date.now() > until) {
    textModelCooldownUntil.delete(key);
    return false;
  }
  return true;
}

function setTextModelCooldown(model: string, ms = TEXT_MODEL_COOLDOWN_MS): void {
  const key = model.trim().toLowerCase();
  if (!key) return;
  textModelCooldownUntil.set(key, Date.now() + ms);
}

function withTextModelTimeout<T>(
  promise: Promise<T>,
  ms: number,
  model: string
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        new Error(
          `[GEMINI_TIMEOUT] ${model} modeli ${Math.round(ms / 1000)} sn içinde yanıt vermedi.`
        )
      );
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function markGeminiModelUnavailable(model: string): void {
  const id = model.trim().toLowerCase();
  if (!id) return;
  unavailableModelUntil.set(id, Date.now() + LIVE_MODEL_CACHE_TTL_MS);
}

function isModelMarkedUnavailable(model: string): boolean {
  const until = unavailableModelUntil.get(model.trim().toLowerCase());
  if (!until) return false;
  if (Date.now() > until) {
    unavailableModelUntil.delete(model.trim().toLowerCase());
    return false;
  }
  return true;
}

function normalizeModelId(rawName?: string): string {
  if (!rawName) return "";
  return rawName.replace(/^models\//i, "").trim();
}

function parseMajorMinorVersion(modelId: string, prefix: "gemini" | "gemma"): number {
  const regex =
    prefix === "gemini"
      ? /^gemini-(\d+(?:\.\d+)?)/i
      : /^gemma-(\d+(?:\.\d+)?)/i;
  const match = modelId.match(regex);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isRetiredLegacyTextModel(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  if (lower === "gemini-pro" || lower === "gemini-pro-vision") return true;
  // 1.0 / 1.5 / 2.0 / 2.5 yeni hesaplarda kapatılan emekli sürümler
  return /^gemini-(?:1(?:\.\d+)?|2(?:\.\d+)?)(?:-|$)/i.test(lower);
}

const EXCLUDED_TEXT_MODEL_KEYWORDS = [
  "embedding",
  "embed",
  "aqa",
  "imagen",
  "veo",
  "lyria",
  "chirp",
  "tts",
  "speech",
  "audio",
  "transcribe",
  "live",
  "bidi",
  "realtime",
  "image",
  "robotics",
  "computer-use",
  "deep-research",
  "nano-banana",
  "bison",
  "gecko",
  "learnlm",
  "moderation",
  "shield",
  "vision",
];

function isTextCapableEntry(entry: DiscoveredModelEntry): boolean {
  const lower = entry.id.toLowerCase();
  if (!lower) return false;
  if (!lower.startsWith("gemini-") && !lower.startsWith("gemma-")) return false;

  if (
    entry.supportedActions.length > 0 &&
    !entry.supportedActions.some((a) => a.toLowerCase() === "generatecontent")
  ) {
    return false;
  }

  for (const kw of EXCLUDED_TEXT_MODEL_KEYWORDS) {
    if (lower.includes(kw)) return false;
  }

  return true;
}

function scoreTextModel(modelId: string): number {
  const lower = modelId.toLowerCase();
  const isDatedSnapshot = /-(?:\d{2}-\d{2}|\d{4}|\d{3})$/.test(lower);
  const snapshotPenalty = isDatedSnapshot ? -20 : 5;
  const stabilityBonus = lower.includes("exp")
    ? -15
    : lower.includes("preview")
    ? 0
    : 12;

  if (lower === "gemini-flash-latest") return 1000;

  if (lower.startsWith("gemini-")) {
    const ver = parseMajorMinorVersion(lower, "gemini");
    const isFlash = lower.includes("flash");
    const isLite = lower.includes("lite");
    const isPro = lower.includes("pro");

    if (isFlash && !isLite) {
      return 840 + ver * 30 + stabilityBonus + snapshotPenalty;
    }
    if (lower === "gemini-flash-lite-latest") {
      return 790;
    }
    if (isFlash && isLite) {
      return 680 + ver * 30 + stabilityBonus + snapshotPenalty;
    }
    if (lower === "gemini-pro-latest") {
      return 620;
    }
    if (isPro) {
      return 520 + ver * 25 + stabilityBonus + snapshotPenalty;
    }
    return 380 + ver * 15 + stabilityBonus + snapshotPenalty;
  }

  if (lower.startsWith("gemma-")) {
    const ver = parseMajorMinorVersion(lower, "gemma");
    const paramMatch = lower.match(/(\d+)b/);
    const paramSize = paramMatch ? Number.parseInt(paramMatch[1], 10) : 0;
    const itBonus = lower.includes("-it") ? 15 : 0;
    return 150 + ver * 12 + Math.min(paramSize, 40) + itBonus;
  }

  return 50;
}

function selectDiverseTopTextModels(sortedIds: string[], limit = 6): string[] {
  const unique = Array.from(new Set(sortedIds));
  if (unique.length <= limit) return unique;

  const picked: string[] = [];
  const addIfMissing = (candidate?: string) => {
    if (candidate && !picked.includes(candidate) && picked.length < limit) {
      picked.push(candidate);
    }
  };

  // 1) En iyi 2 Flash modeli (latest + en yeni nesil Flash)
  const flashModels = unique.filter(
    (m) => m.toLowerCase().includes("flash") && !m.toLowerCase().includes("lite")
  );
  addIfMissing(flashModels[0]);
  addIfMissing(flashModels[1]);

  // 2) En iyi Flash-Lite modeli (yüksek Free Tier hızı/kotası)
  const liteModels = unique.filter((m) => m.toLowerCase().includes("lite"));
  addIfMissing(liteModels[0]);

  // 3) En iyi yeni nesil Pro modeli (yedek kalite)
  const proModels = unique.filter(
    (m) => m.toLowerCase().includes("pro") && m.toLowerCase().startsWith("gemini-")
  );
  addIfMissing(proModels[0]);

  // 4) Kalan yerleri puan sırasıyla doldur, en sonda 1 Gemma yedeği ekle
  const gemmaModels = unique.filter((m) => m.toLowerCase().startsWith("gemma-"));
  for (const m of unique) {
    if (picked.length >= limit - (gemmaModels.length > 0 ? 1 : 0)) break;
    addIfMissing(m);
  }
  addIfMissing(gemmaModels[0]);

  for (const m of unique) {
    if (picked.length >= limit) break;
    addIfMissing(m);
  }

  return picked;
}

function filterAndRankTextModels(entries: DiscoveredModelEntry[]): string[] {
  const eligible = entries.filter(isTextCapableEntry);

  // Önce emekli olmayan güncel modelleri ayır
  const modern = eligible.filter((e) => !isRetiredLegacyTextModel(e.id));
  const pool = modern.length >= 2 ? modern : eligible;

  const ranked = [...pool]
    .sort((a, b) => scoreTextModel(b.id) - scoreTextModel(a.id))
    .map((e) => e.id);

  return selectDiverseTopTextModels(ranked, 6);
}

function parseImagenVersion(modelId: string): number {
  const match = modelId.match(/^imagen-(\d+(?:\.\d+)?)/i);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? parsed : 0;
}

function scoreImageModel(entry: DiscoveredImageModel): number {
  const lower = entry.id.toLowerCase();

  if (entry.apiKind === "generateContent") {
    const ver = parseMajorMinorVersion(lower, "gemini");
    const isFlash = lower.includes("flash");
    const isPro = lower.includes("pro");
    const isPreviewOrExp = lower.includes("preview") || lower.includes("exp");

    // Ücretsiz katmanda en yüksek başarı ihtimali olan Flash görsel modelleri en başa alınır
    if (isFlash) {
      const stableBonus = isPreviewOrExp ? 0 : 40;
      const v25Bonus = lower === "gemini-2.5-flash-image" ? 35 : 0;
      return 900 + ver * 25 + stableBonus + v25Bonus;
    }
    if (lower.includes("nano-banana")) {
      return 520;
    }
    if (isPro) {
      return 480 + ver * 15;
    }
    return 560 + ver * 15;
  }

  // Imagen (generateImages) modelleri: fast sürümler öncelikli
  const imagenVer = parseImagenVersion(lower);
  const isFast = lower.includes("fast");
  const isUltra = lower.includes("ultra");
  return 720 + imagenVer * 25 + (isFast ? 45 : 0) - (isUltra ? 30 : 0);
}

function filterAndRankImageModels(
  entries: DiscoveredModelEntry[]
): DiscoveredImageModel[] {
  const candidates: DiscoveredImageModel[] = [];

  for (const entry of entries) {
    const lower = entry.id.toLowerCase();
    if (!lower) continue;

    if (
      lower.includes("veo") ||
      lower.includes("embedding") ||
      lower.includes("embed") ||
      lower.includes("audio") ||
      lower.includes("tts") ||
      lower.includes("speech") ||
      lower.includes("robotics") ||
      lower.includes("computer-use") ||
      lower.includes("live") ||
      lower.includes("bidi") ||
      lower.includes("vision")
    ) {
      continue;
    }

    const actionsLower = entry.supportedActions.map((a) => a.toLowerCase());

    // 1) Gemini / Nano-Banana yerel görsel üretim modelleri (generateContent)
    const isGeminiImage =
      (lower.startsWith("gemini-") && lower.includes("image")) ||
      lower.includes("nano-banana");

    if (isGeminiImage) {
      if (
        actionsLower.length === 0 ||
        actionsLower.includes("generatecontent")
      ) {
        candidates.push({ id: entry.id, apiKind: "generateContent" });
      }
      continue;
    }

    // 2) Imagen modelleri (generateImages / predict)
    const isImagenGenerate =
      lower.startsWith("imagen-") &&
      lower.includes("generate") &&
      !lower.includes("capability") &&
      !lower.includes("edit") &&
      !lower.includes("upscale");

    if (isImagenGenerate) {
      if (
        actionsLower.length === 0 ||
        actionsLower.includes("predict") ||
        actionsLower.includes("generateimages")
      ) {
        candidates.push({ id: entry.id, apiKind: "generateImages" });
      }
    }
  }

  const deduped = new Map<string, DiscoveredImageModel>();
  for (const item of candidates) {
    if (!deduped.has(item.id)) {
      deduped.set(item.id, item);
    }
  }

  return Array.from(deduped.values())
    .sort((a, b) => scoreImageModel(b) - scoreImageModel(a))
    .slice(0, 6);
}

function withDiscoveryTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Model listesi ${ms}ms içinde yanıt vermedi.`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function fetchLiveModelEntries(): Promise<DiscoveredModelEntry[]> {
  const ai = getGeminiClient();

  // 1) Öncelik: Resmi @google/genai SDK `ai.models.list()`
  try {
    const pager = await withDiscoveryTimeout(
      ai.models.list({ config: { pageSize: 100 } }),
      MODEL_LIST_TIMEOUT_MS
    );

    const results: DiscoveredModelEntry[] = [];
    for await (const model of pager) {
      const id = normalizeModelId(model.name);
      if (!id) continue;
      const actions = Array.isArray(model.supportedActions)
        ? model.supportedActions
        : [];
      results.push({ id, supportedActions: actions });
      if (results.length >= 250) break;
    }

    if (results.length > 0) {
      return results;
    }
  } catch {
    // SDK sayfalama veya geçici hata durumunda doğrudan REST v1beta/models yedeğini dene
  }

  // 2) Yedek: Standart generativelanguage.googleapis.com/v1beta/models çağrısı
  const apiKey = getCleanedGeminiApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MODEL_LIST_TIMEOUT_MS);
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100",
      {
        method: "GET",
        headers: { "x-goog-api-key": apiKey },
        signal: controller.signal,
      }
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
        supportedActions?: string[];
      }>;
    };
    const list = Array.isArray(json.models) ? json.models : [];
    return list
      .map((m) => ({
        id: normalizeModelId(m.name),
        supportedActions: Array.isArray(m.supportedGenerationMethods)
          ? m.supportedGenerationMethods
          : Array.isArray(m.supportedActions)
          ? m.supportedActions
          : [],
      }))
      .filter((m) => Boolean(m.id));
  } finally {
    clearTimeout(timer);
  }
}

async function getDiscoveredModelCatalog(): Promise<CachedModelCatalog> {
  assertServerOnly();
  const apiKey = getCleanedGeminiApiKey();
  const fingerprint = `${apiKey.length}:${apiKey.slice(0, 4)}:${apiKey.slice(-4)}`;

  if (
    cachedModelCatalog &&
    cachedModelCatalog.fingerprint === fingerprint &&
    Date.now() < cachedModelCatalog.expiresAt
  ) {
    return cachedModelCatalog;
  }

  try {
    const entries = await fetchLiveModelEntries();
    const discoveredText = filterAndRankTextModels(entries);
    const discoveredImages = filterAndRankImageModels(entries);

    const textModels =
      discoveredText.length > 0
        ? discoveredText
        : [...GEMINI_TEXT_FALLBACK_MODELS];

    cachedModelCatalog = {
      fingerprint,
      expiresAt: Date.now() + LIVE_MODEL_CACHE_TTL_MS,
      textModels,
      imageModels: discoveredImages,
      source: discoveredText.length > 0 ? "live" : "fallback",
    };
    return cachedModelCatalog;
  } catch {
    cachedModelCatalog = {
      fingerprint,
      expiresAt: Date.now() + FALLBACK_MODEL_CACHE_TTL_MS,
      textModels: [...GEMINI_TEXT_FALLBACK_MODELS],
      imageModels: [...GEMINI_IMAGE_MODELS],
      source: "fallback",
    };
    return cachedModelCatalog;
  }
}

/**
 * Bu API anahtarına şu an gerçekten açık olan aktif metin/JSON modellerini
 * canlı olarak keşfeder, Free Tier hız/kalite dengesine göre sıralar ve 1 saat önbellekte tutar.
 */
export async function getAvailableTextModels(): Promise<string[]> {
  const catalog = await getDiscoveredModelCatalog();
  const active = catalog.textModels.filter((m) => !isModelMarkedUnavailable(m));
  return active.length > 0 ? active : catalog.textModels;
}

/**
 * Bu API anahtarına şu an gerçekten açık olan aktif görsel üretim modellerini
 * (hem Gemini generateContent hem Imagen generateImages) öncelik sırasıyla döndürür.
 * Canlı listede aktif görsel modeli yoksa boş dizi döner (0 TL stilize SVG yedeğine anında geçilir).
 */
export async function getAvailableImageModels(): Promise<DiscoveredImageModel[]> {
  const catalog = await getDiscoveredModelCatalog();
  return catalog.imageModels.filter((m) => !isModelMarkedUnavailable(m.id));
}

export interface GenerateWithFallbackOptions {
  contents: string;
  systemInstruction: string;
  temperature: number;
  maxOutputTokens: number;
  responseSchema?: Schema;
  preferLowThinking?: boolean;
  checkTruncatedJson?: boolean;
  timeoutMs?: number;
}

function isThinkingConfigRejectError(err: unknown): boolean {
  const status = getErrorHttpStatus(err);
  const raw = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  if (
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 429 ||
    raw.includes("api_key") ||
    raw.includes("api key")
  ) {
    return false;
  }
  return (
    status === 400 &&
    (raw.includes("thinking") ||
      raw.includes("budget") ||
      raw.includes("invalid_argument") ||
      raw.includes("invalid argument") ||
      raw.includes("unknown name"))
  );
}

/**
 * Canlı keşfedilen güncel Gemini modelleri arasında otomatik yedekli ve zaman aşımı korumalı içerik üretimi.
 * - Her model denemesi katı zaman aşımı (varsayılan 26 sn) ile korunur; 4-5 dk takılma asla yaşanmaz.
 * - `thinkingBudget: 0` reddeden yeni modellerde sınırsız düşünmeye düşmek yerine önce `thinkingBudget: 128` dener.
 * - 404 dönen emekli modelleri ve 429/zaman aşımı veren modelleri kısa bekleme listesine alıp sıradaki hızlı modele geçer.
 */
export async function generateContentWithModelFallback(
  options: GenerateWithFallbackOptions
): Promise<{ text: string; model: string }> {
  const ai = getGeminiClient();
  const discovered = await getAvailableTextModels();
  const freshModels = discovered.filter((m) => !isTextModelInCooldown(m));
  const models = (freshModels.length > 0 ? freshModels : discovered).slice(0, 4);
  const preferLowThinking = options.preferLowThinking !== false;
  const perModelTimeoutMs = Math.min(
    35000,
    Math.max(10000, options.timeoutMs ?? DEFAULT_TEXT_MODEL_TIMEOUT_MS)
  );
  const attemptDiagnostics: ModelAttemptDiagnostic[] = [];
  let lastError: unknown = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const lowerModel = model.toLowerCase();
    const isGemma = lowerModel.startsWith("gemma");

    const runCall = async (thinkingBudget: number | null) => {
      if (isGemma) {
        const mergedContents = [
          options.systemInstruction,
          "IMPORTANT: Return ONLY a valid raw JSON object without markdown fences.",
          options.contents,
        ].join("\n\n");

        return withTextModelTimeout(
          ai.models.generateContent({
            model,
            contents: mergedContents,
            config: {
              temperature: options.temperature,
              maxOutputTokens: options.maxOutputTokens,
            },
          }),
          perModelTimeoutMs,
          model
        );
      }

      return withTextModelTimeout(
        ai.models.generateContent({
          model,
          contents: options.contents,
          config: {
            systemInstruction: options.systemInstruction,
            temperature: options.temperature,
            maxOutputTokens: options.maxOutputTokens,
            responseMimeType: "application/json",
            ...(options.responseSchema
              ? { responseSchema: options.responseSchema }
              : {}),
            ...(thinkingBudget !== null
              ? { thinkingConfig: { thinkingBudget } }
              : {}),
          },
        }),
        perModelTimeoutMs,
        model
      );
    };

    const tryWithThinking =
      !isGemma && preferLowThinking && supportsThinkingConfig(model);
    const initialBudget: number | null = !tryWithThinking
      ? null
      : modelsRequiringMinimalThinking.has(lowerModel)
      ? 128
      : 0;

    try {
      let response;
      try {
        response = await runCall(initialBudget);
      } catch (firstErr) {
        if (initialBudget === 0 && isThinkingConfigRejectError(firstErr)) {
          // Bazı modeller thinkingBudget: 0'ı reddeder; sınırsız düşünmeye düşmek yerine 128 token sınırı dene
          try {
            response = await runCall(128);
            modelsRequiringMinimalThinking.add(lowerModel);
          } catch (secondErr) {
            if (isThinkingConfigRejectError(secondErr)) {
              modelsWithoutThinkingConfig.add(lowerModel);
              response = await runCall(null);
            } else {
              throw secondErr;
            }
          }
        } else if (
          initialBudget !== null &&
          isThinkingConfigRejectError(firstErr)
        ) {
          modelsWithoutThinkingConfig.add(lowerModel);
          response = await runCall(null);
        } else {
          throw firstErr;
        }
      }

      const finishReason = response.candidates?.[0]?.finishReason;
      const text = response.text || "";
      if (
        options.checkTruncatedJson &&
        finishReason === "MAX_TOKENS" &&
        !text.trim().endsWith("}")
      ) {
        throw new Error(
          "[JSON_TRUNCATED] Hikâye çıktısı maksimum token sınırında kesildi (MAX_TOKENS)."
        );
      }

      return { text, model };
    } catch (err) {
      lastError = err;
      const diag = extractAiErrorDiagnostics(err);
      const rawLower = (
        err instanceof Error ? err.message : String(err || "")
      ).toLowerCase();

      attemptDiagnostics.push({
        model,
        httpStatus: diag.httpStatus,
        summary: diag.summary,
      });

      if (diag.httpStatus === 404) {
        markGeminiModelUnavailable(model);
      } else if (
        diag.httpStatus === 429 ||
        rawLower.includes("gemini_timeout") ||
        rawLower.includes("timeout") ||
        rawLower.includes("zaman aşımı")
      ) {
        setTextModelCooldown(model);
      }

      const hasNext = i < models.length - 1;
      if (!hasNext || !isRetryableGeminiModelError(err)) {
        throw new GeminiModelChainError(attemptDiagnostics, err);
      }
    }
  }

  throw new GeminiModelChainError(
    attemptDiagnostics,
    lastError || new Error("Aktif Gemini modeli bulunamadı.")
  );
}

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error(
      "Güvenlik ihlali: Gemini AI istemcisi yalnızca sunucu tarafında kullanılabilir."
    );
  }
}

/**
 * `.env.local` içindeki GEMINI_API_KEY değerini görünmez boşluk,
 * satır sonu (`\r`, `\n`) ve gereksiz tırnak işaretlerinden temizleyerek döndürür.
 */
export function getCleanedGeminiApiKey(): string {
  assertServerOnly();
  const raw = process.env.GEMINI_API_KEY ?? "";
  let cleaned = raw.replace(/[\r\n]/g, "").trim();
  while (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

export function isGeminiConfigured(): boolean {
  assertServerOnly();
  const key = getCleanedGeminiApiKey();
  if (key.length < 16) return false;
  const lower = key.toLowerCase();
  if (
    lower.includes("buraya_") ||
    lower.includes("placeholder") ||
    lower.includes("your_gemini") ||
    lower.includes("yapistir")
  ) {
    return false;
  }
  return true;
}

export function detectGeminiGateway(): GeminiGatewayMode {
  return "gemini-dev";
}

export function getGeminiClient(): GoogleGenAI {
  assertServerOnly();

  if (!isGeminiConfigured()) {
    throw new Error(
      "[GEMINI_API_KEY_MISSING] Gemini API anahtarı henüz tanımlı değil veya örnek metin içeriyor."
    );
  }

  const apiKey = getCleanedGeminiApiKey();
  const gateway = detectGeminiGateway();
  const fingerprint = `${gateway}:${apiKey.length}:${apiKey.slice(0, 4)}:${apiKey.slice(-4)}`;

  if (cachedClient && cachedKeyFingerprint === fingerprint) {
    return cachedClient;
  }

  // Hem AQ. hem AIza ön ekli Google AI Studio anahtarları standart Gemini Developer API kapısını kullanır.
  cachedClient = new GoogleGenAI({ apiKey });
  cachedKeyFingerprint = fingerprint;
  return cachedClient;
}

function unwrapAiError(err: unknown): unknown {
  return err instanceof GeminiModelChainError ? err.lastError : err;
}

function getErrorHttpStatus(err: unknown): number | null {
  const target = unwrapAiError(err);
  if (target && typeof target === "object") {
    const rec = target as Record<string, unknown>;
    if (typeof rec.status === "number" && rec.status >= 100 && rec.status <= 599) {
      return rec.status;
    }
    if (
      typeof rec.statusCode === "number" &&
      rec.statusCode >= 100 &&
      rec.statusCode <= 599
    ) {
      return rec.statusCode;
    }
  }

  const raw = target instanceof Error ? target.message : String(target || "");
  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end > start) {
      const parsed = JSON.parse(raw.slice(start, end + 1)) as {
        error?: { code?: unknown };
        code?: unknown;
      };
      const codeNum = Number(parsed?.error?.code ?? parsed?.code);
      if (Number.isInteger(codeNum) && codeNum >= 100 && codeNum <= 599) {
        return codeNum;
      }
    }
  } catch {
    // JSON değilse regex yedeğine düş
  }

  const match = raw.match(/\b(400|401|403|404|408|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : null;
}

function sanitizeDiagnosticText(input: string): string {
  let text = input;
  try {
    const activeKey = getCleanedGeminiApiKey();
    if (activeKey.length >= 8) {
      text = text.split(activeKey).join("[REDACTED_KEY]");
    }
  } catch {
    // Sunucu ortamı dışındaysa yoksay
  }

  return text
    .replace(/([?&]key=)[^&\s"']+/gi, "$1[REDACTED]")
    .replace(/\b(?:AQ\.|AIza)[A-Za-z0-9._-]{8,}\b/g, "[REDACTED_KEY]")
    .replace(/\bBearer\s+[A-Za-z0-9._-]{8,}\b/gi, "Bearer [REDACTED]")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractAiErrorDiagnostics(err: unknown): AiErrorDiagnostics {
  const target = unwrapAiError(err);
  const httpStatus = getErrorHttpStatus(target);
  const gateway: GeminiGatewayMode = detectGeminiGateway();

  const raw = target instanceof Error ? target.message : String(target || "");
  let summary = raw;

  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end > start) {
      const parsed = JSON.parse(raw.slice(start, end + 1)) as {
        error?: { status?: string; message?: string };
        message?: string;
      };
      const apiMsg = parsed?.error?.message || parsed?.message;
      const apiStatus = parsed?.error?.status;
      if (typeof apiMsg === "string" && apiMsg.trim().length > 0) {
        summary = apiStatus ? `${apiStatus}: ${apiMsg}` : apiMsg;
      }
    }
  } catch {
    // Ham mesajdan devam et
  }

  const cleaned = sanitizeDiagnosticText(summary);
  const clipped =
    cleaned.length > 140 ? `${cleaned.slice(0, 137)}...` : cleaned;

  return {
    httpStatus,
    summary: clipped,
    gateway,
  };
}

export function isRetryableGeminiModelError(err: unknown): boolean {
  const target = unwrapAiError(err);
  const status = getErrorHttpStatus(target);
  const raw = target instanceof Error ? target.message : String(target || "");
  const lower = raw.toLowerCase();

  // Geçersiz anahtar / yetki hatasında diğer modelleri boşuna deneme
  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("invalid api key") ||
    lower.includes("api key expired") ||
    lower.includes("gemini_api_key_missing") ||
    lower.includes("permission_denied") ||
    lower.includes("unauthenticated") ||
    lower.includes("401")
  ) {
    return false;
  }

  if (
    status === 404 ||
    status === 429 ||
    status === 500 ||
    status === 503 ||
    status === 504
  ) {
    return true;
  }

  // Yalnızca modele özgü parametre uyumsuzluğu (ör. thinkingConfig / desteklenmeyen özellik) varsa sıradaki yedeğe geç
  if (
    status === 400 &&
    !lower.includes("api key") &&
    !lower.includes("api_key") &&
    (lower.includes("thinking") ||
      lower.includes("not supported") ||
      lower.includes("unsupported") ||
      lower.includes("model"))
  ) {
    return true;
  }

  return (
    lower.includes("404") ||
    lower.includes("429") ||
    lower.includes("500") ||
    lower.includes("503") ||
    lower.includes("not_found") ||
    lower.includes("not found") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("overloaded") ||
    lower.includes("unavailable") ||
    lower.includes("rate limit") ||
    lower.includes("deadline") ||
    lower.includes("timeout")
  );
}

export function extractJsonFromModelText<T>(rawText: string): T {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error("[JSON_TRUNCATED] Yapay zekâ boş yanıt döndürdü.");
  }

  // Olası ```json ... ``` veya kapanmamış ```json bloklarını temizle
  let candidate = trimmed;
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    candidate = fencedMatch[1].trim();
  } else if (/^```(?:json)?/i.test(candidate)) {
    candidate = candidate
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
  }

  try {
    return JSON.parse(candidate) as T;
  } catch (firstErr) {
    // Metin içinde ilk { ile son } arasını yakalamayı dene
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        // Kesilmiş JSON olabilir
      }
    }

    const reason = firstErr instanceof Error ? firstErr.message : "";
    throw new Error(
      `[JSON_TRUNCATED] Yapay zekâ yanıtı yarım kaldı veya geçerli JSON biçiminde ayrıştırılamadı (${reason.slice(0, 80)}).`
    );
  }
}

export function classifyAiError(err: unknown): ClassifiedAiError {
  const target = unwrapAiError(err);
  const status = getErrorHttpStatus(target);
  const raw = target instanceof Error ? target.message : String(target || "");
  const lower = raw.toLowerCase();

  if (
    lower.includes("gemini_api_key_missing") ||
    lower.includes("henüz tanımlı değil")
  ) {
    return {
      code: "GEMINI_API_KEY_MISSING",
      messageTr:
        "Gemini API anahtarı henüz tanımlı değil. Lütfen .env.local dosyasına Google AI Studio anahtarınızı ekleyip sunucuyu yeniden başlatın.",
    };
  }

  if (
    status === 401 ||
    (status === 403 && !lower.includes("quota")) ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("invalid api key") ||
    lower.includes("api key expired") ||
    lower.includes("unauthenticated") ||
    lower.includes("permission_denied") ||
    lower.includes("401") ||
    (lower.includes("403") && lower.includes("api")) ||
    (lower.includes("400") && lower.includes("key"))
  ) {
    return {
      code: "GEMINI_API_KEY_INVALID",
      messageTr:
        "Google Gemini API anahtarı geçersiz veya yetkisiz görünüyor. Lütfen .env.local dosyasındaki Google AI Studio ('AQ....' veya 'AIza...') anahtarınızı kontrol edin.",
    };
  }

  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit")
  ) {
    return {
      code: "GEMINI_QUOTA_429",
      messageTr:
        "Ücretsiz Gemini dakika veya günlük kullanım kotası geçici olarak doldu. 1 dakika bekleyip tekrar deneyebilirsiniz.",
    };
  }

  if (
    lower.includes("json_truncated") ||
    lower.includes("unexpected end") ||
    lower.includes("unterminated string") ||
    lower.includes("geçerli json") ||
    lower.includes("eksiksiz üretemedi") ||
    lower.includes("max_tokens")
  ) {
    return {
      code: "JSON_TRUNCATED",
      messageTr:
        "Hikâye yanıtı çok uzun olduğu için yarıda kesildi. Lütfen tekrar deneyin veya sayfa sayısını biraz azaltın.",
    };
  }

  if (
    lower.includes("medya yükleme hatası") ||
    lower.includes("book-media") ||
    lower.includes("storage")
  ) {
    return {
      code: "STORAGE_UPLOAD",
      messageTr:
        "Kitap medyası (görsel/ses) depolama alanına yüklenirken bir sorun oluştu. Lütfen tekrar deneyin.",
    };
  }

  if (
    lower.includes("veritabanına kaydedilemedi") ||
    lower.includes("sayfaları kaydedilemedi") ||
    lower.includes("permission denied")
  ) {
    return {
      code: "DATABASE_WRITE",
      messageTr:
        "Üretilen kitap veritabanına kaydedilirken bir sorun oluştu. Lütfen tekrar deneyin.",
    };
  }

  if (
    status === 408 ||
    status === 504 ||
    lower.includes("timeout") ||
    lower.includes("aborted") ||
    lower.includes("deadline")
  ) {
    return {
      code: "GEMINI_TIMEOUT",
      messageTr:
        "Yapay zekâ yanıtı zaman aşımına uğradı. Lütfen tekrar deneyin.",
    };
  }

  if (
    lower.includes("safety") ||
    lower.includes("blocked") ||
    lower.includes("recitation")
  ) {
    return {
      code: "GEMINI_SAFETY_BLOCKED",
      messageTr:
        "Seçilen konu güvenlik filtresine takıldı. Konuyu biraz farklı ifade ederek tekrar deneyebilirsiniz.",
    };
  }

  if (
    status === 404 ||
    status === 503 ||
    lower.includes("404") ||
    lower.includes("503") ||
    lower.includes("not_found") ||
    lower.includes("overloaded") ||
    lower.includes("unavailable")
  ) {
    return {
      code: "GEMINI_MODEL_UNAVAILABLE",
      messageTr:
        "Gemini modeli şu an geçici olarak yoğun veya erişilemiyor. Birazdan tekrar deneyebilirsiniz.",
    };
  }

  // Anahtar formatı ne AIza ne de AQ. ile başlıyorsa ve bilinmeyen hata düştüyse kullanıcıya ipucu ver
  const currentKey = getCleanedGeminiApiKey();
  if (
    currentKey.length > 0 &&
    !currentKey.startsWith("AIza") &&
    !currentKey.startsWith("AQ.")
  ) {
    return {
      code: "GEMINI_API_KEY_FORMAT",
      messageTr:
        "Gemini API anahtarı tanınan Google AI Studio formatında değil ('AQ....' veya 'AIza...'). Lütfen .env.local dosyasını kontrol edin.",
    };
  }

  return {
    code: "UNKNOWN_AI_ERROR",
    messageTr:
      "Yapay zekâ motoru şu an yanıt veremedi. Lütfen birazdan tekrar deneyin.",
  };
}

function formatModelAttemptsTrace(attempts: ModelAttemptDiagnostic[]): string {
  return attempts
    .map((attempt) => {
      const safeSummary = sanitizeDiagnosticText(attempt.summary || "Hata");
      const clipped =
        safeSummary.length > 96 ? `${safeSummary.slice(0, 93)}...` : safeSummary;
      const statusTag =
        attempt.httpStatus !== null ? String(attempt.httpStatus) : "?";
      return `${attempt.model} [${statusTag}: ${clipped}]`;
    })
    .join(" ; ");
}

export function formatUserFriendlyAiError(
  err: unknown,
  options?: { isAdmin?: boolean }
): {
  messageTr: string;
  code: AiDiagnosticCode;
  httpStatus: number | null;
  summary: string;
  gateway: GeminiGatewayMode;
  attempts: ModelAttemptDiagnostic[];
  attemptsTrace: string;
} {
  const classified = classifyAiError(err);
  const diag = extractAiErrorDiagnostics(err);
  const attempts: ModelAttemptDiagnostic[] =
    err instanceof GeminiModelChainError
      ? err.attempts.map((a) => ({
          model: a.model,
          httpStatus: a.httpStatus,
          summary: sanitizeDiagnosticText(a.summary),
        }))
      : [];
  const attemptsTrace =
    attempts.length > 0 ? formatModelAttemptsTrace(attempts) : "";

  if (options?.isAdmin) {
    const diagParts: string[] = [classified.code, diag.gateway];
    if (attemptsTrace) {
      diagParts.push(attemptsTrace);
    } else {
      if (diag.httpStatus !== null) {
        diagParts.push(String(diag.httpStatus));
      }
      if (diag.summary) {
        diagParts.push(diag.summary);
      }
    }
    return {
      messageTr: `${classified.messageTr} [Tanı: ${diagParts.join(" | ")}]`,
      code: classified.code,
      httpStatus: diag.httpStatus,
      summary: diag.summary,
      gateway: diag.gateway,
      attempts,
      attemptsTrace,
    };
  }

  const publicMessageTr =
    classified.code === "GEMINI_API_KEY_MISSING" ||
    classified.code === "GEMINI_API_KEY_INVALID" ||
    classified.code === "GEMINI_API_KEY_FORMAT"
      ? "Yapay zekâ üretim servisi şu an geçici olarak bakımda. Lütfen birazdan tekrar deneyin."
      : classified.messageTr;

  return {
    messageTr: publicMessageTr,
    code: classified.code,
    httpStatus: diag.httpStatus,
    summary: diag.summary,
    gateway: diag.gateway,
    attempts,
    attemptsTrace,
  };
}

export function translateGeminiErrorTr(err: unknown): string {
  return classifyAiError(err).messageTr;
}
