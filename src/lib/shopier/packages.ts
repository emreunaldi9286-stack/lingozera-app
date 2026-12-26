export type ShopierPackageCode = "pack_10" | "pack_30" | "pack_60";

export interface ShopierPackage {
  code: ShopierPackageCode;
  title: string;
  subtitle: string;
  credits: number;
  priceTry: number;
  priceTl: string;
  perCredit: string;
  highlights: string[];
  popular: boolean;
  envVarName: string;
  shopierUrl: string;
}

/**
 * Merkezi Shopier kredi paket tanımları.
 * Next.js istemci paketlemesinin ortam değişkenlerini görebilmesi için
 * NEXT_PUBLIC_SHOPIER_LINK_* değerleri statik olarak okunur.
 */
export const SHOPIER_PACKAGES: ShopierPackage[] = [
  {
    code: "pack_10",
    title: "Başlangıç Paketi",
    subtitle: "İlk kişisel stüdyo kitapların için ideal",
    credits: 10,
    priceTry: 149,
    priceTl: "149 TL",
    perCredit: "14,90 TL / kredi",
    highlights: [
      "10 adet Metin+Ses kitabı veya 5 Az Görselli kitap",
      "Öbek vurgulu stüdyo seslendirme & Lexa AI",
      "Krediler süresiz geçerlidir, hiç silinmez",
    ],
    popular: false,
    envVarName: "NEXT_PUBLIC_SHOPIER_LINK_10",
    shopierUrl: (process.env.NEXT_PUBLIC_SHOPIER_LINK_10 || "").trim(),
  },
  {
    code: "pack_30",
    title: "Yoğun Paket",
    subtitle: "Düzenli okuma ve görselli hikâye tutkusu",
    credits: 30,
    priceTry: 349,
    priceTl: "349 TL",
    perCredit: "11,63 TL / kredi",
    highlights: [
      "7 Bol Görselli Stüdyo Kitap + ekstra sesli hikâye",
      "Kayıtlı kelimelerden sınırsız yeni hikâye kurgusu",
      "Kredi başına %22 daha avantajlı",
    ],
    popular: true,
    envVarName: "NEXT_PUBLIC_SHOPIER_LINK_30",
    shopierUrl: (process.env.NEXT_PUBLIC_SHOPIER_LINK_30 || "").trim(),
  },
  {
    code: "pack_60",
    title: "Stüdyo Paketi",
    subtitle: "300 saatlik seviye atlama maratonu için",
    credits: 60,
    priceTry: 599,
    priceTl: "599 TL",
    perCredit: "9,98 TL / kredi",
    highlights: [
      "15 Bol Görselli Stüdyo Kitap veya 60 Metin+Ses kitabı",
      "Sınırsız abonelik baskısı yok — kullandıkça düşer",
      "En ekonomik birim fiyat (%33 tasarruf)",
    ],
    popular: false,
    envVarName: "NEXT_PUBLIC_SHOPIER_LINK_60",
    shopierUrl: (process.env.NEXT_PUBLIC_SHOPIER_LINK_60 || "").trim(),
  },
];

export function isValidShopierCheckoutUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getShopierPackageByCode(
  code: string | null | undefined
): ShopierPackage | null {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  return SHOPIER_PACKAGES.find((p) => p.code === normalized) || null;
}

export function matchShopierPackageFromWebhook(input: {
  packageCode?: string | null;
  productTitle?: string | null;
  creditsAmount?: number | null;
  priceTry?: number | null;
}): ShopierPackage | null {
  const byCode = getShopierPackageByCode(input.packageCode);
  if (byCode) return byCode;

  if (typeof input.creditsAmount === "number" && Number.isFinite(input.creditsAmount)) {
    const byCredits = SHOPIER_PACKAGES.find(
      (p) => p.credits === Math.round(input.creditsAmount!)
    );
    if (byCredits) return byCredits;
  }

  if (typeof input.priceTry === "number" && Number.isFinite(input.priceTry)) {
    const byPrice = SHOPIER_PACKAGES.find(
      (p) => Math.abs(p.priceTry - input.priceTry!) <= 5
    );
    if (byPrice) return byPrice;
  }

  if (input.productTitle) {
    const title = input.productTitle.toLocaleLowerCase("tr-TR");
    if (title.includes("60") || title.includes("stüdyo") || title.includes("studyo")) {
      return SHOPIER_PACKAGES.find((p) => p.code === "pack_60") || null;
    }
    if (title.includes("30") || title.includes("yoğun") || title.includes("yogun")) {
      return SHOPIER_PACKAGES.find((p) => p.code === "pack_30") || null;
    }
    if (
      title.includes("10") ||
      title.includes("başlangıç") ||
      title.includes("baslangic")
    ) {
      return SHOPIER_PACKAGES.find((p) => p.code === "pack_10") || null;
    }
  }

  return null;
}
