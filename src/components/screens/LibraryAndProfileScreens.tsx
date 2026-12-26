"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Clock,
  Coins,
  ExternalLink,
  FileText,
  FileUp,
  Flame,
  Globe2,
  Headphones,
  Link2,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Palette,
  PlusCircle,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Type,
  User,
  Video,
  X,
} from "lucide-react";
import {
  AccentThemeChoice,
  ALL_CEFR_LEVELS,
  ReaderFontChoice,
  useLingo,
} from "@/context/LingoContext";
import { CefrSubLevel } from "@/data/grammarData";
import { ShowcaseBook } from "@/data/booksAndDictionary";
import {
  isValidShopierCheckoutUrl,
  SHOPIER_PACKAGES,
  type ShopierPackage,
  type ShopierPackageCode,
} from "@/lib/shopier/packages";

// ============================================================================
// ORTAK SIVI CAM ANAHTAR (crafted by Needle.jpg — 3B Kalın Cam Switch)
// ============================================================================
function GlassLiquidSwitch({
  checked,
  onChange,
  variant = "emerald",
  disabled = false,
  ariaLabel,
}: {
  checked: boolean;
  onChange?: () => void;
  variant?: "emerald" | "gold" | "locked";
  disabled?: boolean;
  ariaLabel: string;
}) {
  const trackClasses =
    variant === "locked"
      ? "bg-[#13221B]/12 dark:bg-white/10 border-[#C89B2B]/25 dark:border-gold/20 opacity-65 cursor-not-allowed"
      : checked
      ? variant === "gold"
        ? "bg-gradient-to-r from-[#C89B2B] via-[#E2C15A] to-[#F5D97B] border-[#FEF08A]/80 shadow-[0_0_18px_-2px_rgba(226,193,90,0.65),inset_0_1.5px_1px_rgba(255,255,255,0.65)]"
        : "bg-gradient-to-r from-[#0B4F32] via-[#108757] to-[#10B981] border-[#6EE7B7]/75 shadow-[0_0_18px_-2px_rgba(16,185,129,0.58),inset_0_1.5px_1px_rgba(255,255,255,0.5)]"
      : "bg-[#E7E0D0]/90 dark:bg-[#062216]/90 border-[#C89B2B]/32 dark:border-gold/25 shadow-[inset_0_2px_5px_rgba(11,79,50,0.14)]";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => {
        if (!disabled && onChange) onChange();
      }}
      className={`relative inline-flex items-center w-12 h-7 rounded-full border p-0.5 transition-all duration-200 shrink-0 ${trackClasses} ${
        disabled ? "" : "cursor-pointer"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`w-5 h-5 rounded-full flex items-center justify-center shadow-[0_3px_8px_rgba(0,0,0,0.28),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ${
          checked
            ? "ml-auto bg-gradient-to-b from-white via-[#FFFBEB] to-[#FEF3C7]"
            : "mr-auto bg-gradient-to-b from-white to-[#EDE7DA] dark:from-[#CBE3D6] dark:to-[#8FB09F]"
        }`}
      >
        {variant === "locked" && (
          <Lock className="w-2.5 h-2.5 text-[#4A5550] dark:text-[#072A1B]" />
        )}
      </motion.span>
    </button>
  );
}

// ============================================================================
// 3B KİTAP KAPAĞI SANAT KATMANI (Ekran 12 Cover-Flow & Kitap Kartları İçin)
// ============================================================================
function getBookCoverPalette(accent: ShowcaseBook["coverAccent"]) {
  switch (accent) {
    case "glacier":
      return {
        bg: "from-[#0B2C3D] via-[#0E5668] to-[#082433]",
        orbA: "bg-sky-300/35",
        orbB: "bg-emerald-400/28",
        border: "border-sky-200/45",
        badge: "bg-sky-300/20 text-sky-100 border-sky-200/45",
        motif: "❄",
      };
    case "gold":
      return {
        bg: "from-[#3D2B07] via-[#7A5610] to-[#1F1604]",
        orbA: "bg-amber-300/40",
        orbB: "bg-emerald-400/22",
        border: "border-amber-200/55",
        badge: "bg-amber-200/20 text-amber-100 border-amber-200/50",
        motif: "✦",
      };
    case "amber":
      return {
        bg: "from-[#3B1E0B] via-[#8F4B16] to-[#1C1208]",
        orbA: "bg-orange-300/35",
        orbB: "bg-amber-300/30",
        border: "border-amber-200/50",
        badge: "bg-amber-200/20 text-amber-50 border-amber-200/45",
        motif: "☀",
      };
    default:
      return {
        bg: "from-[#063420] via-[#0E6440] to-[#062417]",
        orbA: "bg-emerald-300/35",
        orbB: "bg-amber-300/30",
        border: "border-emerald-200/45",
        badge: "bg-emerald-200/20 text-emerald-50 border-emerald-200/45",
        motif: "❖",
      };
  }
}

function getCategoryLabelTr(category: ShowcaseBook["category"]) {
  if (category === "my_books") return "Kitaplarım";
  if (category === "showcase_free") return "Ücretsiz Vitrin";
  return "Topluluk Seçkisi";
}

function BookCoverImageLayer({
  src,
  alt,
  compact = false,
}: {
  src?: string | null;
  alt: string;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return null;

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          compact
            ? "bg-gradient-to-t from-black/75 via-black/15 to-black/35"
            : "bg-gradient-to-t from-[#03140D]/90 via-[#03140D]/28 to-[#03140D]/45"
        }`}
      />
    </>
  );
}

// ============================================================================
// EKRAN 12: KÜTÜPHANE & KENDİ METNİNİ YÜKLEME
// Referanslar: Desain grafis.jpg, Интерактивный график, Designer Salim.webp,
//              Cancellations - GymForce.mp4, crafted by Needle.jpg
// ============================================================================
export function Screen12LibraryAndUpload() {
  const { books, openBookInReader, addCustomUploadedBook } = useLingo();

  const [tab, setTab] = useState<"my_books" | "showcase_free" | "community">("showcase_free");
  const [myStatusFilter, setMyStatusFilter] = useState<"all" | "in_progress" | "completed">("all");
  const [levelFilter, setLevelFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // 3B Cover-Flow aktif vitrin indeksi
  const [coverFlowIndex, setCoverFlowIndex] = useState<number>(0);

  // Kendi Metnini / EPUB / PDF / Web Makalesi Yükleme Çekmecesi
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState<boolean>(true);
  const [uploadSourceType, setUploadSourceType] = useState<
    "EPUB / PDF Dosya" | "Metin Yapıştır" | "Web Makalesi"
  >("Metin Yapıştır");
  const [uploadTitle, setUploadTitle] = useState("My Personal Article — Morning Habits");
  const [uploadWebUrl, setUploadWebUrl] = useState(
    "https://example.com/articles/deep-reading-habits"
  );
  const [uploadBody, setUploadBody] = useState(
    "A calm morning breeze helps the mind focus deeply before work. When you read comprehensible stories every day, unfamiliar vocabulary becomes natural without stress."
  );
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const uploadSectionRef = useRef<HTMLDivElement | null>(null);

  // Cover-Flow için vitrin havuzu (tüm kitaplar; yeni eklenenler otomatik en başa gelir)
  const safeCoverIndex = books.length > 0 ? coverFlowIndex % books.length : 0;
  const featuredBook = books[safeCoverIndex] || books[0];

  const handleCoverPrev = () => {
    if (books.length <= 1) return;
    setCoverFlowIndex((prev) => (prev - 1 + books.length) % books.length);
  };

  const handleCoverNext = () => {
    if (books.length <= 1) return;
    setCoverFlowIndex((prev) => (prev + 1) % books.length);
  };

  // Sekme sayıları
  const tabCounts = useMemo(() => {
    return {
      my_books: books.filter((b) => b.category === "my_books").length,
      showcase_free: books.filter((b) => b.category === "showcase_free").length,
      community: books.filter((b) => b.category === "community").length,
    };
  }, [books]);

  // Filtrelenmiş Kütüphane Kitapları
  const displayedBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      if (b.category !== tab) return false;
      if (tab === "my_books" && myStatusFilter !== "all" && b.status !== myStatusFilter) {
        return false;
      }
      if (levelFilter !== "ALL" && b.level !== levelFilter) {
        return false;
      }
      if (
        q &&
        !b.title.toLowerCase().includes(q) &&
        !b.subtitleTr.toLowerCase().includes(q) &&
        !b.level.toLowerCase().includes(q) &&
        !b.artStyle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [books, tab, myStatusFilter, levelFilter, searchQuery]);

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    setUploadTitle(file.name.replace(/\.[^.]+$/, ""));
    if (file.name.endsWith(".txt")) {
      const txt = await file.text();
      if (txt.trim()) setUploadBody(txt.slice(0, 1800));
    } else {
      setUploadBody(
        `Loaded privately from "${file.name}". The cool breeze blowing through the window felt refreshing as the chapter opened with quiet clarity.`
      );
    }
  };

  const handleDemoWebArticleExtract = () => {
    setUploadTitle("The Science of Comprehensible Reading (Web Makalesi)");
    setUploadBody(
      "Reading stories slightly above your comfort zone allows the brain to acquire natural grammar patterns effortlessly. Each meaningful chapter builds lasting listening intuition without tiring memorization."
    );
  };

  const scrollToUploadDrawer = () => {
    setUploadDrawerOpen(true);
    uploadSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const LIBRARY_TABS: {
    id: "my_books" | "showcase_free" | "community";
    label: string;
    shortLabel: string;
    count: number;
  }[] = [
    {
      id: "my_books",
      label: "Kitaplarım (Devam / Biten)",
      shortLabel: "Kitaplarım",
      count: tabCounts.my_books,
    },
    {
      id: "showcase_free",
      label: "Ücretsiz Vitrin (0 TL)",
      shortLabel: "Ücretsiz Vitrin",
      count: tabCounts.showcase_free,
    },
    {
      id: "community",
      label: "Topluluk Kütüphanesi (İsteğe Bağlı)",
      shortLabel: "Topluluk",
      count: tabCounts.community,
    },
  ];

  const WAVE_BARS = [0.45, 0.92, 0.62, 1, 0.54, 0.85, 0.4];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      {/* =====================================================================
          ÜST PRESTİJ BAŞLIK & HIZLI YÜKLEME AKSİYONU
         ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright">
            <BookOpen className="w-4 h-4" />
            <span>3B Cover-Flow Vitrini • Kişisel & Topluluk Kütüphanesi</span>
          </div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
            Kütüphane & Kendi Metnini Yükle
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="liquid-pill min-h-[42px] px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#0B4F32] dark:text-emerald-200 inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#C89B2B] dark:text-gold-bright" />
            <span>{books.length} Eser Hazır</span>
          </span>

          <button
            type="button"
            onClick={scrollToUploadDrawer}
            className="liquid-pill min-h-[42px] px-4 py-2 rounded-2xl text-xs font-extrabold text-[#13221B] dark:text-gold-bright inline-flex items-center gap-2 hover:scale-[1.02] transition cursor-pointer border-gold/50"
          >
            <FileUp className="w-3.5 h-3.5 text-[#0B4F32] dark:text-gold-bright" />
            <span>EPUB / PDF / Metin Yükle</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          1. 3B KAPAK YELPAZESİ / COVER-FLOW VİTRİNİ (Desain grafis.jpg)
         ===================================================================== */}
      {featuredBook && (
        <section className="academy-mist-stage rounded-[28px] p-5 sm:p-7 space-y-5">
          {/* Vitrin Üst Şeridi */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="px-3 py-1 rounded-full liquid-pill text-[11px] font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
                <span>3B Kapak Yelpazesi</span>
              </span>
              <span className="text-xs font-semibold text-[#4A5550] dark:text-[#B4D0C2] hidden sm:inline">
                Yan kapaklara tıklayarak öne getirin veya kaydırın
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold tabular-nums text-[#4A5550] dark:text-[#B4D0C2] mr-1">
                {safeCoverIndex + 1} / {books.length}
              </span>
              <button
                type="button"
                onClick={handleCoverPrev}
                aria-label="Önceki kitap kapağı"
                className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#0B4F32] dark:text-gold-bright hover:scale-105 active:scale-95 transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleCoverNext}
                aria-label="Sonraki kitap kapağı"
                className="liquid-pill w-10 h-10 rounded-full flex items-center justify-center text-[#0B4F32] dark:text-gold-bright hover:scale-105 active:scale-95 transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 3B Perspektifli Yelpaze Sahnesi */}
          <div className="coverflow-stage relative h-[285px] sm:h-[315px] flex items-center justify-center overflow-hidden select-none">
            {/* Merkez Altı Zümrüt-Altın Yansıma Havuzu */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[280px] sm:w-[360px] h-14 rounded-full bg-gradient-to-r from-emerald-500/20 via-amber-400/28 to-emerald-500/20 blur-2xl"
            />

            {books.map((book, idx) => {
              // Dairesel (wrap-around) uzaklık hesaplaması
              let offset = idx - safeCoverIndex;
              const half = Math.floor(books.length / 2);
              if (offset > half) offset -= books.length;
              if (offset < -half) offset += books.length;

              const abs = Math.abs(offset);
              const isCenter = offset === 0;
              const isVisible = abs <= 2;

              const palette = getBookCoverPalette(book.coverAccent);
              const xOffset =
                offset === 0
                  ? 0
                  : offset > 0
                  ? 138 + (abs - 1) * 95
                  : -(138 + (abs - 1) * 95);
              const rotateY = offset === 0 ? 0 : offset > 0 ? -36 : 36;
              const scale = isCenter ? 1 : abs === 1 ? 0.82 : 0.68;
              const opacity = !isVisible ? 0 : isCenter ? 1 : abs === 1 ? 0.84 : 0.48;
              const zIndex = 30 - abs * 8;

              return (
                <motion.button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    if (isCenter) {
                      openBookInReader(book.id, false);
                    } else {
                      setCoverFlowIndex(idx);
                    }
                  }}
                  animate={{
                    x: xOffset,
                    scale,
                    rotateY,
                    opacity,
                    y: isCenter ? -6 : abs * 10,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 26,
                  }}
                  style={{ zIndex }}
                  className={`coverflow-book-spine absolute w-[190px] sm:w-[222px] h-[255px] sm:h-[282px] rounded-2xl border ${palette.border} bg-gradient-to-br ${palette.bg} text-left p-4 flex flex-col justify-between overflow-hidden cursor-pointer focus:outline-none ${
                    isCenter
                      ? "ring-2 ring-[#E2C15A]/80 dark:ring-[#FEF08A]/80"
                      : "hover:brightness-110"
                  }`}
                >
                  {/* Gerçek Kitap Kapağı Görseli (Varsa) */}
                  <BookCoverImageLayer src={book.coverImageUrl} alt={book.title} />

                  {/* Kapak İçi Atmosferik Işık Küreleri (Görsel yoksa belirgin) */}
                  {!book.coverImageUrl && (
                    <>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl ${palette.orbA}`}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-10 -left-8 w-36 h-36 rounded-full blur-2xl ${palette.orbB}`}
                      />
                    </>
                  )}
                  {/* Diyagonal Kristal Yansıma */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/25"
                  />
                  {/* Kitap Cilt Sırtı Çizgisi */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-2.5 w-[1.5px] bg-white/25"
                  />

                  {/* Üst Rozetler */}
                  <div className="relative z-10 flex items-center justify-between gap-1.5 pl-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E2C15A] text-[#072A1B] text-[10px] font-black shadow-sm">
                      {book.level}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[9px] font-bold backdrop-blur-md ${palette.badge}`}
                    >
                      {getCategoryLabelTr(book.category)}
                    </span>
                  </div>

                  {/* Orta Sanatsal Amblem ve Başlık */}
                  <div
                    className={`relative z-10 pl-2 space-y-2 ${
                      book.coverImageUrl ? "mt-auto mb-2" : "my-auto"
                    }`}
                  >
                    {!book.coverImageUrl && (
                      <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/25 backdrop-blur-md flex items-center justify-center text-lg text-[#FEF08A] shadow-inner">
                        {palette.motif}
                      </div>
                    )}
                    <h3 className="font-serif font-extrabold text-base sm:text-lg text-white leading-tight line-clamp-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                      {book.title}
                    </h3>
                    <p className="text-[10px] text-white/85 line-clamp-1 font-medium drop-shadow">
                      {book.artStyle} • ~{book.estimatedMinutes} dk
                    </p>
                  </div>

                  {/* Alt İlerleme & Etiket */}
                  <div className="relative z-10 pl-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-white/85">
                      <span>{book.visualMode}</span>
                      <span>%{book.progressPercent}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-[#E2C15A] to-[#FEF08A]"
                        style={{ width: `${Math.max(8, book.progressPercent)}%` }}
                      />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Alt Nokta Seçici */}
          <div className="flex items-center justify-center gap-1.5">
            {books.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`${b.title} kapağını öne getir`}
                onClick={() => setCoverFlowIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeCoverIndex
                    ? "w-7 bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A] dark:from-[#34D399] dark:to-[#FEF08A]"
                    : "w-2 bg-[#0B4F32]/25 dark:bg-white/25 hover:bg-gold"
                }`}
              />
            ))}
          </div>

          {/* MİNİ SES DALGALI İNCE UZUN CAM KİTAP BİLGİ KAPSÜLÜ (Desain grafis.jpg) */}
          <motion.div
            key={featuredBook.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="liquid-glass-elevated edge-flare-glass rounded-2xl sm:rounded-full px-4 sm:px-5 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5"
          >
            {/* Sol: Titreşen Mini Ses Dalgası + Kitap Bilgisi */}
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              {/* Canlı Mini Ses Dalgası Kapsülü */}
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B4F32] to-[#0E744B] dark:from-[#10B981]/30 dark:to-[#073623] border border-gold/55 flex items-center justify-center gap-[3px] px-2 shrink-0 shadow-[0_0_18px_-3px_rgba(16,185,129,0.52)]"
              >
                {WAVE_BARS.map((h, i) => (
                  <span
                    key={i}
                    className="animate-wave-bar w-[2.5px] rounded-full bg-gradient-to-t from-[#34D399] via-[#FEF08A] to-white"
                    style={{
                      height: `${Math.round(h * 22)}px`,
                      animationDelay: `${i * 0.13}s`,
                      animationDuration: `${0.85 + (i % 3) * 0.22}s`,
                    }}
                  />
                ))}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#0B4F32] text-[#FEF08A] dark:bg-gold-bright dark:text-[#072A1B] text-[10px] font-black">
                    {featuredBook.level}
                  </span>
                  <span className="text-[11px] font-bold text-[#9A6B10] dark:text-gold-bright">
                    {featuredBook.authorLabel}
                  </span>
                  <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                    • ~{featuredBook.estimatedMinutes} dk sesli
                  </span>
                </div>
                <p className="font-serif font-bold text-base sm:text-lg text-[#13221B] dark:text-white truncate">
                  {featuredBook.title}
                </p>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] truncate">
                  {featuredBook.subtitleTr}
                </p>
              </div>
            </div>

            {/* Sağ: Tek Tık Ekran 7 Okuyucu + Ekran 8 Sesli Mod */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
              <button
                type="button"
                onClick={() => openBookInReader(featuredBook.id, true)}
                title="Sadece Sesli Kitap Modu"
                className="liquid-pill min-h-[44px] px-3.5 py-2 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
              >
                <Headphones className="w-4 h-4 text-[#C89B2B] dark:text-gold-bright" />
                <span>Sesli</span>
              </button>

              <button
                type="button"
                onClick={() => openBookInReader(featuredBook.id, false)}
                className="glow-cta-capsule cursor-pointer"
              >
                <span className="glow-cta-inner min-h-[42px] px-5 py-2 text-xs font-extrabold inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#FEF08A]" />
                  <span>Okuyucuda Aç</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </motion.div>
        </section>
      )}

      {/* =====================================================================
          2. KAYAR CAM SEKMELER & ANA/ARA SEVİYE FİLTRESİ
          Referanslar: Интерактивный график + Designer Salim.webp
         ===================================================================== */}
      <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-4 sm:p-5 space-y-4">
        {/* Kayar Cam Yastıklı 3 Ana Sekme */}
        <div className="p-1.5 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 shadow-[inset_0_2px_6px_rgba(11,79,50,0.08)] overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {LIBRARY_TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative z-10 min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-white dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="libraryMainSlidingPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] via-[#0F6943] to-[#0B4F32] dark:from-[#E2C15A] dark:via-[#F5D97B] dark:to-[#E2C15A] border border-gold/65 shadow-[0_8px_20px_-6px_rgba(11,79,50,0.52),inset_0_1.5px_0_rgba(255,255,255,0.42)]"
                    />
                  )}
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.shortLabel}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                      active
                        ? "bg-white/20 text-[#FEF08A] dark:bg-[#072A1B]/18 dark:text-[#072A1B]"
                        : "bg-[#0B4F32]/10 dark:bg-white/10 text-[#0B4F32] dark:text-emerald-200"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Arama + Kitaplarım Durum Kayar Filtresi */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 edge-flare-glass rounded-2xl">
            <Search className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kitap adı, sanat tarzı veya seviye ara..."
              className="liquid-input w-full min-h-[44px] pl-11 pr-9 py-2.5 rounded-2xl text-xs sm:text-sm text-[#13221B] dark:text-white placeholder:text-[#6A7570] dark:placeholder:text-[#8FB09F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#4A5550] dark:text-[#B4D0C2]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {tab === "my_books" && (
            <div className="p-1 rounded-xl bg-[#EAE3D4]/80 dark:bg-[#052115]/85 border border-gold/25 inline-flex items-center gap-1 self-start md:self-auto">
              {[
                { id: "all", label: "Tümü" },
                { id: "in_progress", label: "Devam Edenler" },
                { id: "completed", label: "Bitenler" },
              ].map((f) => {
                const active = myStatusFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      setMyStatusFilter(f.id as "all" | "in_progress" | "completed")
                    }
                    className={`relative z-10 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                      active
                        ? "text-[#072A1B] dark:text-[#072A1B]"
                        : "text-[#4A5550] dark:text-[#B4D0C2]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="libraryMyStatusPill"
                        transition={{ type: "spring", stiffness: 440, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-[#FDE68A] via-[#E2C15A] to-[#F5D97B] border border-gold/70 shadow-sm"
                      />
                    )}
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}

          {tab === "community" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl liquid-pill text-[11px] font-bold text-[#0B4F32] dark:text-emerald-200">
              <Globe2 className="w-3.5 h-3.5 text-[#C89B2B] dark:text-gold-bright" />
              <span>Yalnızca AI ile üretilip isteğe bağlı paylaşılan hikâyeler</span>
            </span>
          )}
        </div>

        {/* Ana & Ara Seviyeler (A1–C2 + A1+..C1+) Cam Filtre Kapsülleri */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#C89B2B]/18 dark:border-gold/15">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright mr-1">
            Seviye:
          </span>
          <button
            type="button"
            onClick={() => setLevelFilter("ALL")}
            className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              levelFilter === "ALL"
                ? "vocab-target-capsule"
                : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
            }`}
          >
            Tümü
          </button>
          {ALL_CEFR_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                levelFilter === lvl
                  ? "vocab-target-capsule"
                  : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          KİTAP KARTLARI IZGARASI (Çift Temalı Sıvı Cam)
         ===================================================================== */}
      {displayedBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedBooks.map((book) => {
            const palette = getBookCoverPalette(book.coverAccent);
            const isPrivateUpload = book.id.startsWith("upload-");

            return (
              <motion.article
                key={book.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="liquid-glass-elevated rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-gold/65 transition-colors"
              >
                <div className="flex gap-4">
                  {/* Mini 3B Kitap Kapağı */}
                  <div
                    onClick={() => openBookInReader(book.id, false)}
                    className={`coverflow-book-spine relative overflow-hidden w-20 sm:w-24 h-28 sm:h-32 rounded-2xl border ${palette.border} bg-gradient-to-br ${palette.bg} p-2.5 flex flex-col justify-between shrink-0 cursor-pointer hover:scale-[1.03] transition`}
                  >
                    <BookCoverImageLayer
                      src={book.coverImageUrl}
                      alt={book.title}
                      compact
                    />
                    <span className="relative z-10 self-start px-1.5 py-0.5 rounded-md bg-[#E2C15A] text-[#072A1B] text-[9px] font-black shadow-sm">
                      {book.level}
                    </span>
                    {!book.coverImageUrl && (
                      <span className="relative z-10 text-xl text-[#FEF08A]/90 self-center">
                        {palette.motif}
                      </span>
                    )}
                    <span className="relative z-10 text-[9px] font-bold text-white/95 truncate drop-shadow">
                      {book.estimatedMinutes} dk
                    </span>
                  </div>

                  {/* Kitap Detayları */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-[#9A6B10] dark:text-gold-bright truncate">
                        {book.authorLabel}
                      </span>
                      {isPrivateUpload ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-extrabold text-[#0B4F32] dark:text-emerald-300">
                          <Lock className="w-2.5 h-2.5" />
                          Yalnızca Bana Özel
                        </span>
                      ) : book.creditsSpent === 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-extrabold text-[#0B4F32] dark:text-emerald-300">
                          0 TL Ücretsiz
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-gold/18 border border-gold/40 text-[10px] font-extrabold text-[#9A6B10] dark:text-gold-bright">
                          {book.creditsSpent} Kredi Stüdyo
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] line-clamp-2">
                      {book.subtitleTr}
                    </p>

                    {/* İlerleme Çubuğu */}
                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                        <span>
                          {book.visualMode} • {book.artStyle}
                        </span>
                        <span className="text-[#0B4F32] dark:text-gold-bright">
                          %{book.progressPercent}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#0B4F32]/10 dark:bg-black/35 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A]"
                          style={{ width: `${Math.max(5, book.progressPercent)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alt Aksiyon Şeridi */}
                <div className="flex items-center gap-2 pt-3 border-t border-[#C89B2B]/18 dark:border-gold/15">
                  <button
                    type="button"
                    onClick={() => openBookInReader(book.id, false)}
                    className="flex-1 min-h-[42px] py-2 px-4 rounded-xl bg-gradient-to-r from-[#0B4F32] via-[#0F6943] to-[#0B4F32] dark:from-[#E2C15A] dark:to-[#F5D97B] text-white dark:text-[#072A1B] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-md hover:brightness-110 transition cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Okuyucuda Aç</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBookInReader(book.id, true)}
                    className="liquid-pill min-h-[42px] py-2 px-4 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-gold-bright inline-flex items-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
                  >
                    <Headphones className="w-3.5 h-3.5 text-[#C89B2B] dark:text-gold-bright" />
                    <span>Sesli Mod</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        <div className="liquid-glass rounded-3xl p-8 text-center space-y-2">
          <p className="font-serif font-bold text-lg text-[#13221B] dark:text-white">
            Bu filtreye uygun kitap bulunamadı
          </p>
          <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
            Seviye filtresini temizleyebilir veya aşağıdan kendi kitabınızı yükleyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter("ALL");
              setSearchQuery("");
              setMyStatusFilter("all");
            }}
            className="mt-2 liquid-pill px-4 py-2 rounded-xl text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright cursor-pointer"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      )}

      {/* =====================================================================
          3. KENDİ KİTABINI / MAKALENİ YÜKLEME (Cancellations - GymForce.mp4)
             Katmanlı Buzlu Cam Çekmece + Telif Hakları Gizlilik Kilit Rozeti
         ===================================================================== */}
      <section
        ref={uploadSectionRef}
        className="liquid-glass-elevated edge-flare-glass rounded-[28px] overflow-hidden"
      >
        {/* Çekmece Başlığı */}
        <button
          type="button"
          onClick={() => setUploadDrawerOpen((v) => !v)}
          className="w-full p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#0B4F32]/[0.03] dark:hover:bg-white/[0.03] transition cursor-pointer"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-extrabold text-[#0B4F32] dark:text-emerald-300">
                <Lock className="w-3 h-3" />
                <span>Yalnızca Size Özel • 0 TL Tarayıcı Sesi</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-gold/16 border border-gold/40 text-[10px] font-extrabold text-[#9A6B10] dark:text-gold-bright">
                EPUB • PDF • Düz Metin • Web Makalesi
              </span>
            </div>
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#13221B] dark:text-white">
              Kendi Kitabını, PDF&apos;ini veya Web Makaleni Yükle
            </h2>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <span className="text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2]">
              {uploadDrawerOpen ? "Çekmeceyi Daralt" : "Yükleme Alanını Aç"}
            </span>
            <motion.span
              animate={{ rotate: uploadDrawerOpen ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="liquid-pill w-9 h-9 rounded-xl flex items-center justify-center text-[#0B4F32] dark:text-gold-bright"
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </div>
        </button>

        {/* Katmanlı Buzlu Cam Çekmece Gövdesi */}
        <AnimatePresence initial={false}>
          {uploadDrawerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-[#C89B2B]/20 dark:border-gold/18">
                {/* TELİF HAKLARI KORUMASI & GİZLİLİK KİLİT ŞERİDİ */}
                <div className="rounded-2xl bg-gradient-to-r from-[#0B4F32]/10 via-white/75 to-[#FEF3C7]/45 dark:from-emerald-950/85 dark:via-[#0B3A26]/85 dark:to-amber-950/40 border border-gold/45 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="crystal-badge w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0B4F32] to-[#0E744B] border border-gold/60 text-[#FEF08A] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Telif Hakları Koruması: Yalnızca Kişisel Kütüphanede Kalır</span>
                      </p>
                      <p className="text-[11px] sm:text-xs text-[#4A5550] dark:text-[#B4D0C2] leading-relaxed">
                        Dışarıdan yüklediğiniz EPUB, PDF, metin ve web makaleleri{" "}
                        <strong className="text-[#13221B] dark:text-white">
                          yalnızca size özeldir
                        </strong>{" "}
                        ve telif hakları gereği Topluluk Kütüphanesinde yayınlanamaz.
                      </p>
                    </div>
                  </div>

                  {/* Bilinçli Kilitli Paylaşım Anahtarı */}
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/70 dark:bg-black/30 border border-[#C89B2B]/25 shrink-0 self-start md:self-center">
                    <div className="text-right">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                        Toplulukta Paylaş
                      </p>
                      <p className="text-[10px] font-bold text-rose-700 dark:text-rose-300">
                        Kilitli / Kapalı
                      </p>
                    </div>
                    <GlassLiquidSwitch
                      checked={false}
                      variant="locked"
                      disabled
                      ariaLabel="Telif hakları gereği dış yüklemeler toplulukta paylaşılamaz"
                    />
                  </div>
                </div>

                {/* Kaynak Türü Kayar Cam Sekmesi */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="p-1 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/28 inline-flex flex-wrap gap-1">
                    {(
                      [
                        { id: "Metin Yapıştır", icon: FileText },
                        { id: "EPUB / PDF Dosya", icon: FileUp },
                        { id: "Web Makalesi", icon: Link2 },
                      ] as const
                    ).map((st) => {
                      const Icon = st.icon;
                      const active = uploadSourceType === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setUploadSourceType(st.id)}
                          className={`relative z-10 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            active
                              ? "text-white dark:text-[#072A1B]"
                              : "text-[#4A5550] dark:text-[#B4D0C2]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="libraryUploadSourcePill"
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#0F6943] dark:from-[#E2C15A] dark:to-[#F5D97B] border border-gold/60 shadow-sm"
                            />
                          )}
                          <Icon className="w-3.5 h-3.5" />
                          <span>{st.id}</span>
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[11px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                    Tarayıcı yerleşik sesiyle ücretsiz okunur & her kelimeye tıklanabilir
                  </span>
                </div>

                {/* EPUB / PDF Dosya Seçme Alanı */}
                {uploadSourceType === "EPUB / PDF Dosya" && (
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/55 p-6 bg-white/55 dark:bg-[#062719]/65 hover:border-[#0B4F32] dark:hover:border-gold-bright transition cursor-pointer text-center gap-2">
                    <span className="w-12 h-12 rounded-2xl liquid-pill flex items-center justify-center text-[#9A6B10] dark:text-gold-bright">
                      <FileUp className="w-6 h-6" />
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#13221B] dark:text-white">
                      {selectedFileName
                        ? `Seçili Dosya: ${selectedFileName}`
                        : ".EPUB, .PDF veya .TXT dosyanızı seçin ya da buraya bırakın"}
                    </span>
                    <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                      Dosya yalnızca cihazınızda/hesabınızda özel işlenir (0 TL)
                    </span>
                    <input
                      type="file"
                      accept=".epub,.pdf,.txt"
                      onChange={handleFileInput}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Web Makalesi URL Girişi (0 TL Demo) */}
                {uploadSourceType === "Web Makalesi" && (
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Link2 className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={uploadWebUrl}
                        onChange={(e) => setUploadWebUrl(e.target.value)}
                        placeholder="https://... İngilizce makale adresi"
                        className="liquid-input w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleDemoWebArticleExtract}
                      className="liquid-pill min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright hover:scale-[1.01] transition cursor-pointer shrink-0"
                    >
                      Örnek Makale Getir
                    </button>
                  </div>
                )}

                {/* Başlık & Metin Alanları */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="md:col-span-1 space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                      Eser Başlığı
                    </label>
                    <input
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                      İngilizce Metin / Makale İçeriği
                    </label>
                    <textarea
                      rows={3}
                      value={uploadBody}
                      onChange={(e) => setUploadBody(e.target.value)}
                      className="liquid-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white leading-relaxed"
                    />
                  </div>
                </div>

                {/* Yükleme Onay Aksiyonu */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#C89B2B]/18 dark:border-gold/15">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                    <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
                    <span>Özel Kütüphaneme eklenecek • Toplulukla paylaşılmaz</span>
                  </span>

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={async () => {
                      if (isUploading) return;
                      setIsUploading(true);
                      try {
                        await addCustomUploadedBook(
                          uploadTitle,
                          uploadBody,
                          uploadSourceType
                        );
                      } finally {
                        setIsUploading(false);
                      }
                    }}
                    className="glow-cta-capsule cursor-pointer self-end sm:self-auto disabled:opacity-60"
                  >
                    <span className="glow-cta-inner min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#FEF08A]" />
                      ) : (
                        <FileUp className="w-4 h-4 text-[#FEF08A]" />
                      )}
                      <span>
                        {isUploading
                          ? "Kaydediliyor..."
                          : "Kütüphaneme Ekle ve Tarayıcı Sesiyle Oku (0 TL)"}
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}

// ============================================================================
// EKRAN 13: PROFİL, SHOPIER KREDİ, TEMA & YÖNETİCİ (ADMİN) PANELİ
// Referanslar: Solo leveling System App, Neon blue doctor png.png,
//              Flowline Calendar, Traveling Light.mp4, 1797404616503.jpg,
//              Разработка приложений.mp4, Cancellations - GymForce.mp4
// ============================================================================
interface AdminCreditMovement {
  id: string;
  userId: string;
  email: string;
  displayName: string;
  delta: number;
  reason: string;
  createdAt: string;
  shopierOrderId: string | null;
  packageCode: string | null;
  priceTry: number | null;
}

function getCreditReasonLabelTr(reason: string): string {
  switch (reason) {
    case "admin_grant":
      return "Admin Hediyesi";
    case "shopier_purchase":
      return "Shopier Satın Alım";
    case "book_generation":
      return "Kitap Üretimi";
    case "lexa_ai_pack":
      return "Lexa AI Paketi";
    case "refund":
      return "Kredi İadesi";
    case "admin_adjustment":
      return "Admin Düzeltmesi";
    default:
      return reason;
  }
}

function formatMovementDateTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// Son 14 Günlük Çalışma Geçmişi (Flowline Calendar esintisi)
const RECENT_STUDY_HISTORY = [
  { day: "12 Ara", short: "12", minutes: 18, pages: 4, words: 7, read: true, listen: true, vocab: false },
  { day: "13 Ara", short: "13", minutes: 32, pages: 8, words: 14, read: true, listen: true, vocab: true },
  { day: "14 Ara", short: "14", minutes: 24, pages: 6, words: 9, read: true, listen: true, vocab: true },
  { day: "15 Ara", short: "15", minutes: 15, pages: 3, words: 5, read: true, listen: false, vocab: true },
  { day: "16 Ara", short: "16", minutes: 40, pages: 11, words: 16, read: true, listen: true, vocab: true },
  { day: "17 Ara", short: "17", minutes: 28, pages: 7, words: 11, read: true, listen: true, vocab: true },
  { day: "18 Ara", short: "18", minutes: 20, pages: 5, words: 8, read: true, listen: true, vocab: false },
  { day: "19 Ara", short: "19", minutes: 35, pages: 9, words: 13, read: true, listen: true, vocab: true },
  { day: "20 Ara", short: "20", minutes: 16, pages: 4, words: 6, read: false, listen: true, vocab: true },
  { day: "21 Ara", short: "21", minutes: 44, pages: 12, words: 19, read: true, listen: true, vocab: true },
  { day: "22 Ara", short: "22", minutes: 26, pages: 6, words: 10, read: true, listen: true, vocab: true },
  { day: "23 Ara", short: "23", minutes: 31, pages: 8, words: 12, read: true, listen: true, vocab: true },
  { day: "24 Ara", short: "24", minutes: 29, pages: 7, words: 11, read: true, listen: true, vocab: true },
  { day: "Bugün", short: "25", minutes: 22, pages: 6, words: 9, read: true, listen: true, vocab: true },
];

const READER_FONT_OPTIONS: {
  font: ReaderFontChoice;
  tag: string;
  desc: string;
}[] = [
  { font: "Literata", tag: "Varsayılan", desc: "Dijital kitaplar için tasarlanmış sıcak serif" },
  { font: "Lora", tag: "Edebi", desc: "Kaligrafik ve akıcı roman estetiği" },
  { font: "Merriweather", tag: "Klasik", desc: "Yüksek okunabilirlikli güçlü akademik serif" },
  { font: "Plus Jakarta Sans", tag: "Modern", desc: "Yalın, çağdaş ve temiz geometrik sans" },
];

// 6 Dil Kası Altıgen Radar Yardımcı Geometri Hesabı
function getHexPoint(
  cx: number,
  cy: number,
  radius: number,
  axisIndex: number,
  ratio: number
) {
  const angle = -Math.PI / 2 + (axisIndex * Math.PI) / 3;
  return {
    x: cx + Math.cos(angle) * radius * ratio,
    y: cy + Math.sin(angle) * radius * ratio,
  };
}

export function Screen13ProfileAndAdmin() {
  const {
    userName,
    setUserName,
    userLevel,
    setUserLevel,
    isGuest,
    isAdmin,
    authEmail,
    signOut,
    credits,
    demoCredits,
    addDemoCredits,
    syncCreditBalance,
    showToast,
    darkMode,
    setDarkMode,
    accentTheme,
    setAccentTheme,
    readerFont,
    setReaderFont,
    reminderTime,
    setReminderTime,
    knownWordsCount,
    learningWordsCount,
    levelListeningHours,
    dailyReadMinutes,
    dailyGoalMinutes,
    setDailyGoalMinutes,
    studyHistory14Days,
    books,
    grammarTopics,
    grammarRules,
    updateGrammarVideoUrl,
    grammarVideosEnabled,
    setGlobalGrammarVideosVisibility,
    addAdminShowcaseBook,
    setActiveScreen,
  } = useLingo();

  const [subTab, setSubTab] = useState<"profile" | "admin">("profile");

  useEffect(() => {
    if (!isAdmin && subTab !== "profile") {
      setSubTab("profile");
    }
  }, [isAdmin, subTab]);

  const effectiveSubTab = isAdmin ? subTab : "profile";
  const historyList = studyHistory14Days.length > 0 ? studyHistory14Days : RECENT_STUDY_HISTORY;
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState<number>(
    historyList.length - 1
  );
  const [selectedMuscleIdx, setSelectedMuscleIdx] = useState<number>(0);

  // Shopier Gerçek Ödeme Bildirimi + 0 TL Demo Yıldızlı Onay Dalgası Durumu
  const [pkgPurchaseState, setPkgPurchaseState] = useState<
    Record<string, "idle" | "processing" | "success">
  >({});
  const [creditPulseKey, setCreditPulseKey] = useState<number>(0);
  const [floatingCreditToast, setFloatingCreditToast] = useState<{
    pkgTitle: string;
    amount: number;
  } | null>(null);
  const [shopierCheckoutNotice, setShopierCheckoutNotice] = useState<{
    tone: "info" | "success";
    title: string;
    message: string;
  } | null>(null);

  // Admin: Öğrenciye Kredi Yükle (Shopier / Hediye) + Son 10 Hareket
  const [adminCreditEmail, setAdminCreditEmail] = useState<string>("");
  const [adminCreditPreset, setAdminCreditPreset] = useState<
    ShopierPackageCode | "custom"
  >("pack_30");
  const [adminCustomCredits, setAdminCustomCredits] = useState<number>(20);
  const [adminShopierOrderNo, setAdminShopierOrderNo] = useState<string>("");
  const [adminCreditSubmitting, setAdminCreditSubmitting] =
    useState<boolean>(false);
  const [adminMovements, setAdminMovements] = useState<AdminCreditMovement[]>([]);
  const [adminMovementsLoading, setAdminMovementsLoading] =
    useState<boolean>(false);

  const loadAdminCreditMovements = async () => {
    if (!isAdmin) return;
    setAdminMovementsLoading(true);
    try {
      const res = await fetch("/api/admin/credits", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        adminBalance?: number;
        movements?: AdminCreditMovement[];
      };
      if (data.ok && Array.isArray(data.movements)) {
        setAdminMovements(data.movements);
      }
      if (typeof data.adminBalance === "number") {
        syncCreditBalance(data.adminBalance);
      }
    } catch {
      // Ağ hatası sessizce geçilir
    } finally {
      setAdminMovementsLoading(false);
    }
  };

  useEffect(() => {
    if (subTab === "admin" && isAdmin) {
      void loadAdminCreditMovements();
      if (!adminCreditEmail && authEmail) {
        setAdminCreditEmail(authEmail);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, isAdmin, authEmail]);

  const handleAdminGrantCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || adminCreditSubmitting) return;

    const cleanEmail = adminCreditEmail.trim();
    if (!cleanEmail) {
      setAdminSavedNotice({
        message: "Lütfen kredi yüklenecek öğrencinin e-posta adresini girin.",
        tone: "error",
      });
      return;
    }

    const selectedPkg =
      adminCreditPreset === "custom"
        ? null
        : SHOPIER_PACKAGES.find((p) => p.code === adminCreditPreset) || null;
    const creditsAmount = selectedPkg
      ? selectedPkg.credits
      : Math.max(1, Math.round(Number(adminCustomCredits) || 0));

    setAdminCreditSubmitting(true);
    setAdminSavedNotice(null);

    try {
      const res = await fetch("/api/admin/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          packageCode: selectedPkg?.code,
          creditsAmount,
          shopierOrderId: adminShopierOrderNo.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        creditsAdded?: number;
        newBalance?: number;
        isSelf?: boolean;
        shopierOrderId?: string;
        targetUser?: { email: string; displayName: string };
      };

      if (!res.ok || !data.ok) {
        const errMsg = data.error || "Kredi yükleme işlemi tamamlanamadı.";
        setAdminSavedNotice({ message: errMsg, tone: "error" });
        showToast(errMsg, "warning");
        return;
      }

      if (data.isSelf && typeof data.newBalance === "number") {
        syncCreditBalance(data.newBalance);
      }

      const okMsg = `${data.targetUser?.email || cleanEmail} hesabına +${data.creditsAdded} kredi yüklendi! Güncel bakiye: ${data.newBalance} Kredi.`;
      setAdminSavedNotice({ message: okMsg, tone: "success" });
      showToast(okMsg, "success");
      setAdminShopierOrderNo("");
      await loadAdminCreditMovements();
    } catch {
      setAdminSavedNotice({
        message: "Sunucuya bağlanılamadı. Lütfen tekrar deneyin.",
        tone: "error",
      });
    } finally {
      setAdminCreditSubmitting(false);
    }
  };

  // Basit Yönetici (Admin) Paneli Form State'leri
  const [adminBookTitle, setAdminBookTitle] = useState("The Secret of Bosphorus Lighthouse");
  const [adminBookLevel, setAdminBookLevel] = useState<CefrSubLevel>("A2+");
  const [adminBookSentence, setAdminBookSentence] = useState(
    "A warm evening breeze carried the sound of waves across the quiet lighthouse."
  );
  const [adminGrammarCode, setAdminGrammarCode] = useState("LG-15");
  const [adminYoutubeInput, setAdminYoutubeInput] = useState(
    () =>
      grammarTopics.find((g) => g.code === "LG-15")?.youtubeUrl ||
      "https://www.youtube.com/embed/M7lc1UVf-VE"
  );
  const [adminBusy, setAdminBusy] = useState<boolean>(false);
  const [adminSavedNotice, setAdminSavedNotice] = useState<{
    message: string;
    tone?: "success" | "error";
    targetScreen?: 11 | 12;
  } | null>(null);

  // Admin'de gramer konusu değiştirildiğinde mevcut YouTube linkini forma yansıt
  useEffect(() => {
    const found = grammarTopics.find((g) => g.code === adminGrammarCode);
    if (found) {
      setAdminYoutubeInput(found.youtubeUrl);
    }
  }, [adminGrammarCode, grammarTopics]);

  // 6 Dil Kası Dinamik Skorları (Context verilerine bağlı gerçekçi hesaplama)
  const languageMuscles = useMemo(() => {
    const knownGrammarCount = Object.values(grammarRules).filter((r) => r.known).length;
    const grammarScore = Math.min(98, Math.max(25, Math.round((knownGrammarCount / 50) * 100)));
    const vocabScore = Math.min(98, Math.max(30, Math.round((knownWordsCount / 3000) * 100)));
    const phrasalScore = Math.min(96, Math.max(32, 48 + Math.min(44, Math.round(learningWordsCount * 0.25))));
    const affixScore = 66;
    const readingScore = Math.min(
      98,
      Math.max(
        40,
        Math.round((dailyReadMinutes / Math.max(1, dailyGoalMinutes)) * 70 + books.length * 4)
      )
    );
    const listeningScore = Math.min(
      98,
      Math.max(28, Math.round((levelListeningHours / 300) * 100) + 18)
    );

    return [
      {
        label: "Kelime",
        short: "Kelime",
        score: vocabScore,
        detail: `${knownWordsCount.toLocaleString("tr-TR")} bilinen Oxford 3000–5000 kelimesi`,
        tip: "B2 kelime bandına geçmek için günde 8 yeni öbek kaydet.",
      },
      {
        label: "Phrasal Verb",
        short: "Phrasal",
        score: phrasalScore,
        detail: "38 gruptan 226 günlük deyimsel fiil takibi",
        tip: "Hikâyelerde doğal bağlamda görmek ezber süresini yarıya indirir.",
      },
      {
        label: "Ek / Kök",
        short: "Ek/Kök",
        score: affixScore,
        detail: "Önek, kök ve sonek çözümleme sezisi",
        tip: "Breeze kartındaki morfoloji kutuları yeni kelimeleri 3x hızlı çözdürür.",
      },
      {
        label: "Gramer",
        short: "Gramer",
        score: grammarScore,
        detail: `${knownGrammarCount}/50 Lingozera müfredat konusu tamamlandı`,
        tip: "Hariç tuttuğun yapılar yeni hikâyelerinde asla karşına çıkmaz.",
      },
      {
        label: "Okuma",
        short: "Okuma",
        score: readingScore,
        detail: `Bugün ${dailyReadMinutes}/${dailyGoalMinutes} dk • ${books.length} eser kütüphanede`,
        tip: "Anlaşılır Girdi akışında odak modunu açarak hızını artır.",
      },
      {
        label: "Dinleme",
        short: "Dinleme",
        score: listeningScore,
        detail: `${levelListeningHours.toFixed(1)} / 300 saat seviye dinleme hedefi`,
        tip: "Sadece Sesli Kitap modu yürürken dinleme kasını büyütür.",
      },
    ];
  }, [
    grammarRules,
    knownWordsCount,
    learningWordsCount,
    dailyReadMinutes,
    dailyGoalMinutes,
    books.length,
    levelListeningHours,
  ]);

  const activeMuscle = languageMuscles[selectedMuscleIdx] || languageMuscles[0];
  const selectedDay = historyList[selectedHistoryIdx] || historyList[historyList.length - 1];

  const totalRecentMinutes = useMemo(
    () => historyList.reduce((acc, d) => acc + d.minutes, 0),
    [historyList]
  );

  // Bir sonraki ara seviye etiketi
  const nextRankLabel = useMemo(() => {
    const idx = ALL_CEFR_LEVELS.indexOf(userLevel);
    if (idx >= 0 && idx < ALL_CEFR_LEVELS.length - 1) {
      return ALL_CEFR_LEVELS[idx + 1];
    }
    return "C2 Usta";
  }, [userLevel]);

  // Gerçek Shopier Ödeme Sayfası Akışı
  const handleRealShopierCheckout = (pkg: ShopierPackage) => {
    if (isValidShopierCheckoutUrl(pkg.shopierUrl)) {
      window.open(pkg.shopierUrl, "_blank", "noopener,noreferrer");
      const emailHint = authEmail
        ? ` (${authEmail})`
        : "";
      const reminder = `Shopier ödemesinde Lingozera'ya kayıtlı e-posta adresinizi${emailHint} kullanın. Ödeme onaylandığında kredileriniz hesabınıza otomatik tanımlanır.`;
      setShopierCheckoutNotice({
        tone: "success",
        title: `${pkg.title} (${pkg.priceTl}) — Shopier Güvenli Ödeme Açıldı`,
        message: reminder,
      });
      showToast(
        `Shopier ödemesinde Lingozera'ya kayıtlı e-posta adresinizi${emailHint} kullanın.`,
        "info"
      );
      return;
    }

    const soonMsg =
      "Shopier ödeme linki yakında aktif edilecek. Hazır olduğunda bu butondan güvenli TL ödemesine geçebilirsiniz.";
    setShopierCheckoutNotice({
      tone: "info",
      title: `${pkg.title} — Shopier Linki Hazırlanıyor`,
      message: soonMsg,
    });
    showToast("Shopier ödeme linki yakında aktif edilecek.", "info");
  };

  // Shopier 0 TL Demo Yıldızlı Zümrüt Onay Dalgası Akışı (Canlı credit_balance'a asla dokunmaz)
  const handleDemoShopierPreview = (pkg: ShopierPackage) => {
    if (pkgPurchaseState[pkg.code] === "processing") return;
    setPkgPurchaseState((prev) => ({ ...prev, [pkg.code]: "processing" }));

    window.setTimeout(() => {
      addDemoCredits(pkg.credits);
      setCreditPulseKey((k) => k + 1);
      setPkgPurchaseState((prev) => ({ ...prev, [pkg.code]: "success" }));
      setFloatingCreditToast({ pkgTitle: pkg.title, amount: pkg.credits });

      window.setTimeout(() => {
        setPkgPurchaseState((prev) => ({ ...prev, [pkg.code]: "idle" }));
      }, 3100);

      window.setTimeout(() => {
        setFloatingCreditToast((current) =>
          current?.pkgTitle === pkg.title ? null : current
        );
      }, 4200);
    }, 780);
  };

  // Radar SVG Koordinatları
  const radarCx = 150;
  const radarCy = 135;
  const radarR = 92;
  const radarPolygonPoints = languageMuscles
    .map((m, i) => {
      const pt = getHexPoint(radarCx, radarCy, radarR, i, m.score / 100);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      {/* =====================================================================
          ÜST ELMASLI ÇİFT IŞIK ÇİZGİSİ PRESTİJ BAŞLIĞI + KAYAR CAM SEKMELER
          Referanslar: Solo leveling System App & Интерактивный график
         ===================================================================== */}
      <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-5 sm:p-6 space-y-4">
        {/* Elmaslı Çift Işık Çizgisi Prestij Şeridi (◆) */}
        <div className="flex items-center gap-3">
          <span className="prestige-light-line-left flex-1 rounded-full" />
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full liquid-pill border-gold/55 text-[11px] font-black uppercase tracking-[0.2em] text-[#9A6B10] dark:text-[#FEF08A]">
            <span className="text-emerald-600 dark:text-emerald-300">◆</span>
            <span>LİNGOZERA AKADEMİ • KİŞİSEL KOMUTA MERKEZİ</span>
            <span className="text-emerald-600 dark:text-emerald-300">◆</span>
          </span>
          <span className="prestige-light-line-right flex-1 rounded-full" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
              {isAdmin
                ? "Profil, Shopier Kredi, Tema & Yönetici Paneli"
                : "Profil, Shopier Kredi & Tema"}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              {isAdmin
                ? "6 dil kasınızı takip edin, süresiz TL kredi yükleyin, temayı kişiselleştirin veya vitrini yönetin."
                : "6 dil kasınızı takip edin, süresiz TL kredi yükleyin ve okuma temanızı kişiselleştirin."}
            </p>
          </div>

          {/* Kayar Cam Sekme Barı (Yalnızca doğrulanmış Admin hesabında DOM'da render edilir) */}
          {isAdmin && (
            <div className="p-1.5 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 inline-flex items-center gap-1 self-start md:self-auto">
              {[
                { id: "profile", label: "Profil, Kredi & Tema", icon: Award },
                { id: "admin", label: "Yönetici (Admin)", icon: Shield },
              ].map((item) => {
                const Icon = item.icon;
                const active = effectiveSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSubTab(item.id as "profile" | "admin")}
                    className={`relative z-10 min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      active
                        ? "text-white dark:text-[#072A1B]"
                        : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="profileAdminSlidingPill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] via-[#0F6943] to-[#0B4F32] dark:from-[#E2C15A] dark:via-[#F5D97B] dark:to-[#E2C15A] border border-gold/60 shadow-[0_8px_20px_-6px_rgba(11,79,50,0.5)]"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {effectiveSubTab === "profile" ? (
        <>
          {/* =================================================================
              BÖLÜM 1: DİYAGONAL CAM AVATAR ROZETİ + 6 DİL KASI YETKİNLİK RADARI
              Referanslar: Solo leveling System App, Neon blue doctor png.png,
                           Flowline Calendar
             ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* SOL (6 SÜTUN): DİYAGONAL CAM AVATAR ROZETİ + ÇALIŞMA GEÇMİŞİ & HATIRLATICI */}
            <section className="lg:col-span-6 liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
              {/* Profil Kimlik & Diyagonal Cam Seviye Rozeti */}
              <div className="flex items-center gap-4">
                {/* Diyagonal Cam Yansımalı 3B Squircle Avatar (Neon blue doctor png.png) */}
                <div className="avatar-crystal-squircle w-20 h-20 sm:w-22 sm:h-22 flex flex-col items-center justify-center shrink-0">
                  <span className="relative z-10 text-[10px] font-black uppercase tracking-widest text-emerald-200">
                    SEVİYE
                  </span>
                  <span className="relative z-10 font-serif font-extrabold text-2xl sm:text-3xl text-[#FEF08A] leading-none mt-0.5 drop-shadow">
                    {userLevel}
                  </span>
                  <span className="relative z-10 text-[9px] font-bold text-white/80 mt-0.5">
                    ◆ AKADEMİ
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                        {isGuest
                          ? "Misafir Önizleme Profili"
                          : isAdmin
                          ? "Aktif Öğrenci & Yönetici Profili"
                          : "Aktif Öğrenci Profili"}
                      </p>
                      <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#13221B] dark:text-white">
                        {userName}
                      </h2>
                      <p className="text-[11px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                        {isGuest
                          ? "Ayarlarını kalıcı kaydetmek için giriş yap"
                          : authEmail}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] dark:from-gold/30 dark:to-gold/15 border border-gold/65 text-[#784F07] dark:text-[#FEF08A] text-xs font-black inline-flex items-center gap-1.5 shadow-sm">
                        <Coins className="w-3.5 h-3.5" />
                        <span>{credits} Kredi</span>
                      </span>

                      {isGuest ? (
                        <button
                          type="button"
                          onClick={() => setActiveScreen(1)}
                          className="px-3 py-1.5 rounded-2xl bg-[#0B4F32] text-[#FEF08A] dark:bg-gold-bright dark:text-[#072A1B] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Giriş Yap</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void signOut()}
                          className="px-3 py-1.5 rounded-2xl liquid-pill border-rose-400/45 text-rose-700 dark:text-rose-300 text-xs font-extrabold inline-flex items-center gap-1.5 hover:border-rose-500 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Çıkış Yap</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Kalıcı Profil Ayarları (Supabase profiles tablosuna anında kaydedilir) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2] flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span>Adın</span>
                      </label>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="liquid-input w-full px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#13221B] dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                        CEFR Seviyesi
                      </label>
                      <select
                        value={userLevel}
                        onChange={(e) => setUserLevel(e.target.value as CefrSubLevel)}
                        className="liquid-input w-full px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white"
                      >
                        {ALL_CEFR_LEVELS.map((l) => (
                          <option key={l} value={l} className="text-[#13221B]">
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                        Günlük Hedef (dk)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        step={5}
                        value={dailyGoalMinutes}
                        onChange={(e) => setDailyGoalMinutes(Number(e.target.value) || 30)}
                        className="liquid-input w-full px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white tabular-nums"
                      />
                    </div>
                  </div>

                  {/* NEXT RANK İlerleme Çubuğu (Solo leveling System App) */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-extrabold">
                      <span className="text-[#4A5550] dark:text-[#B4D0C2]">
                        SONRAKİ RÜTBE: <strong className="text-[#0B4F32] dark:text-emerald-300">{nextRankLabel}</strong>
                      </span>
                      <span className="text-[#9A6B10] dark:text-gold-bright tabular-nums">
                        %68 Tamamlandı
                      </span>
                    </div>
                    <div className="liquid-charge-track !h-3">
                      <div
                        className="liquid-charge-fill bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A]"
                        style={{ width: "68%" }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Mini Özet Metrik Cam Kutusu */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    label: "Bilinen Kelime",
                    val: knownWordsCount.toLocaleString("tr-TR"),
                    sub: "Oxford 3000–5000",
                  },
                  {
                    label: "Seviye Dinleme",
                    val: `${levelListeningHours.toFixed(1)} sa`,
                    sub: "300 Saat Hedef",
                  },
                  {
                    label: "14 Gün Toplam",
                    val: `${totalRecentMinutes} dk`,
                    sub: "Kesintisiz Seri",
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="liquid-glass rounded-2xl p-3 text-center space-y-0.5"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                      {m.label}
                    </p>
                    <p className="font-serif font-extrabold text-base sm:text-lg text-[#0B4F32] dark:text-gold-bright tabular-nums">
                      {m.val}
                    </p>
                    <p className="text-[10px] text-[#6A7570] dark:text-[#8FB09F] truncate">
                      {m.sub}
                    </p>
                  </div>
                ))}
              </div>

              {/* ÇALIŞMA GEÇMİŞİ MİNİ TAKVİMİ (Flowline Calendar) */}
              <div className="rounded-2xl bg-white/60 dark:bg-[#062719]/65 border border-[#C89B2B]/25 dark:border-gold/20 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright" />
                    <span className="text-xs font-extrabold text-[#13221B] dark:text-white">
                      Çalışma Geçmişi (Son 14 Gün)
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright">
                    <Flame className="w-3.5 h-3.5" />
                    <span>14 Gün Seri</span>
                  </span>
                </div>

                {/* 14 Günlük Işıklı Noktalı Takvim Şeridi */}
                <div className="grid grid-cols-7 gap-1.5">
                  {historyList.map((d, idx) => {
                    const active = idx === selectedHistoryIdx;
                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => setSelectedHistoryIdx(idx)}
                        onMouseEnter={() => setSelectedHistoryIdx(idx)}
                        className={`rounded-xl py-2 px-1 flex flex-col items-center gap-1 transition cursor-pointer border ${
                          active
                            ? "bg-gradient-to-b from-[#0B4F32] to-[#0D6B44] dark:from-gold-bright dark:to-[#C89B2B] text-white dark:text-[#072A1B] border-gold shadow-md scale-[1.04]"
                            : "bg-white/75 dark:bg-[#08311F]/70 border-[#C89B2B]/18 dark:border-gold/15 text-[#3D4C45] dark:text-[#CBE3D6] hover:border-gold/55"
                        }`}
                      >
                        <span className="text-[11px] font-extrabold tabular-nums">
                          {d.short}
                        </span>
                        {/* Aktivite Işık Noktaları */}
                        <span className="flex items-center gap-0.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.read
                                ? active
                                  ? "bg-[#FEF08A] dark:bg-[#072A1B]"
                                  : "bg-emerald-500"
                                : "bg-black/10 dark:bg-white/15"
                            }`}
                          />
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.listen
                                ? active
                                  ? "bg-emerald-300 dark:bg-[#0B4F32]"
                                  : "bg-[#C89B2B] dark:bg-gold-bright"
                                : "bg-black/10 dark:bg-white/15"
                            }`}
                          />
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.vocab
                                ? active
                                  ? "bg-white dark:bg-[#064E3B]"
                                  : "bg-sky-500"
                                : "bg-black/10 dark:bg-white/15"
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Seçili Gün Buzlu Cam Detay Balonu */}
                <motion.div
                  key={selectedDay.day}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="rounded-xl liquid-glass px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-extrabold text-[#0B4F32] dark:text-gold-bright">
                    {selectedDay.day} Özeti:
                  </span>
                  <div className="flex items-center gap-3 text-[11px] font-bold text-[#3D4C45] dark:text-[#CBE3D6]">
                    <span>⏱ {selectedDay.minutes} dk dinleme</span>
                    <span>📖 {selectedDay.pages} sayfa</span>
                    <span>✦ +{selectedDay.words} kelime</span>
                  </div>
                </motion.div>
              </div>

              {/* GÜNLÜK HATIRLATICI BİLDİRİMİ ÖNİZLEMESİ */}
              <div className="rounded-2xl bg-white/60 dark:bg-[#062719]/65 border border-[#C89B2B]/25 dark:border-gold/20 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright">
                    <Bell className="w-4 h-4" />
                    <span>Günlük PWA Hatırlatıcı Önizlemesi</span>
                  </span>
                  <div className="inline-flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#9A6B10] dark:text-gold-bright" />
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="liquid-input px-2.5 py-1 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white"
                    />
                  </div>
                </div>

                <div className="liquid-glass rounded-2xl p-3.5 flex items-start gap-3 border-gold/45">
                  <span className="crystal-badge w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B4F32] to-[#0E744B] text-[#FEF08A] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="text-xs space-y-0.5 flex-1">
                    <div className="flex items-center justify-between font-extrabold text-[#13221B] dark:text-white">
                      <span>Lingozera Akademi</span>
                      <span className="text-[10px] text-[#9A6B10] dark:text-gold-bright tabular-nums">
                        {reminderTime}
                      </span>
                    </div>
                    <p className="text-[#4A5550] dark:text-[#B4D0C2] leading-snug">
                      &ldquo;The Cold Descent&rdquo; hikâyesinde 2. sayfadasın. Bugünkü 15 dakikalık dinleme kasını tamamlamaya hazır mısın?
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SAĞ (6 SÜTUN): 6 DİL KASI ALTIGEN (RADAR) YETKİNLİK HARİTASI */}
            <section className="lg:col-span-6 academy-mist-stage rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
              {/* Elmaslı Alt Başlık */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#9A6B10] dark:text-gold-bright">
                    <span>◆</span>
                    <span>6 DİL KASI YETKİNLİK HARİTASI</span>
                  </div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#13221B] dark:text-white mt-0.5">
                    Bütünsel İngilizce Radarın
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full liquid-pill text-xs font-black text-[#0B4F32] dark:text-[#FEF08A]">
                  Ortalama %
                  {Math.round(
                    languageMuscles.reduce((acc, m) => acc + m.score, 0) /
                      languageMuscles.length
                  )}
                </span>
              </div>

              {/* SVG Altıgen Radar Grafiği */}
              <div className="relative z-10 flex items-center justify-center py-1">
                <svg
                  viewBox="0 0 300 270"
                  className="w-full max-w-[330px] h-auto overflow-visible"
                  role="img"
                  aria-label="6 Dil Kası Altıgen Yetkinlik Radarı"
                >
                  <defs>
                    <linearGradient id="radarAreaFill" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.46" />
                      <stop offset="55%" stopColor="#E2C15A" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#0B4F32" stopOpacity="0.42" />
                    </linearGradient>
                    <linearGradient id="radarStrokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="50%" stopColor="#FACC15" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <filter id="radarGlowFilter" x="-25%" y="-25%" width="150%" height="150%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* 4 Katmanlı Altıgen Kılavuz Ağı */}
                  {[0.25, 0.5, 0.75, 1].map((ring) => {
                    const pts = Array.from({ length: 6 }, (_, i) => {
                      const p = getHexPoint(radarCx, radarCy, radarR, i, ring);
                      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    }).join(" ");
                    return (
                      <polygon
                        key={ring}
                        points={pts}
                        fill={ring === 1 ? "rgba(16, 185, 129, 0.04)" : "none"}
                        stroke="currentColor"
                        strokeWidth={ring === 1 ? 1.4 : 1}
                        strokeDasharray={ring === 1 ? undefined : "3 4"}
                        className="text-[#0B4F32]/22 dark:text-[#E2C15A]/22"
                      />
                    );
                  })}

                  {/* 6 Merkez Eksen Çizgisi */}
                  {languageMuscles.map((m, i) => {
                    const end = getHexPoint(radarCx, radarCy, radarR, i, 1);
                    return (
                      <line
                        key={m.label}
                        x1={radarCx}
                        y1={radarCy}
                        x2={end.x}
                        y2={end.y}
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-[#0B4F32]/18 dark:text-emerald-200/18"
                      />
                    );
                  })}

                  {/* Yetkinlik Altıgen Poligonu */}
                  <motion.polygon
                    initial={{ opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: `${radarCx}px ${radarCy}px` }}
                    points={radarPolygonPoints}
                    fill="url(#radarAreaFill)"
                    stroke="url(#radarStrokeGrad)"
                    strokeWidth="2.8"
                    filter="url(#radarGlowFilter)"
                  />

                  {/* 6 Köşe Düğümü & Eksen Etiketleri */}
                  {languageMuscles.map((m, i) => {
                    const pt = getHexPoint(radarCx, radarCy, radarR, i, m.score / 100);
                    const lblPt = getHexPoint(radarCx, radarCy, radarR + 26, i, 1);
                    const isSelected = i === selectedMuscleIdx;

                    return (
                      <g
                        key={m.label}
                        onClick={() => setSelectedMuscleIdx(i)}
                        onMouseEnter={() => setSelectedMuscleIdx(i)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="11"
                            fill="rgba(250, 204, 21, 0.28)"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 6 : 4.5}
                          fill={isSelected ? "#FEF08A" : "#34D399"}
                          stroke="#0B4F32"
                          strokeWidth="2"
                        />
                        <text
                          x={lblPt.x}
                          y={lblPt.y - 3}
                          textAnchor="middle"
                          className={`text-[11px] font-extrabold fill-current ${
                            isSelected
                              ? "text-[#0B4F32] dark:text-[#FEF08A]"
                              : "text-[#3D4C45] dark:text-[#CBE3D6]"
                          }`}
                        >
                          {m.short}
                        </text>
                        <text
                          x={lblPt.x}
                          y={lblPt.y + 11}
                          textAnchor="middle"
                          className="text-[10px] font-black fill-current text-[#9A6B10] dark:text-emerald-300"
                        >
                          %{m.score}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* 6 Dil Kası Hızlı Seçim Kapsülleri + Seçili Kas Koçluk Kartı */}
              <div className="relative z-10 space-y-3">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {languageMuscles.map((m, idx) => {
                    const active = idx === selectedMuscleIdx;
                    return (
                      <button
                        key={m.label}
                        type="button"
                        onClick={() => setSelectedMuscleIdx(idx)}
                        className={`py-1.5 px-2 rounded-xl text-[10px] font-extrabold transition cursor-pointer text-center ${
                          active
                            ? "vocab-target-capsule"
                            : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        <span className="block truncate">{m.short}</span>
                        <span className="opacity-85">%{m.score}</span>
                      </button>
                    );
                  })}
                </div>

                <motion.div
                  key={activeMuscle.label}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="liquid-glass rounded-2xl p-3.5 border-l-4 border-l-emerald-500 dark:border-l-gold-bright space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0B4F32] dark:text-[#FEF08A]">
                      ◆ {activeMuscle.label} Kası • %{activeMuscle.score}
                    </span>
                    <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                      {activeMuscle.detail}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                    {activeMuscle.tip}
                  </p>
                </motion.div>
              </div>
            </section>
          </div>

          {/* =================================================================
              BÖLÜM 2: SHOPIER TL KREDİ PAKETLERİ & YILDIZLI ONAY DALGASI
              Referanslar: Traveling Light.mp4, 1797404616503.jpg,
                           Разработка приложений.mp4
             ================================================================= */}
          <section className="liquid-glass-elevated rounded-[28px] p-5 sm:p-7 space-y-5 relative overflow-hidden">
            {/* Üst Başlık + Canlı Bakiye + 3'lü Maliyet Mücevher Şeridi */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright">
                  <Coins className="w-4 h-4" />
                  <span>Sınırsız Abonelik Yoktur • Süresiz Geçerli TL Kredileri</span>
                </div>
                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
                  Shopier Kredi Paketleri
                </h2>
              </div>

              {/* Canlı Kredi Bakiyesi Mührü (Salt-Okunur DB Bakiyesi + Ayrı Demo Önizleme) */}
              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                <div className="jewel-summary-bar px-5 py-3 rounded-2xl inline-flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C89B2B] to-[#E2C15A] text-[#072A1B] flex items-center justify-center shadow-md">
                    <Coins className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                      Canlı Hesap Bakiyen
                    </p>
                    <p className="font-serif font-extrabold text-xl text-[#0B4F32] dark:text-[#FEF08A] tabular-nums">
                      {credits} Kredi
                    </p>
                  </div>
                </div>

                {isAdmin && demoCredits > 0 && (
                  <motion.div
                    key={`demo-${creditPulseKey}`}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="liquid-pill px-3.5 py-2.5 rounded-2xl border-emerald-500/40 text-left"
                  >
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Admin 0 TL Önizleme
                    </p>
                    <p className="text-xs font-black text-[#13221B] dark:text-white tabular-nums">
                      +{demoCredits} Demo Kredi (Gerçek bakiyeyi etkilemez)
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Maliyet Şeffaflığı 3'lü Mücevher Cam Rozeti */}
            <div className="jewel-summary-bar rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
              {[
                { label: "Metin + Stüdyo Ses", cost: "1 Kredi", tone: "text-emerald-700 dark:text-emerald-300" },
                { label: "Az Görselli Kitap + Ses", cost: "2 Kredi", tone: "text-[#9A6B10] dark:text-[#FEF08A]" },
                { label: "Bol Görselli Stüdyo + Ses", cost: "4 Kredi", tone: "text-[#0B4F32] dark:text-emerald-200" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-white/65 dark:bg-[#072B1C]/65 border border-[#C89B2B]/22 px-3 py-2 flex items-center justify-between sm:justify-center sm:gap-2"
                >
                  <span className="text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                    {item.label}:
                  </span>
                  <span className={`text-xs font-black ${item.tone}`}>
                    {item.cost}
                  </span>
                </div>
              ))}
            </div>

            {/* 3 Havada Asılı 3B Kristal Cam Kredi Paket Kartı */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
              {SHOPIER_PACKAGES.map((pkg) => {
                const status = pkgPurchaseState[pkg.code] || "idle";
                const isProcessing = status === "processing";
                const isSuccess = status === "success";
                const hasLiveLink = isValidShopierCheckoutUrl(pkg.shopierUrl);

                const cardInnerContent = (
                  <div
                    className={`relative overflow-hidden h-full rounded-[22px] p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${
                      pkg.popular
                        ? "traveling-light-surface"
                        : "shopier-crystal-card"
                    } ${
                      isSuccess
                        ? "!border-emerald-400 ring-2 ring-emerald-400/75 shadow-[0_0_40px_-4px_rgba(16,185,129,0.55)]"
                        : ""
                    }`}
                  >
                    {/* Kristal Köşe Işık Yansıması (1797404616503.jpg) */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -left-12 w-36 h-36 rounded-full bg-amber-300/22 dark:bg-amber-300/18 blur-2xl"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-12 -right-12 w-36 h-36 rounded-full bg-emerald-400/20 dark:bg-emerald-400/22 blur-2xl"
                    />

                    {/* YILDIZLI ZÜMRÜT IŞIK DALGASI SÜPÜRMESİ (Разработка приложений.mp4) */}
                    {isSuccess && (
                      <>
                        <div aria-hidden="true" className="emerald-star-sweep z-20" />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                        >
                          {[14, 28, 42, 56, 70, 82, 90].map((leftPct, i) => (
                            <span
                              key={i}
                              className="credit-star-particle absolute bottom-6 text-sm sm:text-base text-[#FEF08A] drop-shadow-[0_0_10px_rgba(16,185,129,0.95)]"
                              style={{
                                left: `${leftPct}%`,
                                animationDelay: `${i * 0.08}s`,
                              }}
                            >
                              ✦
                            </span>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Üst Başlık & Popüler / Onay Rozeti */}
                    <div className="relative z-10 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                          {pkg.title}
                        </span>
                        {isSuccess ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black inline-flex items-center gap-1 shadow-md">
                            <Check className="w-3 h-3" />
                            ÖNİZLEME +{pkg.credits}
                          </span>
                        ) : pkg.popular ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#10B981] dark:from-[#E2C15A] dark:to-[#FEF08A] text-[#FEF08A] dark:text-[#072A1B] text-[10px] font-black shadow-sm">
                            ✦ EN ÇOK TERCİH EDİLEN
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="font-serif font-extrabold text-3xl sm:text-4xl text-[#13221B] dark:text-white">
                          {pkg.credits} Kredi
                        </span>
                        <span className="text-base font-extrabold text-[#0B4F32] dark:text-[#FEF08A]">
                          {pkg.priceTl}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                          {pkg.subtitle}
                        </span>
                      </div>

                      <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#0B4F32]/10 dark:bg-emerald-400/15 text-[11px] font-extrabold text-[#0B4F32] dark:text-emerald-300">
                        {pkg.perCredit}
                      </span>

                      <ul className="space-y-2 pt-2 border-t border-[#C89B2B]/20 dark:border-gold/18">
                        {pkg.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-[#3D4C45] dark:text-[#CBE3D6]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Ana Aksiyon: Gerçek Shopier Ödeme + Küçük 0 TL Önizleme */}
                    <div className="relative z-10 space-y-2">
                      <button
                        type="button"
                        onClick={() => handleRealShopierCheckout(pkg)}
                        className={`w-full min-h-[46px] py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          pkg.popular
                            ? "bg-gradient-to-r from-[#0B4F32] via-[#108757] to-[#0B4F32] dark:from-[#E2C15A] dark:via-[#FEF08A] dark:to-[#E2C15A] text-white dark:text-[#072A1B] border border-gold/65 shadow-[0_12px_26px_-8px_rgba(11,79,50,0.55)] hover:brightness-110"
                            : "liquid-pill text-[#0B4F32] dark:text-gold-bright hover:border-gold hover:scale-[1.01]"
                        }`}
                      >
                        {hasLiveLink ? (
                          <ExternalLink className="w-4 h-4" />
                        ) : (
                          <Coins className="w-4 h-4" />
                        )}
                        <span>Shopier ile Satın Al ({pkg.priceTl})</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleDemoShopierPreview(pkg)}
                          className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#0B4F32] dark:hover:text-[#FEF08A] hover:bg-black/5 dark:hover:bg-white/5 inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>Önizleme oynatılıyor...</span>
                            </>
                          ) : isSuccess ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              <span>Önizleme Tamamlandı (0 TL Demo)</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3 h-3 text-[#C89B2B] dark:text-gold-bright" />
                              <span>Admin Önizleme Animasyonu (0 TL • Bakiyeyi Değiştirmez)</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );

                // "En Çok Tercih Edilen" kartın kenarında kesintisiz zümrüt-altın lazer ışığı (Traveling Light)
                return pkg.popular ? (
                  <div key={pkg.code} className="traveling-light-frame">
                    {cardInnerContent}
                  </div>
                ) : (
                  <div key={pkg.code} className="h-full">
                    {cardInnerContent}
                  </div>
                );
              })}
            </div>

            {/* Gerçek Shopier Bilgilendirme / E-posta Hatırlatma Kartı */}
            <AnimatePresence>
              {shopierCheckoutNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  className={`rounded-2xl border px-4 py-3.5 text-xs flex items-start justify-between gap-3 shadow-lg ${
                    shopierCheckoutNotice.tone === "success"
                      ? "bg-gradient-to-r from-[#0B4F32]/14 via-emerald-500/12 to-amber-400/12 dark:from-emerald-950/85 dark:via-[#0B3A26]/85 dark:to-amber-950/45 border-emerald-500/45 text-[#13221B] dark:text-white"
                      : "bg-amber-500/12 dark:bg-amber-500/16 border-amber-400/50 text-[#13221B] dark:text-[#FEF08A]"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-extrabold">{shopierCheckoutNotice.title}</p>
                      <p className="text-[11px] opacity-90 leading-relaxed">
                        {shopierCheckoutNotice.message}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShopierCheckoutNotice(null)}
                    aria-label="Bildirimi kapat"
                    className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Yüzer Kredi Onay Durum Kapsülü (Разработка приложений.mp4) */}
            <AnimatePresence>
              {floatingCreditToast && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="rounded-2xl bg-gradient-to-r from-[#065F46] via-[#059669] to-[#0B4F32] border border-[#6EE7B7]/65 text-white px-4 py-3 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2 shadow-[0_14px_34px_-8px_rgba(16,185,129,0.55)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FEF08A]" />
                    <span>
                      {floatingCreditToast.pkgTitle}: +{floatingCreditToast.amount} Kredi 0 TL demo önizlemesinde test edildi! (Gerçek hesap bakiyesi yalnızca onaylı Shopier ödemesiyle güncellenir.)
                    </span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#FEF08A] text-[11px]">
                    Süresiz Geçerli ✓
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* =================================================================
              BÖLÜM 3: GÖRÜNÜM, TEMA VURGU RENGİ & CANLI FONT ÖNİZLEMESİ
             ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Sol: Aydınlık (Sıcak Krem) / Koyu (Gece Zümrüdü) & Vurgu Paleti */}
            <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="crystal-badge w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B4F32] to-[#0E744B] text-[#FEF08A] flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                    Görünüm & Özel Tema Vurgusu
                  </h3>
                  <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                    Çift temalı Sıvı Cam atmosferini tek tıkla değiştirin
                  </p>
                </div>
              </div>

              {/* Aydınlık / Koyu Tema Kartları */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDarkMode(false)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-2.5 ${
                    !darkMode
                      ? "bg-[#FAF7F0] text-[#0B4F32] border-2 border-[#0B4F32] shadow-[0_12px_24px_-10px_rgba(11,79,50,0.3)]"
                      : "bg-[#FAF7F0]/85 text-[#13221B] border-gold/25 opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Sun className="w-5 h-5 text-[#C89B2B]" />
                    {!darkMode && (
                      <span className="px-2 py-0.5 rounded-full bg-[#0B4F32] text-[#FEF08A] text-[9px] font-black">
                        AKTİF
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-serif font-bold text-sm">Sıcak Krem</p>
                    <p className="text-[11px] opacity-75">İnci & Şampanya Cam</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDarkMode(true)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-2.5 ${
                    darkMode
                      ? "bg-[#072A1B] text-[#FEF08A] border-2 border-[#E2C15A] shadow-[0_12px_28px_-8px_rgba(16,185,129,0.45)]"
                      : "bg-[#072A1B]/92 text-[#FAF7F0] border-gold/30 opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Moon className="w-5 h-5 text-[#E2C15A]" />
                    {darkMode && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E2C15A] text-[#072A1B] text-[9px] font-black">
                        AKTİF
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-serif font-bold text-sm">Gece Zümrüdü</p>
                    <p className="text-[11px] opacity-80">Kristal Koyu Mod</p>
                  </div>
                </button>
              </div>

              {/* Özel Tema Vurgu Rengi Seçici */}
              <div className="space-y-2 pt-2 border-t border-[#C89B2B]/20 dark:border-gold/18">
                <p className="text-xs font-extrabold text-[#13221B] dark:text-white">
                  Atmosferik Vurgu Rengi Paleti
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: "emerald",
                        label: "Akademik Zümrüt",
                        swatch: "linear-gradient(135deg, #0B4F32, #10B981)",
                      },
                      {
                        id: "gold",
                        label: "Şampanya Altın",
                        swatch: "linear-gradient(135deg, #9A6B10, #FACC15)",
                      },
                      {
                        id: "sage",
                        label: "Boğaziçi Adaçayı",
                        swatch: "linear-gradient(135deg, #059669, #34D399)",
                      },
                    ] as { id: AccentThemeChoice; label: string; swatch: string }[]
                  ).map((c) => {
                    const active = accentTheme === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAccentTheme(c.id)}
                        className={`p-2.5 rounded-2xl border text-left transition cursor-pointer space-y-2 ${
                          active
                            ? "liquid-glass-elevated border-gold ring-2 ring-gold/45"
                            : "liquid-glass opacity-80 hover:opacity-100"
                        }`}
                      >
                        <div
                          className="h-5 w-full rounded-lg shadow-inner"
                          style={{ background: c.swatch }}
                        />
                        <p className="text-[11px] font-extrabold text-[#13221B] dark:text-white truncate">
                          {c.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Sağ: Kitap Okuma Yazı Tipi (Font) Canlı Önizlemeli Seçici */}
            <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="crystal-badge w-9 h-9 rounded-xl bg-gradient-to-br from-[#C89B2B] to-[#9A6B10] text-white flex items-center justify-center">
                    <Type className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                      Kitap Okuma Yazı Tipi (Font)
                    </h3>
                    <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                      Seçiminiz Kitap Okuyucu&apos;ya anında uygulanır
                    </p>
                  </div>
                </div>

                {/* 4 Font Seçeneği: Literata, Lora, Merriweather, Plus Jakarta Sans */}
                <div className="grid grid-cols-2 gap-2.5">
                  {READER_FONT_OPTIONS.map((opt) => {
                    const active = readerFont === opt.font;
                    return (
                      <button
                        key={opt.font}
                        type="button"
                        onClick={() => setReaderFont(opt.font)}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer space-y-1 ${
                          active
                            ? "vocab-target-capsule"
                            : "liquid-pill text-[#13221B] dark:text-white hover:border-gold/65"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            style={{ fontFamily: `"${opt.font}", serif` }}
                            className="text-sm font-bold truncate"
                          >
                            {opt.font}
                          </span>
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                              active
                                ? "bg-white/20 text-[#FEF08A]"
                                : "bg-[#0B4F32]/10 dark:bg-white/10 text-[#0B4F32] dark:text-emerald-200"
                            }`}
                          >
                            {opt.tag}
                          </span>
                        </div>
                        <p
                          className={`text-[10px] line-clamp-1 ${
                            active
                              ? "text-white/85"
                              : "text-[#4A5550] dark:text-[#B4D0C2]"
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Canlı Kitap Sayfası Font Önizlemesi */}
              <div className="rounded-2xl bg-[#FAF7F0]/90 dark:bg-[#062417]/85 border border-gold/40 p-4 space-y-2 shadow-inner">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                  <span>Canlı Okuyucu Önizlemesi</span>
                  <span>{readerFont}</span>
                </div>
                <p
                  style={{ fontFamily: `"${readerFont}", Georgia, serif` }}
                  className="text-base sm:text-lg leading-relaxed text-[#13221B] dark:text-[#FAF7F0]"
                >
                  &ldquo;
                  <span className="chunk-glass-base chunk-glass-honey">
                    The cool breeze
                  </span>{" "}
                  blowing through the window felt refreshing on her face.&rdquo;
                </p>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] italic">
                  Pencereden esen serin meltem yüzünde ferahlatıcı bir his bıraktı.
                </p>
              </div>
            </section>
          </div>
        </>
      ) : isAdmin ? (
        /* ===================================================================
           BASİT YÖNETİCİ (ADMİN) PANELİ (YALNIZCA app_metadata.role === 'admin')
           =================================================================== */
        <div className="space-y-5">
          {/* Yetki Durumu Bilgilendirme Şeridi */}
          {isAdmin ? (
            <div className="rounded-2xl bg-emerald-500/14 dark:bg-emerald-400/18 border border-emerald-500/45 p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-emerald-950 dark:text-emerald-100 font-extrabold">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0" />
                <span>
                  Doğrulanmış Yönetici Yetkisi (Admin) Aktif — Değişiklikler doğrudan canlı Supabase veritabanına yazılır.
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#0B4F32] text-[#FEF08A] text-[10px] font-black shrink-0">
                ADMIN
              </span>
            </div>
          ) : (
            <div className="rounded-2xl bg-amber-500/12 dark:bg-amber-500/18 border border-amber-400/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-800 dark:text-gold-bright flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="font-extrabold text-amber-950 dark:text-[#FEF08A]">
                    Salt-Okunur Önizleme — Yönetici (Admin) Yazma Kilidi Aktif
                  </p>
                  <p className="text-amber-950/85 dark:text-amber-100/90 leading-relaxed">
                    Vitrin kitabı yayınlama ve LG-01–LG-50 YouTube linki güncelleme işlemleri güvenlik gereği yalnızca{" "}
                    <strong>yönetici yetkili (admin)</strong> hesaplarda aktiftir. Normal öğrenci ve misafir hesaplarında bu alanlar kilitlidir.
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-center px-3 py-1 rounded-full bg-amber-900/15 dark:bg-black/30 border border-amber-500/40 text-amber-950 dark:text-gold-bright text-[10px] font-black shrink-0">
                KİLİTLİ
              </span>
            </div>
          )}

          {/* Kayıt / Güncelleme Onay Şeridi */}
          <AnimatePresence>
            {adminSavedNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`rounded-2xl border text-white p-3.5 text-xs font-extrabold flex flex-wrap items-center justify-between gap-3 shadow-lg ${
                  adminSavedNotice.tone === "error"
                    ? "bg-gradient-to-r from-[#9F1239] to-[#BE123C] border-rose-300/60"
                    : "bg-gradient-to-r from-[#065F46] via-[#059669] to-[#0B4F32] border-emerald-300/60"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FEF08A]" />
                  <span>{adminSavedNotice.message}</span>
                </span>
                {adminSavedNotice.targetScreen && (
                  <button
                    type="button"
                    onClick={() => setActiveScreen(adminSavedNotice.targetScreen!)}
                    className="px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-[#FEF08A] text-[11px] font-black inline-flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>
                      Ekran {adminSavedNotice.targetScreen}&apos;de Gör
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* 0. ÖĞRENCİYE KREDİ YÜKLE (SHOPIER / HEDİYE) + SON 10 KREDİ HAREKETİ */}
          <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="crystal-badge w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B4F32] via-[#108757] to-[#C89B2B] text-[#FEF08A] flex items-center justify-center shrink-0">
                  <Coins className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-black text-[#0B4F32] dark:text-emerald-300">
                      Atomik Veritabanı İşlemi
                    </span>
                    <span className="text-[11px] font-bold text-[#9A6B10] dark:text-gold-bright">
                      Shopier Sipariş & Hediye Kredi Merkezi
                    </span>
                  </div>
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                    Öğrenciye Kredi Yükle (Shopier / Hediye)
                  </h2>
                </div>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => void loadAdminCreditMovements()}
                  disabled={adminMovementsLoading}
                  className="liquid-pill min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      adminMovementsLoading ? "animate-spin" : ""
                    }`}
                  />
                  <span>Hareketleri Yenile</span>
                </button>
              )}
            </div>

            <form
              onSubmit={handleAdminGrantCredits}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
            >
              {/* E-posta */}
              <div className="lg:col-span-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold text-[#13221B] dark:text-white">
                    Öğrenci E-posta Adresi
                  </label>
                  {authEmail && (
                    <button
                      type="button"
                      onClick={() => setAdminCreditEmail(authEmail)}
                      className="text-[10px] font-extrabold text-[#0B4F32] dark:text-gold-bright hover:underline cursor-pointer"
                    >
                      Kendi Hesabım
                    </button>
                  )}
                </div>
                <input
                  type="email"
                  required
                  disabled={!isAdmin || adminCreditSubmitting}
                  value={adminCreditEmail}
                  onChange={(e) => setAdminCreditEmail(e.target.value)}
                  placeholder="ogrenci@eposta.com"
                  className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white disabled:opacity-60"
                />
              </div>

              {/* Paket / Kredi Seçimi */}
              <div className="lg:col-span-5 space-y-1.5">
                <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                  Paket veya Kredi Miktarı
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "pack_10", label: "10 Kredi" },
                      { id: "pack_30", label: "30 Kredi" },
                      { id: "pack_60", label: "60 Kredi" },
                      { id: "custom", label: "Özel Tutar" },
                    ] as const
                  ).map((opt) => {
                    const active = adminCreditPreset === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!isAdmin || adminCreditSubmitting}
                        onClick={() => setAdminCreditPreset(opt.id)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-60 ${
                          active
                            ? "vocab-target-capsule"
                            : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}

                  {adminCreditPreset === "custom" && (
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      disabled={!isAdmin || adminCreditSubmitting}
                      value={adminCustomCredits}
                      onChange={(e) =>
                        setAdminCustomCredits(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="liquid-input w-24 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white tabular-nums"
                    />
                  )}
                </div>
              </div>

              {/* İsteğe Bağlı Shopier Sipariş No */}
              <div className="lg:col-span-3 space-y-1.5">
                <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                  Shopier Sipariş No (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  disabled={!isAdmin || adminCreditSubmitting}
                  value={adminShopierOrderNo}
                  onChange={(e) => setAdminShopierOrderNo(e.target.value)}
                  placeholder="Boş veya 'Hediye' → Admin Hediyesi"
                  className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white disabled:opacity-60"
                />
              </div>

              {/* Yükle Butonu */}
              <div className="lg:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                  Gerçek sipariş no girilirse <strong>Shopier Satın Alım</strong>, boş bırakılır veya{" "}
                  <strong>&ldquo;Hediye&rdquo;</strong> yazılırsa <strong>Admin Hediyesi</strong> olarak kaydedilir ve bakiye anında güncellenir.
                </p>

                <button
                  type="submit"
                  disabled={!isAdmin || adminCreditSubmitting}
                  className={
                    isAdmin
                      ? "glow-cta-capsule cursor-pointer shrink-0 disabled:opacity-60"
                      : "min-h-[44px] py-2.5 px-5 rounded-2xl bg-stone-200/80 dark:bg-white/10 border border-stone-300 dark:border-white/15 text-stone-500 dark:text-[#9AB5A6] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-not-allowed shrink-0"
                  }
                >
                  {isAdmin ? (
                    <span className="glow-cta-inner min-h-[44px] py-2.5 px-6 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2">
                      {adminCreditSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#FEF08A]" />
                      ) : (
                        <Send className="w-4 h-4 text-[#FEF08A]" />
                      )}
                      <span>Tek Tıkla Kredi Yükle</span>
                    </span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Yalnızca Yönetici (Admin) Yetkisiyle Aktif</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Son 10 Kredi & Sipariş Hareketi */}
            <div className="pt-4 border-t border-[#C89B2B]/20 dark:border-gold/18 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#13221B] dark:text-white">
                  <Receipt className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright" />
                  <span>Son 10 Kredi & Sipariş Hareketi</span>
                </div>
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  {isAdmin
                    ? `${adminMovements.length} kayıt gösteriliyor`
                    : "Admin oturumunda canlı listelenir"}
                </span>
              </div>

              {!isAdmin ? (
                <div className="rounded-2xl liquid-glass p-4 text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  Son kredi ve Shopier sipariş hareketleri güvenlik gereği yalnızca yönetici oturumunda görüntülenir.
                </div>
              ) : adminMovementsLoading && adminMovements.length === 0 ? (
                <div className="rounded-2xl liquid-glass p-4 text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2] inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0B4F32] dark:text-gold-bright" />
                  <span>Kredi hareketleri yükleniyor...</span>
                </div>
              ) : adminMovements.length === 0 ? (
                <div className="rounded-2xl liquid-glass p-4 text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  Henüz kayıtlı kredi hareketi bulunmuyor.
                </div>
              ) : (
                <div className="space-y-2">
                  {adminMovements.map((mv) => {
                    const isPositive = mv.delta > 0;
                    return (
                      <div
                        key={mv.id}
                        className="rounded-2xl liquid-glass px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <span
                            className={`px-2.5 py-1 rounded-xl text-xs font-black tabular-nums shrink-0 ${
                              isPositive
                                ? "bg-emerald-500/15 border border-emerald-500/35 text-emerald-800 dark:text-emerald-300"
                                : "bg-rose-500/14 border border-rose-500/35 text-rose-800 dark:text-rose-300"
                            }`}
                          >
                            {isPositive ? `+${mv.delta}` : mv.delta} Kredi
                          </span>
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#13221B] dark:text-white truncate">
                              {mv.displayName}{" "}
                              <span className="font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                                ({mv.email})
                              </span>
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                              <span className="text-[#9A6B10] dark:text-gold-bright">
                                {getCreditReasonLabelTr(mv.reason)}
                              </span>
                              {mv.shopierOrderId && (
                                <span className="px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 font-mono text-[10px]">
                                  #{mv.shopierOrderId}
                                </span>
                              )}
                              {mv.priceTry !== null && mv.priceTry > 0 && (
                                <span>• {mv.priceTry} TL</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] tabular-nums shrink-0 self-end sm:self-center">
                          {formatMovementDateTr(mv.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 1. GENEL GRAMER YOUTUBE VİDEOLARI GÖSTER / GİZLE (EKRAN 11 SENKRON) */}
          <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="crystal-badge w-12 h-12 rounded-2xl bg-gradient-to-br from-[#C89B2B] to-[#9A6B10] text-white flex items-center justify-center shrink-0">
                <Clapperboard className="w-6 h-6" />
              </span>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-black text-[#0B4F32] dark:text-emerald-300">
                    Canlı Veritabanı • Gramer Akademisi ile Senkronize
                  </span>
                  <span className="text-[11px] font-bold text-[#9A6B10] dark:text-gold-bright">
                    Durum: {grammarVideosEnabled ? "Ziyaretçilere Açık" : "Ziyaretçilere Gizli (Ferah Mod)"}
                  </span>
                </div>
                <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                  Gramer YouTube Videolarını Genel Olarak Göster / Gizle
                </h2>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  Bu anahtar Supabase <code>grammar_topics</code> tablosunu günceller; kapatıldığında tüm ziyaretçi ve üyelerde YouTube videoları gizlenir.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center shrink-0">
              <button
                type="button"
                onClick={() => setActiveScreen(11)}
                className="liquid-pill min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Gramer Akademisi&apos;nde Gör</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <GlassLiquidSwitch
                checked={grammarVideosEnabled}
                disabled={!isAdmin || adminBusy}
                onChange={async () => {
                  if (!isAdmin || adminBusy) return;
                  const next = !grammarVideosEnabled;
                  setAdminBusy(true);
                  const res = await setGlobalGrammarVideosVisibility(next);
                  setAdminBusy(false);
                  if (res.ok) {
                    setAdminSavedNotice({
                      message: next
                        ? "Gramer YouTube videoları tüm ziyaretçiler için AÇILDI (veritabanına kaydedildi)."
                        : "Gramer YouTube videoları tüm ziyaretçiler için GİZLENDİ (veritabanına kaydedildi).",
                      tone: "success",
                      targetScreen: 11,
                    });
                  } else {
                    setAdminSavedNotice({
                      message: res.errorTr || "Genel video ayarı güncellenemedi.",
                      tone: "error",
                    });
                  }
                }}
                variant="gold"
                ariaLabel="Gramer YouTube videolarını genel olarak göster veya gizle"
              />
            </div>
          </section>

          {/* 2. VİTRİN KİTABI EKLEME + LG-01–LG-50 YOUTUBE LİNKİ FORMU */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Sol Kart: Ücretsiz Vitrin Kitabı Ekleme */}
            <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="crystal-badge w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B4F32] to-[#108757] text-[#FEF08A] flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                    Yeni Ücretsiz Vitrin Kitabı Ekle
                  </h2>
                  <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                    Ekran 12 Ücretsiz Vitrin sekmesine 0 TL olarak anında düşer
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                    Kitap Başlığı
                  </label>
                  <input
                    type="text"
                    value={adminBookTitle}
                    onChange={(e) => setAdminBookTitle(e.target.value)}
                    className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                    Hedef Seviye (Ana & Ara Seviye)
                  </label>
                  <select
                    value={adminBookLevel}
                    onChange={(e) => setAdminBookLevel(e.target.value as CefrSubLevel)}
                    className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#13221B] dark:text-white"
                  >
                    {ALL_CEFR_LEVELS.map((l) => (
                      <option key={l} value={l} className="text-[#13221B]">
                        Seviye {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                    Açılış Hikâye Cümlesi (İngilizce)
                  </label>
                  <textarea
                    rows={3}
                    value={adminBookSentence}
                    onChange={(e) => setAdminBookSentence(e.target.value)}
                    className="liquid-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white leading-relaxed"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={!isAdmin || adminBusy}
                onClick={async () => {
                  if (!isAdmin || adminBusy) return;
                  setAdminBusy(true);
                  const res = await addAdminShowcaseBook(
                    adminBookTitle,
                    adminBookLevel,
                    adminBookSentence
                  );
                  setAdminBusy(false);
                  if (res.ok) {
                    setAdminSavedNotice({
                      message: `"${adminBookTitle}" (${adminBookLevel}) canlı Supabase Ücretsiz Vitrinine yayınlandı!`,
                      tone: "success",
                      targetScreen: 12,
                    });
                  } else {
                    setAdminSavedNotice({
                      message: res.errorTr || "İşlem yetki nedeniyle engellendi.",
                      tone: "error",
                    });
                  }
                }}
                className={
                  isAdmin
                    ? "glow-cta-capsule w-full cursor-pointer disabled:opacity-60"
                    : "w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-stone-200/80 dark:bg-white/10 border border-stone-300 dark:border-white/15 text-stone-500 dark:text-[#9AB5A6] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-not-allowed"
                }
              >
                {isAdmin ? (
                  <span className="glow-cta-inner w-full min-h-[44px] py-2.5 px-4 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2">
                    {adminBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#FEF08A]" />
                    ) : (
                      <PlusCircle className="w-4 h-4 text-[#FEF08A]" />
                    )}
                    <span>Ücretsiz Vitrine Yayınla</span>
                  </span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Yalnızca Yönetici (Admin) Yetkisiyle Aktif</span>
                  </>
                )}
              </button>
            </section>

            {/* Sağ Kart: LG-01–LG-50 YouTube Ders Videosu Bağlama / Düzenleme */}
            <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="crystal-badge w-10 h-10 rounded-xl bg-gradient-to-br from-[#C89B2B] to-[#9A6B10] text-white flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
                    Gramer YouTube Videosu Bağla / Düzenle
                  </h2>
                  <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                    LG-01 – LG-50 arası herhangi bir konuya Lingozera videosu eşleştirin
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                    Müfredat Konusu (LG-01 – LG-50)
                  </label>
                  <select
                    value={adminGrammarCode}
                    onChange={(e) => setAdminGrammarCode(e.target.value)}
                    className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#13221B] dark:text-white"
                  >
                    {grammarTopics.map((g) => (
                      <option key={g.code} value={g.code} className="text-[#13221B]">
                        {g.code} ({g.level}) — {g.titleTr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#13221B] dark:text-white">
                    Lingozera YouTube Video Linki
                  </label>
                  <input
                    type="url"
                    value={adminYoutubeInput}
                    onChange={(e) => setAdminYoutubeInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... veya /embed/..."
                    className="liquid-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white"
                  />
                  <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                    Normal YouTube linki yapıştırsanız bile gömülü oynatıcıya otomatik uyarlanır.
                  </p>
                </div>

                <div className="rounded-2xl liquid-glass p-3 text-[11px] text-[#4A5550] dark:text-[#B4D0C2] flex items-center justify-between gap-2">
                  <span>
                    Seçili Konu:{" "}
                    <strong className="text-[#0B4F32] dark:text-gold-bright">
                      {adminGrammarCode}
                    </strong>
                  </span>
                  <span className="truncate max-w-[60%] font-mono text-[10px] opacity-80">
                    {adminYoutubeInput}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!isAdmin || adminBusy}
                onClick={async () => {
                  if (!isAdmin || adminBusy) return;
                  setAdminBusy(true);
                  const res = await updateGrammarVideoUrl(
                    adminGrammarCode,
                    adminYoutubeInput
                  );
                  setAdminBusy(false);
                  if (res.ok) {
                    setAdminSavedNotice({
                      message: `${adminGrammarCode} konusunun Lingozera YouTube ders videosu canlı veritabanında güncellendi!`,
                      tone: "success",
                      targetScreen: 11,
                    });
                  } else {
                    setAdminSavedNotice({
                      message: res.errorTr || "İşlem yetki nedeniyle engellendi.",
                      tone: "error",
                    });
                  }
                }}
                className={
                  isAdmin
                    ? "w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#B8861B] via-[#D4A734] to-[#B8861B] text-white font-extrabold text-xs sm:text-sm shadow-[0_12px_26px_-8px_rgba(200,155,43,0.55)] hover:brightness-105 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    : "w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-stone-200/80 dark:bg-white/10 border border-stone-300 dark:border-white/15 text-stone-500 dark:text-[#9AB5A6] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-not-allowed"
                }
              >
                {isAdmin ? (
                  <>
                    {adminBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Video className="w-4 h-4" />
                    )}
                    <span>Gramer Ders Videosunu Kaydet</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Yalnızca Yönetici (Admin) Yetkisiyle Aktif</span>
                  </>
                )}
              </button>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
