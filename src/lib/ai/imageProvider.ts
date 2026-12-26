import { uploadBookMedia } from "@/lib/supabase/admin";

export interface SceneImageInput {
  prompt: string;
  artStyle: string;
  title: string;
  captionTr?: string;
  pageNumber?: number;
  isCover?: boolean;
  visualMode?: "text_only" | "low_visual" | "rich_visual";
  visualQuality?: "standard" | "studio_hd" | "ai_auto";
  storagePath: string;
}

export type CloudflareImageDiagCode =
  | "CF_MISSING_ENV"
  | "CF_401_AUTH"
  | "CF_403_AUTH"
  | "CF_429_QUOTA"
  | "CF_404_MODEL"
  | "CF_TIMEOUT"
  | "CF_5XX_UPSTREAM"
  | "CF_NETWORK"
  | "CF_INVALID_RESPONSE"
  | "CF_ERROR";

export interface ImageAttemptDiagnostic {
  model: string;
  httpStatus: number | null;
  diagCode: CloudflareImageDiagCode | "OK";
  summary: string;
}

export interface SceneImageResult {
  url: string | null;
  provider: "cloudflare-flux" | "cloudflare-sdxl" | "lingozera-svg-fallback" | "none";
  modelUsed?: string | null;
  fallbackUsed: boolean;
  fallbackReasonTr?: string | null;
  diagnosticCode?: CloudflareImageDiagCode | null;
  attempts?: ImageAttemptDiagnostic[];
}

// ============================================================================
// CLOUDFLARE WORKERS AI (0 TL ÜCRETSİZ KOTA) SABİTLERİ & GÜVENLİ ENV OKUMA
// ============================================================================
const CF_PRIMARY_MODEL = "@cf/black-forest-labs/flux-1-schnell";
const CF_BACKUP_MODELS = [
  "@cf/bytedance/stable-diffusion-xl-lightning",
  "@cf/stabilityai/stable-diffusion-xl-base-1.0",
] as const;

const CF_IMAGE_TIMEOUT_MS = 15000; // Katı 15 sn zaman aşımı (Vercel 60 sn uyumlu)

function sanitizeEnvSecret(raw?: string): string {
  if (!raw) return "";
  let val = raw.trim();
  while (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  val = val.replace(/^["']+/, "").replace(/["']+$/, "").trim();
  return val;
}

function getCloudflareCredentials(): {
  accountId: string;
  apiToken: string;
} | null {
  if (typeof window !== "undefined") {
    return null;
  }

  const accountId = sanitizeEnvSecret(process.env.CLOUDFLARE_ACCOUNT_ID);
  let apiToken = sanitizeEnvSecret(process.env.CLOUDFLARE_API_TOKEN);
  // Token başında yanlışlıkla "Bearer " kaldıysa temizle
  apiToken = apiToken.replace(/^bearer\s+/i, "").trim();

  if (!accountId || !apiToken) {
    return null;
  }

  return { accountId, apiToken };
}

/**
 * Kitap bazlı Devre Kesici (Circuit Breaker):
 * - Cloudflare 401/403 (yetki/token hatası), 429 (günlük ücretsiz kota dolumu) veya
 *   eksik anahtar durumunda devreyi anında açar; aynı kitabın kalan sayfaları için
 *   hiç beklemeden (0 ms) doğrudan 0 TL stilize sahne yedeğine geçer.
 * - Birincil FLUX modeli yalnızca 404/model hatası verirse yedek Cloudflare SDXL
 *   modellerine düşer; tüm modeller reddedilirse yine devreyi açar.
 */
export class BookImageCircuitBreaker {
  private readonly blacklistedModels = new Set<string>();
  private cloudflareBlocked = false;
  private blockedReasonTr: string | null = null;
  private blockedDiagCode: CloudflareImageDiagCode | null = null;
  private provenWorkingModel: string | null = null;
  private consecutiveTransientFailures = 0;

  isModelBlacklisted(modelId: string): boolean {
    return this.blacklistedModels.has(modelId.trim().toLowerCase());
  }

  blacklistModel(modelId: string): void {
    const key = modelId.trim().toLowerCase();
    if (key) {
      this.blacklistedModels.add(key);
    }
    if (
      this.provenWorkingModel &&
      this.provenWorkingModel.trim().toLowerCase() === key
    ) {
      this.provenWorkingModel = null;
    }
  }

  isCloudflareBlocked(): boolean {
    return this.cloudflareBlocked;
  }

  getBlockedReasonTr(): string | null {
    return this.blockedReasonTr;
  }

  getDiagnosticCode(): CloudflareImageDiagCode | null {
    return this.blockedDiagCode;
  }

  tripCloudflareBlocked(
    reasonTr: string,
    diagCode: CloudflareImageDiagCode
  ): void {
    this.cloudflareBlocked = true;
    if (!this.blockedReasonTr && reasonTr) {
      this.blockedReasonTr = reasonTr;
    }
    if (!this.blockedDiagCode) {
      this.blockedDiagCode = diagCode;
    }
  }

  getProvenWorkingModel(): string | null {
    return this.provenWorkingModel;
  }

  markWorkingModel(modelId: string): void {
    this.provenWorkingModel = modelId;
    this.consecutiveTransientFailures = 0;
  }

  recordTransientFailure(
    reasonTr: string,
    diagCode: CloudflareImageDiagCode
  ): void {
    this.consecutiveTransientFailures += 1;
    // Üst üste 2 zaman aşımı/ağ hatasında Vercel 60 sn sınırını korumak için devreyi aç
    if (this.consecutiveTransientFailures >= 2) {
      this.tripCloudflareBlocked(reasonTr, diagCode);
    }
  }
}

// ============================================================================
// SANAT TARZI YÖNERGELERİ & 0 TL STİLİZE SAHNE YEDEĞİ
// ============================================================================
const ART_STYLE_DIRECTIVES: Record<
  string,
  {
    enDirective: string;
    palette: [string, string, string, string];
    accent: string;
    glow: string;
  }
> = {
  "Modern Dijital": {
    enDirective:
      "modern sleek editorial digital illustration, crisp lighting, rich depth, clean artistic brushwork, storybook composition",
    palette: ["#062B20", "#0F5B42", "#176B78", "#E2C15A"],
    accent: "#34D399",
    glow: "#67E8F9",
  },
  Anime: {
    enDirective:
      "luminous Studio Ghibli inspired anime background art, expressive sky, warm golden rim light, detailed painted environment",
    palette: ["#0D2447", "#1D4E7A", "#2C8A78", "#FDE68A"],
    accent: "#60A5FA",
    glow: "#BAE6FD",
  },
  "Anime Stüdyo": {
    enDirective:
      "luminous Studio Ghibli inspired anime background art, expressive sky, warm golden rim light, detailed painted environment",
    palette: ["#0D2447", "#1D4E7A", "#2C8A78", "#FDE68A"],
    accent: "#60A5FA",
    glow: "#BAE6FD",
  },
  "Sıcak İllüstrasyon": {
    enDirective:
      "warm storybook gouache illustration, cozy golden-hour glow, soft painterly textures, inviting atmospheric depth",
    palette: ["#1F3528", "#4A5A32", "#9A6B2F", "#FEF08A"],
    accent: "#F59E0B",
    glow: "#FDE68A",
  },
  "Ultra Gerçekçi": {
    enDirective:
      "photorealistic editorial photography, natural volumetric light, 35mm shallow depth of field, rich atmospheric detail",
    palette: ["#0B1D19", "#183B33", "#2D524A", "#E5C67A"],
    accent: "#A7F3D0",
    glow: "#D1FAE5",
  },
  Sinematik: {
    enDirective:
      "cinematic widescreen film still, dramatic emerald and warm gold color grading, volumetric atmospheric haze, epic framing",
    palette: ["#072118", "#0E4632", "#133A4B", "#F6D773"],
    accent: "#38BDF8",
    glow: "#7DD3FC",
  },
  "Sinematik Film Kalitesi": {
    enDirective:
      "cinematic widescreen film still, dramatic emerald and warm gold color grading, volumetric atmospheric haze, epic framing",
    palette: ["#072118", "#0E4632", "#133A4B", "#F6D773"],
    accent: "#38BDF8",
    glow: "#7DD3FC",
  },
  Suluboya: {
    enDirective:
      "delicate fine-art watercolor painting on textured cotton paper, translucent emerald and amber washes, poetic light",
    palette: ["#163B32", "#2D6B5E", "#5B8E7D", "#FBE49D"],
    accent: "#6EE7B7",
    glow: "#A7F3D0",
  },
  "Suluboya Sanat": {
    enDirective:
      "delicate fine-art watercolor painting on textured cotton paper, translucent emerald and amber washes, poetic light",
    palette: ["#163B32", "#2D6B5E", "#5B8E7D", "#FBE49D"],
    accent: "#6EE7B7",
    glow: "#A7F3D0",
  },
};

function resolveStyleMeta(artStyle: string) {
  return (
    ART_STYLE_DIRECTIVES[artStyle] ||
    ART_STYLE_DIRECTIVES["Sinematik Film Kalitesi"]
  );
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

type SceneMotif =
  | "ice_glacier"
  | "sky_airship"
  | "temple_library"
  | "ocean_sea"
  | "forest_journey";

function detectSceneMotif(input: SceneImageInput): SceneMotif {
  const hay = `${input.prompt} ${input.captionTr || ""} ${input.title}`.toLowerCase();

  if (
    /(airship|flying|sky|cloud|storm|wind|breeze|wing|fırtına|hava gemisi|bulut|gökyüzü|rüzgâr|meltem)/.test(
      hay
    )
  ) {
    return "sky_airship";
  }
  if (
    /(glacier|glacies|ice|frozen|snow|cold|frost|arctic|buz|kar|soğuk|buzul)/.test(
      hay
    )
  ) {
    return "ice_glacier";
  }
  if (
    /(temple|library|map|ancient|book|castle|tower|city|lab|compass|kütüphane|tapınak|harita|antik|kale|şehir|laboratuvar)/.test(
      hay
    )
  ) {
    return "temple_library";
  }
  if (
    /(ocean|sea|wave|island|bosphorus|harbor|ship|water|lighthouse|deniz|okyanus|ada|boğaz|liman|dalga)/.test(
      hay
    )
  ) {
    return "ocean_sea";
  }
  return "forest_journey";
}

function renderMotifLayer(
  motif: SceneMotif,
  c1: string,
  c2: string,
  c3: string,
  gold: string,
  accent: string,
  glow: string,
  seed: number
): string {
  const shift = (seed % 90) - 45;

  if (motif === "sky_airship") {
    return `
  <!-- Aurora & Fırtına Bulutları -->
  <path d="M0 165 Q220 95 450 155 T960 120 L960 265 L0 265 Z" fill="${glow}" fill-opacity="0.12" />
  <g fill="#EAF8FF" fill-opacity="0.16">
    <ellipse cx="${185 + shift}" cy="245" rx="145" ry="42" />
    <ellipse cx="${295 + shift}" cy="235" rx="105" ry="34" />
    <ellipse cx="${745 - shift}" cy="215" rx="165" ry="46" />
    <ellipse cx="${610 - shift}" cy="230" rx="95" ry="30" />
  </g>
  <!-- Stilize Hava Gemisi Silüeti -->
  <g transform="translate(${415 + Math.round(shift * 0.7)}, 155)">
    <ellipse cx="95" cy="34" rx="88" ry="30" fill="${c1}" stroke="${gold}" stroke-width="2" />
    <path d="M18 34 Q95 10 172 34" fill="none" stroke="${glow}" stroke-opacity="0.55" stroke-width="1.6" />
    <path d="M22 38 Q95 56 168 38" fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="1.4" />
    <polygon points="10,20 -16,8 -8,34 -16,58 10,46" fill="${c2}" stroke="${gold}" stroke-opacity="0.7" stroke-width="1.4" />
    <line x1="65" y1="62" x2="72" y2="82" stroke="${gold}" stroke-width="1.5" />
    <line x1="125" y1="62" x2="118" y2="82" stroke="${gold}" stroke-width="1.5" />
    <rect x="64" y="80" width="62" height="16" rx="6" fill="#061912" stroke="${gold}" stroke-width="1.5" />
    <circle cx="80" cy="88" r="3" fill="${gold}" />
    <circle cx="95" cy="88" r="3" fill="${gold}" />
    <circle cx="110" cy="88" r="3" fill="${gold}" />
  </g>
  <!-- Rüzgâr Akış Çizgileri & Dağ Zirveleri -->
  <path d="M40 280 C210 230, 390 305, 595 250 C730 214, 835 245, 920 212" fill="none" stroke="${accent}" stroke-width="3.2" stroke-opacity="0.65" stroke-linecap="round" />
  <path d="M105 316 C285 278, 470 338, 690 288" fill="none" stroke="${gold}" stroke-width="2" stroke-opacity="0.6" stroke-linecap="round" />
  <polygon points="0,420 135,285 265,375 420,255 585,370 735,275 885,360 960,315 960,540 0,540" fill="url(#ridge1)" />
  <polygon points="0,455 180,340 340,425 530,320 715,418 960,345 960,540 0,540" fill="url(#ridge2)" />`;
  }

  if (motif === "ice_glacier") {
    return `
  <!-- Kuzey Işıkları (Aurora) -->
  <path d="M0 150 C200 60, 420 190, 660 95 C790 48, 880 95, 960 72 L960 175 C780 225, 520 135, 290 210 C160 250, 70 215, 0 235 Z" fill="${glow}" fill-opacity="0.16" />
  <path d="M0 190 C240 120, 470 225, 720 140 C835 102, 905 135, 960 120" fill="none" stroke="${accent}" stroke-width="3.5" stroke-opacity="0.55" />
  <!-- Kristal Buzul Dağları -->
  <polygon points="0,415 155,215 280,355 465,175 630,345 785,205 960,365 960,540 0,540" fill="url(#ridge1)" />
  <polygon points="155,215 190,365 280,355" fill="${glow}" fill-opacity="0.16" />
  <polygon points="465,175 510,365 630,345" fill="${glow}" fill-opacity="0.22" />
  <polygon points="785,205 825,365 960,365" fill="${glow}" fill-opacity="0.14" />
  <polygon points="0,455 215,320 390,425 595,305 785,415 960,340 960,540 0,540" fill="url(#ridge2)" />
  <!-- Kar & Buz Kristalleri -->
  <g fill="#FFFFFF" fill-opacity="0.65">
    <circle cx="${160 + shift}" cy="185" r="2.8" />
    <circle cx="${310 - shift}" cy="240" r="2.2" />
    <circle cx="${520 + shift}" cy="150" r="3.1" />
    <circle cx="${680 - shift}" cy="225" r="2.4" />
    <circle cx="${820 + shift}" cy="175" r="2.6" />
  </g>`;
  }

  if (motif === "temple_library") {
    return `
  <!-- Antik Kütüphane / Tapınak Kemerleri & Pusula Gülü -->
  <g transform="translate(480, 185)" opacity="0.34" stroke="${gold}" fill="none">
    <circle r="118" stroke-width="1.4" stroke-dasharray="6 6" />
    <circle r="86" stroke-width="1.2" />
    <polygon points="0,-105 14,-14 105,0 14,14 0,105 -14,14 -105,0 -14,-14" fill="${gold}" fill-opacity="0.14" stroke-width="1.2" />
  </g>
  <!-- Mimari Kubbe & Sütun Silüetleri -->
  <path d="M180 415 L180 285 Q180 235 230 235 L230 415 Z" fill="${c1}" fill-opacity="0.82" />
  <path d="M730 415 L730 285 Q730 235 780 235 L780 415 Z" fill="${c1}" fill-opacity="0.82" />
  <path d="M350 420 L350 265 Q480 170 610 265 L610 420 Z" fill="url(#ridge1)" stroke="${gold}" stroke-opacity="0.45" stroke-width="1.5" />
  <rect x="445" y="295" width="70" height="115" rx="35" fill="${gold}" fill-opacity="0.22" stroke="${gold}" stroke-opacity="0.6" stroke-width="1.5" />
  <circle cx="480" cy="252" r="14" fill="${gold}" fill-opacity="0.85" />
  <path d="M0 420 Q240 365 480 400 T960 390 L960 540 L0 540 Z" fill="url(#ridge2)" />`;
  }

  if (motif === "ocean_sea") {
    return `
  <!-- Deniz Ufku & Ay Yansıması -->
  <rect x="0" y="310" width="960" height="230" fill="url(#ridge1)" />
  <g fill="${gold}" fill-opacity="0.52">
    <rect x="${435 + shift}" y="325" width="90" height="4" rx="2" />
    <rect x="${420 + shift}" y="340" width="120" height="4" rx="2" />
    <rect x="${445 + shift}" y="356" width="70" height="3.5" rx="2" />
    <rect x="${455 + shift}" y="372" width="50" height="3" rx="1.5" />
  </g>
  <!-- Uzak Deniz Feneri & Dalgalar -->
  <path d="M0 315 Q160 275 315 310 L315 340 L0 340 Z" fill="${c1}" />
  <polygon points="145,295 153,225 167,225 175,295" fill="${c1}" stroke="${gold}" stroke-opacity="0.6" stroke-width="1.4" />
  <circle cx="160" cy="220" r="9" fill="${gold}" />
  <polygon points="168,220 420,165 420,255" fill="${gold}" fill-opacity="0.14" />
  <path d="M0 390 Q180 355 360 392 T720 385 T960 400 L960 540 L0 540 Z" fill="url(#ridge2)" />
  <path d="M40 360 Q220 342 400 365 T760 356 T940 368" fill="none" stroke="${glow}" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round" />`;
  }

  // forest_journey
  return `
  <!-- Işık Hüzmeleri & Katmanlı Vadiler -->
  <polygon points="${320 + shift},0 ${520 + shift},0 ${760 + shift},540 ${160 + shift},540" fill="${gold}" fill-opacity="0.08" />
  <path d="M0 375 Q175 245 365 340 T735 280 T960 355 L960 540 L0 540 Z" fill="url(#ridge1)" />
  <!-- Stilize Çam Ağacı Silüetleri -->
  <g fill="${c1}" fill-opacity="0.92">
    <polygon points="110,435 135,340 160,435" />
    <polygon points="155,445 186,315 217,445" />
    <polygon points="755,445 785,320 815,445" />
    <polygon points="810,435 836,348 862,435" />
  </g>
  <path d="M0 440 Q220 345 450 415 T810 368 T960 425 L960 540 L0 540 Z" fill="url(#ridge2)" />
  <path d="M75 295 C235 245, 395 325, 585 270 C710 232, 825 258, 910 230" fill="none" stroke="${accent}" stroke-width="3.2" stroke-opacity="0.58" stroke-linecap="round" />`;
}

export function buildFallbackArtworkSvg(input: SceneImageInput): Buffer {
  const style = resolveStyleMeta(input.artStyle);
  const [c1, c2, c3, gold] = style.palette;
  const motif = detectSceneMotif(input);
  const seed = (input.pageNumber ?? 0) * 37 + input.title.length * 13;
  const sunX = 185 + (seed % 560);
  const sunY = 92 + (seed % 65);
  const label = escapeXml(
    (input.isCover ? input.title : input.captionTr || input.title).slice(0, 64)
  );
  const badge = escapeXml(
    input.isCover
      ? `LINGOZERA • ${input.artStyle.toUpperCase()}`
      : `SAYFA ${input.pageNumber ?? 1} • ${input.artStyle.toUpperCase()}`
  );
  const motifSvg = renderMotifLayer(
    motif,
    c1,
    c2,
    c3,
    gold,
    style.accent,
    style.glow,
    seed
  );

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="52%" stop-color="${c2}" />
      <stop offset="100%" stop-color="${c3}" />
    </linearGradient>
    <radialGradient id="orb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${gold}" stop-opacity="0.95" />
      <stop offset="42%" stop-color="${gold}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${gold}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ridge1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.92" />
      <stop offset="100%" stop-color="${c1}" stop-opacity="0.98" />
    </linearGradient>
    <linearGradient id="ridge2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.96" />
      <stop offset="100%" stop-color="#04150E" stop-opacity="1" />
    </linearGradient>
  </defs>

  <rect width="960" height="540" fill="url(#sky)" />
  <circle cx="${sunX}" cy="${sunY}" r="155" fill="url(#orb)" />
  <circle cx="${sunX}" cy="${sunY}" r="34" fill="${gold}" fill-opacity="0.94" />

  <g opacity="0.65" fill="${gold}">
    <circle cx="115" cy="78" r="2.2" />
    <circle cx="245" cy="58" r="1.8" />
    <circle cx="410" cy="92" r="2.5" />
    <circle cx="668" cy="68" r="2.1" />
    <circle cx="815" cy="108" r="2.4" />
    <circle cx="885" cy="60" r="1.7" />
    <circle cx="540" cy="52" r="1.6" />
  </g>

  ${motifSvg}

  <rect x="26" y="24" width="908" height="492" rx="22" fill="none" stroke="${gold}" stroke-opacity="0.35" stroke-width="1.5" />
  <rect x="44" y="426" width="872" height="72" rx="16" fill="#041810" fill-opacity="0.68" stroke="${gold}" stroke-opacity="0.4" />
  <text x="68" y="452" fill="${gold}" font-family="Georgia, serif" font-size="13" font-weight="700" letter-spacing="2.1">${badge}</text>
  <text x="68" y="481" fill="#F8F5EC" font-family="Georgia, serif" font-size="20" font-weight="700">${label}</text>
</svg>`;

  return Buffer.from(svg, "utf-8");
}

// ============================================================================
// GERÇEK GÖRSEL FORMAT TESPİTİ (MAGIC BYTES) & PROMPT OLUŞTURUCU
// ============================================================================
function detectImageFormat(
  buffer: Buffer,
  headerContentType?: string | null
): { ext: "jpg" | "png" | "webp"; contentType: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", contentType: "image/png" };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: "webp", contentType: "image/webp" };
  }

  const ct = (headerContentType || "").toLowerCase();
  if (ct.includes("image/jpeg") || ct.includes("image/jpg")) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }
  if (ct.includes("image/png")) {
    return { ext: "png", contentType: "image/png" };
  }
  if (ct.includes("image/webp")) {
    return { ext: "webp", contentType: "image/webp" };
  }

  return null;
}

function buildCinematicImagePrompt(input: SceneImageInput): string {
  const styleMeta = resolveStyleMeta(input.artStyle);
  const cleanScene = input.prompt.replace(/\s+/g, " ").trim();
  const qualityCue =
    input.visualQuality === "studio_hd"
      ? "ultra crisp high-detail editorial artwork, volumetric lighting, rich atmospheric depth"
      : "balanced clean storybook artwork, expressive lighting, atmospheric depth";
  const framingCue = input.isCover
    ? "book cover illustration, iconic central focal subject, cinematic composition, absolutely no text, no title, no letters, no words, no watermark, no signature"
    : "cinematic 16:9 storybook scene illustration, cohesive color harmony, expressive framing, absolutely no text, no letters, no words, no speech bubbles, no watermark, no signature";

  return `${cleanScene}. Style: ${styleMeta.enDirective}. ${qualityCue}, ${framingCue}.`.slice(
    0,
    1850
  );
}

function formatCloudflareFallbackReasonTr(diagCode: CloudflareImageDiagCode): string {
  switch (diagCode) {
    case "CF_MISSING_ENV":
      return "Cloudflare FLUX anahtarları tanımlı değil [Tanı: CF_MISSING_ENV], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_401_AUTH":
      return "Cloudflare FLUX erişilemedi [Tanı: CF_401_AUTH], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_403_AUTH":
      return "Cloudflare FLUX erişilemedi [Tanı: CF_403_AUTH], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_429_QUOTA":
      return "Cloudflare FLUX günlük kotasına ulaşıldı [Tanı: CF_429_QUOTA], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_404_MODEL":
      return "Cloudflare FLUX modeli erişilemedi [Tanı: CF_404_MODEL], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_TIMEOUT":
      return "Cloudflare FLUX 15 sn içinde yanıt vermedi [Tanı: CF_TIMEOUT], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_5XX_UPSTREAM":
      return "Cloudflare FLUX geçici sunucu hatası verdi [Tanı: CF_5XX_UPSTREAM], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_NETWORK":
      return "Cloudflare FLUX sunucusuna bağlanılamadı [Tanı: CF_NETWORK], 0 TL stilize sahne yedeği kullanıldı.";
    case "CF_INVALID_RESPONSE":
      return "Cloudflare FLUX geçerli görsel verisi döndürmedi [Tanı: CF_INVALID_RESPONSE], 0 TL stilize sahne yedeği kullanıldı.";
    default:
      return "Cloudflare FLUX erişilemedi [Tanı: CF_ERROR], 0 TL stilize sahne yedeği kullanıldı.";
  }
}

interface CloudflareCallOutcome {
  ok: true;
  buffer: Buffer;
  contentType: string;
  ext: "jpg" | "png" | "webp";
  provider: "cloudflare-flux" | "cloudflare-sdxl";
  model: string;
}

interface CloudflareCallFailure {
  ok: false;
  httpStatus: number | null;
  diagCode: CloudflareImageDiagCode;
  isModelError: boolean;
  shouldTripCircuit: boolean;
  isTransient: boolean;
  summary: string;
}

function buildCloudflareRequestBody(
  model: string,
  fullPrompt: string
): Record<string, unknown> {
  if (model === CF_PRIMARY_MODEL) {
    return {
      prompt: fullPrompt,
      steps: 4,
    };
  }
  if (model.includes("lightning")) {
    return {
      prompt: fullPrompt,
      num_steps: 4,
    };
  }
  return {
    prompt: fullPrompt,
    num_steps: 12,
  };
}

function classifyCloudflareHttpError(
  httpStatus: number,
  bodyText: string
): {
  diagCode: CloudflareImageDiagCode;
  isModelError: boolean;
  shouldTripCircuit: boolean;
  isTransient: boolean;
  summary: string;
} {
  const lower = bodyText.toLowerCase();

  if (httpStatus === 401) {
    return {
      diagCode: "CF_401_AUTH",
      isModelError: false,
      shouldTripCircuit: true,
      isTransient: false,
      summary: "HTTP 401 yetki/token doğrulama hatası",
    };
  }

  if (httpStatus === 403) {
    return {
      diagCode: "CF_403_AUTH",
      isModelError: false,
      shouldTripCircuit: true,
      isTransient: false,
      summary: "HTTP 403 Workers AI erişim izni hatası",
    };
  }

  if (
    httpStatus === 429 ||
    lower.includes("quota") ||
    lower.includes("rate limit") ||
    lower.includes("neurons")
  ) {
    return {
      diagCode: "CF_429_QUOTA",
      isModelError: false,
      shouldTripCircuit: true,
      isTransient: false,
      summary: "HTTP 429 günlük ücretsiz kota/limit dolumu",
    };
  }

  const looksLikeModelError =
    httpStatus === 404 ||
    lower.includes("no such model") ||
    lower.includes("model not found") ||
    lower.includes("invalid model") ||
    lower.includes("model unavailable") ||
    lower.includes("not found");

  if (looksLikeModelError) {
    return {
      diagCode: "CF_404_MODEL",
      isModelError: true,
      shouldTripCircuit: false,
      isTransient: false,
      summary: `HTTP ${httpStatus} model bulunamadı/kullanılamıyor`,
    };
  }

  if (httpStatus >= 500) {
    return {
      diagCode: "CF_5XX_UPSTREAM",
      isModelError: false,
      shouldTripCircuit: false,
      isTransient: true,
      summary: `HTTP ${httpStatus} Cloudflare sunucu hatası`,
    };
  }

  return {
    diagCode: "CF_ERROR",
    isModelError: httpStatus === 400,
    shouldTripCircuit: false,
    isTransient: false,
    summary: `HTTP ${httpStatus} istek hatası`,
  };
}

async function invokeCloudflareModel(
  creds: { accountId: string; apiToken: string },
  model: string,
  fullPrompt: string
): Promise<CloudflareCallOutcome | CloudflareCallFailure> {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    creds.accountId
  )}/ai/run/${model}`;

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, CF_IMAGE_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildCloudflareRequestBody(model, fullPrompt)),
      signal: controller.signal,
      cache: "no-store",
    });

    const headerCt = res.headers.get("content-type") || "";
    const rawBuffer = Buffer.from(await res.arrayBuffer());

    if (!res.ok) {
      const errorPreview = rawBuffer.toString("utf-8", 0, Math.min(rawBuffer.length, 600));
      const classified = classifyCloudflareHttpError(res.status, errorPreview);
      return {
        ok: false,
        httpStatus: res.status,
        ...classified,
      };
    }

    // Çift Yanıt Formatı Desteği:
    // 1) JSON içinde base64 ({ result: { image: "..." } }) — FLUX modelleri
    // 2) Doğrudan ikili görsel (image/png veya image/jpeg) — SDXL modelleri
    const looksLikeJson =
      headerCt.toLowerCase().includes("application/json") ||
      (rawBuffer.length > 0 && rawBuffer[0] === 0x7b); // '{'

    let imageBuffer: Buffer | null = null;

    if (looksLikeJson) {
      try {
        const parsed = JSON.parse(rawBuffer.toString("utf-8")) as {
          success?: boolean;
          result?: { image?: string } | string;
          image?: string;
          errors?: Array<{ message?: string; code?: number }>;
        };

        if (parsed.success === false) {
          const errText = (parsed.errors || [])
            .map((e) => `${e.code ?? ""} ${e.message ?? ""}`)
            .join(" ");
          const classified = classifyCloudflareHttpError(res.status || 400, errText);
          return {
            ok: false,
            httpStatus: res.status,
            ...classified,
          };
        }

        const rawB64 =
          typeof parsed.result === "object" && parsed.result !== null
            ? parsed.result.image
            : typeof parsed.result === "string"
            ? parsed.result
            : parsed.image;

        if (typeof rawB64 === "string" && rawB64.length > 100) {
          const cleanedB64 = rawB64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "").trim();
          imageBuffer = Buffer.from(cleanedB64, "base64");
        }
      } catch {
        return {
          ok: false,
          httpStatus: res.status,
          diagCode: "CF_INVALID_RESPONSE",
          isModelError: false,
          shouldTripCircuit: false,
          isTransient: true,
          summary: "JSON görsel yanıtı ayrıştırılamadı",
        };
      }
    } else {
      imageBuffer = rawBuffer;
    }

    if (!imageBuffer || imageBuffer.length <= 512) {
      return {
        ok: false,
        httpStatus: res.status,
        diagCode: "CF_INVALID_RESPONSE",
        isModelError: false,
        shouldTripCircuit: false,
        isTransient: true,
        summary: "Boş veya geçersiz görsel verisi döndü",
      };
    }

    const detected = detectImageFormat(imageBuffer, looksLikeJson ? null : headerCt);
    if (!detected) {
      return {
        ok: false,
        httpStatus: res.status,
        diagCode: "CF_INVALID_RESPONSE",
        isModelError: false,
        shouldTripCircuit: false,
        isTransient: true,
        summary: "Görsel bayt başlığı tanınamadı",
      };
    }

    return {
      ok: true,
      buffer: imageBuffer,
      contentType: detected.contentType,
      ext: detected.ext,
      provider: model === CF_PRIMARY_MODEL ? "cloudflare-flux" : "cloudflare-sdxl",
      model,
    };
  } catch (err) {
    const isAbort =
      (err instanceof Error && err.name === "AbortError") ||
      (err instanceof DOMException && err.name === "AbortError");

    if (isAbort) {
      return {
        ok: false,
        httpStatus: null,
        diagCode: "CF_TIMEOUT",
        isModelError: false,
        shouldTripCircuit: false,
        isTransient: true,
        summary: `Görsel isteği ${CF_IMAGE_TIMEOUT_MS}ms zaman aşımına uğradı`,
      };
    }

    return {
      ok: false,
      httpStatus: null,
      diagCode: "CF_NETWORK",
      isModelError: false,
      shouldTripCircuit: false,
      isTransient: true,
      summary: "Cloudflare Workers AI ağ bağlantısı başarısız",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function tryGenerateWithCloudflareAi(
  input: SceneImageInput,
  circuitBreaker?: BookImageCircuitBreaker
): Promise<{
  generated: CloudflareCallOutcome | null;
  attempts: ImageAttemptDiagnostic[];
  fallbackReasonTr: string | null;
  diagnosticCode: CloudflareImageDiagCode | null;
}> {
  // DEVRE KESİCİ: 401/403/429 veya eksik anahtar sonrası kalan sayfalar 0 ms'de yedeğe geçer
  if (circuitBreaker?.isCloudflareBlocked()) {
    const diagCode = circuitBreaker.getDiagnosticCode() || "CF_ERROR";
    return {
      generated: null,
      attempts: [],
      fallbackReasonTr:
        circuitBreaker.getBlockedReasonTr() ||
        formatCloudflareFallbackReasonTr(diagCode),
      diagnosticCode: diagCode,
    };
  }

  const creds = getCloudflareCredentials();
  if (!creds) {
    const reason = formatCloudflareFallbackReasonTr("CF_MISSING_ENV");
    circuitBreaker?.tripCloudflareBlocked(reason, "CF_MISSING_ENV");
    return {
      generated: null,
      attempts: [],
      fallbackReasonTr: reason,
      diagnosticCode: "CF_MISSING_ENV",
    };
  }

  const fullPrompt = buildCinematicImagePrompt(input);
  const attempts: ImageAttemptDiagnostic[] = [];

  // Bu kitapta çalıştığı kanıtlanmış bir model varsa doğrudan onunla başla
  const proven = circuitBreaker?.getProvenWorkingModel();
  const baseOrder: string[] = proven
    ? [proven]
    : [CF_PRIMARY_MODEL, ...CF_BACKUP_MODELS];

  let lastDiagCode: CloudflareImageDiagCode = "CF_ERROR";
  let allModelErrors = true;

  for (let i = 0; i < baseOrder.length; i++) {
    const model = baseOrder[i];
    if (circuitBreaker?.isModelBlacklisted(model)) {
      continue;
    }

    const outcome = await invokeCloudflareModel(creds, model, fullPrompt);
    if (outcome.ok) {
      circuitBreaker?.markWorkingModel(model);
      attempts.push({
        model,
        httpStatus: 200,
        diagCode: "OK",
        summary: "Görsel üretildi",
      });
      return {
        generated: outcome,
        attempts,
        fallbackReasonTr: null,
        diagnosticCode: null,
      };
    }

    lastDiagCode = outcome.diagCode;
    attempts.push({
      model,
      httpStatus: outcome.httpStatus,
      diagCode: outcome.diagCode,
      summary: outcome.summary,
    });

    // 401 / 403 / 429 -> Devre kesiciyi anında aç, yedek modelleri ve kalan sayfaları bekleme!
    if (outcome.shouldTripCircuit) {
      const reason = formatCloudflareFallbackReasonTr(outcome.diagCode);
      circuitBreaker?.tripCloudflareBlocked(reason, outcome.diagCode);
      return {
        generated: null,
        attempts,
        fallbackReasonTr: reason,
        diagnosticCode: outcome.diagCode,
      };
    }

    // Yalnızca 404 / model hatasında yedek Cloudflare SDXL modeline geç
    if (outcome.isModelError) {
      circuitBreaker?.blacklistModel(model);
      continue;
    }

    allModelErrors = false;

    // Zaman aşımı / 5xx / ağ hatası -> yedek modele geçip fazladan 15 sn daha yakma; bu sahne için yedeğe dön
    const reason = formatCloudflareFallbackReasonTr(outcome.diagCode);
    if (outcome.isTransient) {
      circuitBreaker?.recordTransientFailure(reason, outcome.diagCode);
    }

    return {
      generated: null,
      attempts,
      fallbackReasonTr: reason,
      diagnosticCode: outcome.diagCode,
    };
  }

  const finalDiag: CloudflareImageDiagCode = allModelErrors
    ? "CF_404_MODEL"
    : lastDiagCode;
  const finalReason = formatCloudflareFallbackReasonTr(finalDiag);
  if (allModelErrors) {
    circuitBreaker?.tripCloudflareBlocked(finalReason, finalDiag);
  }

  return {
    generated: null,
    attempts,
    fallbackReasonTr: finalReason,
    diagnosticCode: finalDiag,
  };
}

/**
 * 0 TL Cloudflare Workers AI (FLUX) Birincil Görsel Üretim Motoru:
 * 1) `text_only` (1 kredi) modunda kesinlikle harici görsel isteği atmaz.
 * 2) `low_visual` (2 kredi) ve `rich_visual` (4 kredi) modlarında birincil olarak
 *    Cloudflare Workers AI `@cf/black-forest-labs/flux-1-schnell` (`steps: 4`) kullanır.
 * 3) Yalnızca birincil model 404/model hatası verirse yedek Cloudflare SDXL modellerini dener.
 * 4) 401/403/429 hatalarında kitap bazlı devre kesiciyi açarak kalan sayfaları beklemeden
 *    0 TL stilize sahne çizimi yedeğiyle tamamlar.
 * 5) Üretilen görselleri gerçek bayt başlığına (.jpg/.png) göre `book-media` Supabase Storage'a yükler.
 */
export async function generateBookSceneImage(
  input: SceneImageInput,
  circuitBreaker?: BookImageCircuitBreaker
): Promise<SceneImageResult> {
  // 1 kredilik Sadece Yazı (text_only) modunda harici görsel çağrısı kesinlikle yapılmaz.
  if (input.visualMode === "text_only") {
    return {
      url: null,
      provider: "none",
      modelUsed: null,
      fallbackUsed: false,
      fallbackReasonTr: null,
      diagnosticCode: null,
    };
  }

  const basePath = input.storagePath.replace(/\.(png|jpg|jpeg|webp|svg)$/i, "");
  let fallbackReasonTr: string | null = null;
  let diagnosticCode: CloudflareImageDiagCode | null = null;
  let attempts: ImageAttemptDiagnostic[] = [];

  // 1. Birincil: Cloudflare Workers AI (FLUX -> 404'te SDXL yedek)
  try {
    const attemptResult = await tryGenerateWithCloudflareAi(
      input,
      circuitBreaker
    );
    attempts = attemptResult.attempts;
    fallbackReasonTr = attemptResult.fallbackReasonTr;
    diagnosticCode = attemptResult.diagnosticCode;

    if (attemptResult.generated) {
      const gen = attemptResult.generated;
      try {
        const url = await uploadBookMedia({
          storagePath: `${basePath}.${gen.ext}`,
          buffer: gen.buffer,
          contentType: gen.contentType,
        });
        return {
          url,
          provider: gen.provider,
          modelUsed: gen.model,
          fallbackUsed: false,
          fallbackReasonTr: null,
          diagnosticCode: null,
          attempts,
        };
      } catch (uploadErr) {
        const errText =
          uploadErr instanceof Error ? uploadErr.message : String(uploadErr);
        console.warn(`[imageProvider] book-media yükleme hatası: ${errText}`);
        const inlineRealUrl = `data:${gen.contentType};base64,${gen.buffer.toString("base64")}`;
        return {
          url: inlineRealUrl,
          provider: gen.provider,
          modelUsed: gen.model,
          fallbackUsed: false,
          fallbackReasonTr: null,
          diagnosticCode: null,
          attempts,
        };
      }
    }
  } catch {
    diagnosticCode = "CF_ERROR";
    fallbackReasonTr = formatCloudflareFallbackReasonTr("CF_ERROR");
    circuitBreaker?.recordTransientFailure(fallbackReasonTr, "CF_ERROR");
  }

  // 2. Güvenli 0 TL Sahneye Özel Stilize İllüstrasyon -> `book-media` Storage (olmazsa inline data URI)
  const svgBuffer = buildFallbackArtworkSvg(input);
  try {
    const url = await uploadBookMedia({
      storagePath: `${basePath}.svg`,
      buffer: svgBuffer,
      contentType: "image/svg+xml",
    });
    return {
      url,
      provider: "lingozera-svg-fallback",
      modelUsed: null,
      fallbackUsed: true,
      fallbackReasonTr,
      diagnosticCode,
      attempts,
    };
  } catch {
    const inlineSvgUrl = `data:image/svg+xml;base64,${svgBuffer.toString("base64")}`;
    return {
      url: inlineSvgUrl,
      provider: "lingozera-svg-fallback",
      modelUsed: null,
      fallbackUsed: true,
      fallbackReasonTr,
      diagnosticCode,
      attempts,
    };
  }
}
