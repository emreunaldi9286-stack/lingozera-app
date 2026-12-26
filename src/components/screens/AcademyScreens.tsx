"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Ban,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Volume2,
  Wand2,
  X,
} from "lucide-react";
import { ALL_CEFR_LEVELS, useLingo } from "@/context/LingoContext";
import {
  RawWordItem,
  WordLearningStatus,
} from "@/data/booksAndDictionary";
import { queryWordsMaster } from "@/lib/supabase/wordsQuery";

// ============================================================================
// ORTAK BİLEŞEN: 3 BOYUTLU SIVI CAM ANAHTAR (SWITCH — crafted by Needle.jpg)
// Paket 2 ile birebir tasarım ailesi: Zümrüt (Biliyorum), Yakut (Hariç Tut), Altın (Video)
// ============================================================================
function AcademyLiquidSwitch({
  checked,
  onChange,
  variant,
  size = "md",
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  variant: "emerald" | "exclude" | "gold";
  size?: "sm" | "md";
  ariaLabel: string;
}) {
  const activeTrackClass =
    variant === "emerald"
      ? "bg-gradient-to-r from-[#0B4F32] via-[#107A4D] to-[#10B981] border-gold/75 shadow-[0_6px_18px_-4px_rgba(16,185,129,0.58),inset_0_1.5px_1px_rgba(255,255,255,0.48)]"
      : variant === "gold"
      ? "bg-gradient-to-r from-[#9A6B10] via-[#C89B2B] to-[#FACC15] border-[#FEF08A]/85 shadow-[0_6px_18px_-4px_rgba(200,155,43,0.62),inset_0_1.5px_1px_rgba(255,255,255,0.55)]"
      : "bg-gradient-to-r from-[#9F1239] via-[#E11D48] to-[#F59E0B] border-rose-300/75 dark:border-rose-400/70 shadow-[0_6px_18px_-4px_rgba(225,29,72,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.45)]";

  const dotClass =
    variant === "emerald"
      ? "bg-emerald-600 shadow-[0_0_7px_#10B981]"
      : variant === "gold"
      ? "bg-amber-600 shadow-[0_0_7px_#F59E0B]"
      : "bg-rose-600 shadow-[0_0_7px_#F43F5E]";

  const trackDims = size === "sm" ? "h-6 w-11 p-0.5" : "h-8 w-14 p-1";
  const thumbDims = size === "sm" ? "h-[18px] w-[18px]" : "h-6 w-6";
  const dotDims = size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative inline-flex shrink-0 items-center rounded-full transition-all duration-300 border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 ${trackDims} ${
        checked
          ? activeTrackClass
          : "bg-[#E9E2D2]/92 dark:bg-[#052115]/92 border-[#C89B2B]/34 dark:border-[#E2C15A]/24 shadow-[inset_0_2px_5px_rgba(11,79,50,0.16)] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`rounded-full flex items-center justify-center ${thumbDims} ${
          checked
            ? "ml-auto bg-gradient-to-b from-white via-[#FFFBEB] to-[#FDE68A] shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
            : "mr-auto bg-gradient-to-b from-white to-[#F0EAE0] dark:from-[#1B5C3F] dark:to-[#0E3825] shadow-[0_2px_6px_rgba(0,0,0,0.24)]"
        }`}
      >
        <span
          className={`rounded-full transition-colors ${dotDims} ${
            checked ? dotClass : "bg-[#9A9488] dark:bg-emerald-300/40"
          }`}
        />
      </motion.span>
    </button>
  );
}

// ============================================================================
// LANGUAGE REACTOR SIVI CAM RENK METADATA (EKRAN 10)
// ============================================================================
const STATUS_META: Record<
  WordLearningStatus,
  {
    label: string;
    shortLabel: string;
    activePillClass: string;
    rowTintClass: string;
  }
> = {
  unknown: {
    label: "Bilinmeyen",
    shortLabel: "Yeni",
    activePillClass:
      "bg-gradient-to-b from-[#F8F4EA] to-[#ECE4D4] text-[#3F4A44] border-[#C89B2B]/35 dark:from-[#134630] dark:to-[#0B3020] dark:text-[#CBE3D6] dark:border-gold/30 shadow-sm",
    rowTintClass: "",
  },
  learning: {
    label: "Öğreniliyor (Altın)",
    shortLabel: "Öğreniliyor",
    activePillClass:
      "bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] text-[#78350F] border-[#C89B2B]/70 dark:from-amber-400/30 dark:to-amber-500/20 dark:text-[#FEF08A] dark:border-gold-bright/65 shadow-[0_4px_14px_-4px_rgba(200,155,43,0.45)]",
    rowTintClass:
      "ring-1 ring-[#C89B2B]/45 dark:ring-gold-bright/35 bg-gradient-to-r from-[#FFFBEB]/92 via-[#FFFDF6]/86 to-[#FEF3C7]/65 dark:from-[#2C2810]/65 dark:via-[#123D2A]/72 dark:to-[#1F2D15]/75",
  },
  known: {
    label: "Bilinen (Yeşil)",
    shortLabel: "Bilinen ✓",
    activePillClass:
      "bg-gradient-to-b from-[#D1FAE5] to-[#A7F3D0] text-[#065F46] border-[#10B981]/65 dark:from-emerald-500/32 dark:to-emerald-600/22 dark:text-[#6EE7B7] dark:border-emerald-400/65 shadow-[0_4px_14px_-4px_rgba(16,185,129,0.42)]",
    rowTintClass:
      "ring-1 ring-emerald-500/38 dark:ring-emerald-400/35 bg-gradient-to-r from-[#ECFDF5]/92 via-[#F7FCFA]/86 to-[#D1FAE5]/55 dark:from-[#0B4B31]/65 dark:via-[#0D3E29]/72 dark:to-[#093422]/78",
  },
  ignored: {
    label: "Yoksay",
    shortLabel: "Yoksay",
    activePillClass:
      "bg-stone-200/80 text-stone-500 line-through border-stone-300 dark:bg-white/10 dark:text-stone-400 dark:border-white/15",
    rowTintClass: "opacity-65",
  },
};

const LEVEL_BANDS = ["A1", "A2", "B1", "B2", "C1"] as const;

const RANK_MILESTONES = [
  { band: "A1", rankLabel: "#500", x: 14, y: 80, pct: 0.1 },
  { band: "A2", rankLabel: "#1500", x: 33, y: 66, pct: 0.28 },
  { band: "B1", rankLabel: "#3000", x: 54, y: 47, pct: 0.5 },
  { band: "B2", rankLabel: "#5000", x: 75, y: 31, pct: 0.74 },
  { band: "C1", rankLabel: "#8000", x: 93, y: 17, pct: 0.96 },
] as const;

// Eğri üzerinde x → y interpolasyonu (3B Cam Küre İşaretçisi için)
function getCurvePointForRank(rank: number): { x: number; y: number } {
  const t = Math.min(1, Math.max(0.04, rank / 8000));
  // Cubic Bezier benzeri pürüzsüz yükselen S-eğri (ViewBox 0..600 x 0..200)
  const p0 = { x: 26, y: 170 };
  const p1 = { x: 195, y: 158 };
  const p2 = { x: 365, y: 74 };
  const p3 = { x: 572, y: 28 };
  const u = 1 - t;
  const x =
    u * u * u * p0.x +
    3 * u * u * t * p1.x +
    3 * u * t * t * p2.x +
    t * t * t * p3.x;
  const y =
    u * u * u * p0.y +
    3 * u * u * t * p1.y +
    3 * u * t * t * p2.y +
    t * t * t * p3.y;
  return { x, y };
}

// ============================================================================
// EKRAN 10: KELİME, PHRASAL VERB & KAYIT MERKEZİ (FERRARİ SIVI CAM)
// ============================================================================
export function Screen10VocabularyCenter() {
  const {
    userLevel,
    knownWordsCount,
    wordStatuses,
    setWordStatus,
    openWordDictionary,
    speakEnglishText,
    startStoryFromSelectedWords,
    phrasalVerbsMaster,
    affixesMaster,
    wordBandTotals,
    totalMasterWordsCount,
    knownWordCountByBand,
    userWordProgressById,
    savedWordItems,
    registerWordMeta,
  } = useLingo();

  const [activeTab, setActiveTab] = useState<"oxford" | "phrasal" | "affix" | "saved">("oxford");
  const [levelBand, setLevelBand] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | WordLearningStatus>("ALL");
  const [phrasalGroupFilter, setPhrasalGroupFilter] = useState<string>("ALL");
  const [affixTypeFilter, setAffixTypeFilter] = useState<"ALL" | "prefix" | "suffix" | "root" | "combo">("ALL");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [hoveredLevelCol, setHoveredLevelCol] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(48);
  const [checkedWords, setCheckedWords] = useState<string[]>([
    "breeze",
    "unbelievable",
    "extraordinary",
    "serene",
  ]);

  // 4.901 kelimelik words_master tablosu için akıllı sayfalamalı Supabase durumu
  const [oxfordRows, setOxfordRows] = useState<RawWordItem[]>([]);
  const [oxfordPage, setOxfordPage] = useState<number>(0);
  const [oxfordTotalMatched, setOxfordTotalMatched] = useState<number>(totalMasterWordsCount);
  const [oxfordHasMore, setOxfordHasMore] = useState<boolean>(false);
  const [oxfordLoading, setOxfordLoading] = useState<boolean>(false);

  // Arama girdisini 240ms debounce ile yumuşat
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 240);
    return () => window.clearTimeout(t);
  }, [query]);

  // Durum filtresine göre kullanıcı kelime ID'leri
  const statusFilterIdSpec = useMemo(() => {
    if (activeTab !== "oxford" || statusFilter === "ALL") {
      return { onlyIds: undefined as number[] | undefined, excludeIds: undefined as number[] | undefined };
    }
    const allTracked = Object.values(userWordProgressById).filter(
      (r) => r.itemType === "word"
    );
    if (statusFilter === "unknown") {
      const nonUnknownIds = allTracked
        .filter((r) => r.status !== "unknown")
        .map((r) => r.itemId);
      return { onlyIds: undefined, excludeIds: nonUnknownIds };
    }
    const matchingIds = allTracked
      .filter((r) => r.status === statusFilter)
      .map((r) => r.itemId);
    return { onlyIds: matchingIds, excludeIds: undefined };
  }, [activeTab, statusFilter, userWordProgressById]);

  // İlk sayfa veya filtre değiştiğinde Supabase words_master'dan yalnızca 48 satır çek
  useEffect(() => {
    if (activeTab !== "oxford") return;
    let cancelled = false;
    setOxfordLoading(true);
    setOxfordPage(0);

    void queryWordsMaster({
      page: 0,
      pageSize: 48,
      search: debouncedQuery,
      levelBand,
      onlyIds: statusFilterIdSpec.onlyIds,
      excludeIds: statusFilterIdSpec.excludeIds,
    }).then((res) => {
      if (cancelled) return;
      setOxfordRows(res.items);
      setOxfordTotalMatched(res.totalCount);
      setOxfordHasMore(res.hasMore);
      setOxfordLoading(false);
      registerWordMeta(res.items);
    });

    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedQuery, levelBand, statusFilterIdSpec, registerWordMeta]);

  const loadNextOxfordPage = async () => {
    if (oxfordLoading || !oxfordHasMore) return;
    const nextPage = oxfordPage + 1;
    setOxfordLoading(true);
    const res = await queryWordsMaster({
      page: nextPage,
      pageSize: 48,
      search: debouncedQuery,
      levelBand,
      onlyIds: statusFilterIdSpec.onlyIds,
      excludeIds: statusFilterIdSpec.excludeIds,
    });
    setOxfordRows((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      const merged = [...prev];
      res.items.forEach((it) => {
        if (!seen.has(it.id)) merged.push(it);
      });
      return merged;
    });
    setOxfordPage(nextPage);
    setOxfordTotalMatched(res.totalCount);
    setOxfordHasMore(res.hasMore);
    setOxfordLoading(false);
    registerWordMeta(res.items);
  };

  const toggleChecked = (w: string) => {
    setCheckedWords((prev) =>
      prev.includes(w) ? prev.filter((item) => item !== w) : [...prev, w]
    );
  };

  // Gerçek A1–C1 Seviye Dağılımı (Canlı Supabase 4.901 bant toplamları + kullanıcının bilinenleri)
  const levelDistribution = useMemo(() => {
    return LEVEL_BANDS.map((band) => {
      const total = wordBandTotals[band] || 1;
      const known = knownWordCountByBand[band] || 0;
      const pct = Math.min(100, Math.round((known / total) * 100));
      return {
        band,
        known,
        learning: 0,
        total,
        pct,
      };
    });
  }, [wordBandTotals, knownWordCountByBand]);

  // Kullanıcının Rank 1 → 8000 Eğrisindeki Canlı Konumu
  const currentEstimatedRank = useMemo(() => {
    const ratio = knownWordsCount / Math.max(1, totalMasterWordsCount);
    return Math.min(7850, Math.max(420, Math.round(450 + ratio * 5500)));
  }, [knownWordsCount, totalMasterWordsCount]);

  const orbPoint = useMemo(
    () => getCurvePointForRank(currentEstimatedRank),
    [currentEstimatedRank]
  );

  // Phrasal Verb 38 Grup Listesi (Canlı Supabase 230 satır)
  const allPhrasalGroups = useMemo(() => {
    const map = new Map<string, { group: string; groupNum: number; count: number }>();
    phrasalVerbsMaster.forEach((pv) => {
      const existing = map.get(pv.group);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(pv.group, { group: pv.group, groupNum: pv.groupNum, count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.groupNum - b.groupNum);
  }, [phrasalVerbsMaster]);

  // Kayıtlı (Öğreniliyor) Sayısı — Oxford + Phrasal Verbs
  const savedItemsSummary = useMemo(() => {
    const savedPhrasals = phrasalVerbsMaster.filter(
      (pv) => wordStatuses[pv.verb.toLowerCase()] === "learning"
    );
    return {
      oxford: savedWordItems,
      phrasals: savedPhrasals,
      total: savedWordItems.length + savedPhrasals.length,
    };
  }, [savedWordItems, phrasalVerbsMaster, wordStatuses]);

  // Filtrelenmiş Oxford veya Kayıtlı Liste
  const filteredOxford = useMemo(() => {
    if (activeTab === "oxford") {
      return oxfordRows;
    }
    const q = query.trim().toLowerCase();
    return savedWordItems.filter((item) => {
      if (levelBand !== "ALL" && !item.level.startsWith(levelBand)) return false;
      if (
        q &&
        !item.word.toLowerCase().includes(q) &&
        !item.meaningsTr.join(" ").toLowerCase().includes(q) &&
        !item.definitionEn.toLowerCase().includes(q) &&
        !String(item.rank).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, oxfordRows, savedWordItems, levelBand, query]);

  // Filtrelenmiş Phrasal Verbs
  const filteredPhrasals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return phrasalVerbsMaster.filter((pv) => {
      const st = wordStatuses[pv.verb.toLowerCase()] || "unknown";
      if (activeTab === "saved" && st !== "learning") return false;
      if (activeTab === "phrasal" && statusFilter !== "ALL" && st !== statusFilter)
        return false;
      if (
        activeTab === "phrasal" &&
        phrasalGroupFilter !== "ALL" &&
        pv.group !== phrasalGroupFilter
      )
        return false;
      if (levelBand !== "ALL" && !pv.level.startsWith(levelBand)) return false;
      if (
        q &&
        !pv.verb.toLowerCase().includes(q) &&
        !pv.meaningTr.toLowerCase().includes(q) &&
        !pv.group.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [phrasalVerbsMaster, wordStatuses, activeTab, statusFilter, phrasalGroupFilter, levelBand, query]);

  // Filtrelenmiş Ek / Kök Listesi (Canlı Supabase 208 satır)
  const filteredAffixes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return affixesMaster.filter((af) => {
      if (affixTypeFilter !== "ALL" && af.type !== affixTypeFilter) return false;
      if (
        q &&
        !af.affix.toLowerCase().includes(q) &&
        !af.meaningTr.toLowerCase().includes(q) &&
        !af.examples.some((ex) => ex.toLowerCase().includes(q)) &&
        !af.part.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [affixesMaster, affixTypeFilter, query]);

  const VOCAB_TABS: {
    id: "oxford" | "phrasal" | "affix" | "saved";
    label: string;
    shortLabel: string;
    count: string;
  }[] = [
    {
      id: "oxford",
      label: "Oxford 3000–5000",
      shortLabel: "Oxford",
      count: `${totalMasterWordsCount.toLocaleString("tr-TR")}`,
    },
    {
      id: "phrasal",
      label: `Phrasal Verbs (${allPhrasalGroups.length} Grup)`,
      shortLabel: "Phrasal",
      count: `${phrasalVerbsMaster.length}`,
    },
    {
      id: "affix",
      label: `Ek/Kök (${affixesMaster.length})`,
      shortLabel: "Ek/Kök",
      count: `${affixesMaster.length}`,
    },
    {
      id: "saved",
      label: "Kayıt Merkezi (Saved)",
      shortLabel: "Kayıtlı",
      count: `${savedItemsSummary.total}`,
    },
  ];

  const selectAllSavedForStory = () => {
    const allSaved = [
      ...savedItemsSummary.oxford.map((w) => w.word),
      ...savedItemsSummary.phrasals.map((p) => p.verb),
    ].slice(0, 18);
    if (allSaved.length > 0) {
      setCheckedWords(allSaved);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* =====================================================================
          ÜST BAŞLIK + CANLI IŞIK AKIŞLI HİKÂYE ÜRET KAPSÜL BUTONU
          Referans: Sometimes you look at a website...mp4
         ===================================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Oxford 3000–5000 ({totalMasterWordsCount.toLocaleString("tr-TR")}) • {allPhrasalGroups.length} Phrasal Grup •{" "}
              {affixesMaster.length} Ek &amp; Kök
            </span>
          </div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white leading-tight">
            Kelime, Phrasal Verb &amp; Kayıt Merkezi
          </h1>
          <p className="text-xs sm:text-sm text-[#4A5550] dark:text-[#B4D0C2]">
            Herhangi bir kelimeye tıklayarak <strong>Breeze Sözlük &amp; Lexa AI</strong>{" "}
            kartını açın, tek tıkla renk durumunu güncelleyin.
          </p>
        </div>

        {/* Kenarı Canlı Zümrüt-Altın Işık Akan Kapsül CTA Butonu */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
          <button
            type="button"
            onClick={() => startStoryFromSelectedWords(checkedWords)}
            disabled={checkedWords.length === 0}
            className="glow-cta-capsule cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span className="glow-cta-inner min-h-[46px] px-5 py-2.5 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2.5">
              <Wand2 className="w-4 h-4 text-[#FEF08A] shrink-0" />
              <span>Seçili Kelimelerden Yeni Hikâye Üret</span>
              <span className="px-2 py-0.5 rounded-full bg-white/18 border border-[#FEF08A]/45 text-[#FEF08A] text-[11px] font-black tabular-nums">
                {checkedWords.length}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          ÜST GÖRSEL ANALİZ SAHNESİ (12 SÜTUN: 7 RANK EĞRİSİ + 5 CAM SÜTUNLAR)
          Referanslar: Pin on Visual design - UI.jpg, Анимированный график продаж,
                       Pasatiempos para hombres.jpg
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* SOL (7 SÜTUN): RANK 1 → 8000 ZÜMRÜT SİSLİ GELİŞİM EĞRİSİ + 3B CAM KÜRE */}
        <section className="lg:col-span-7 academy-mist-stage rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          {/* Dekoratif İnce Atmosferik Işık Parlaması */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-emerald-500/15 dark:bg-emerald-400/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-pill text-[11px] font-extrabold text-[#0B4F32] dark:text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
                <span>Rank 1 → 8.000 Seviye Yolculuğu</span>
              </div>
              <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white mt-2">
                Kelime Hakimiyet Eğrisi
              </h2>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                Aktif Hakimiyet
              </p>
              <p className="font-serif font-extrabold text-2xl sm:text-3xl text-[#0B4F32] dark:text-gold-bright tabular-nums leading-tight">
                {knownWordsCount.toLocaleString("tr-TR")}
                <span className="text-xs font-sans font-bold text-[#4A5550] dark:text-[#B4D0C2] ml-1.5">
                  kelime
                </span>
              </p>
            </div>
          </div>

          {/* İpeksi Zümrüt-Altın Eğri + 3 Boyutlu Cam Küre İşaretçisi */}
          <div className="relative z-10 w-full h-[185px] sm:h-[205px] select-none">
            <svg
              viewBox="0 0 600 200"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label="Rank 1 ile 8000 arası kelime yolculuğu eğrisi"
            >
              <defs>
                <linearGradient id="rankCurveStroke" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0B4F32" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#10B981" />
                  <stop offset="78%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#E2C15A" />
                </linearGradient>
                <linearGradient id="rankCurveArea" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                  <stop offset="65%" stopColor="#10B981" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
                <filter id="emeraldSilkGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* İnce Yatay Kılavuz Çizgileri */}
              {[44, 96, 148].map((yPos) => (
                <line
                  key={yPos}
                  x1="20"
                  y1={yPos}
                  x2="580"
                  y2={yPos}
                  stroke="currentColor"
                  strokeDasharray="4 6"
                  className="text-[#0B4F32]/12 dark:text-emerald-200/12"
                />
              ))}

              {/* Eğri Altı Sisli Zümrüt Dolgu */}
              <path
                d="M 26 170 C 195 158, 365 74, 572 28 L 572 184 L 26 184 Z"
                fill="url(#rankCurveArea)"
              />

              {/* Arka Geniş İpek Parlama Katmanı */}
              <motion.path
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 0.55 }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                d="M 26 170 C 195 158, 365 74, 572 28"
                fill="none"
                stroke="#10B981"
                strokeWidth="10"
                strokeLinecap="round"
                filter="url(#emeraldSilkGlow)"
              />

              {/* Ana İpeksi Zümrüt-Altın Gelişim Eğrisi */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                d="M 26 170 C 195 158, 365 74, 572 28"
                fill="none"
                stroke="url(#rankCurveStroke)"
                strokeWidth="4.2"
                strokeLinecap="round"
              />

              {/* Dikey Konum Işık İzdüşümü */}
              <line
                x1={orbPoint.x}
                y1={orbPoint.y + 14}
                x2={orbPoint.x}
                y2="182"
                stroke="url(#rankCurveStroke)"
                strokeWidth="1.5"
                strokeDasharray="3 4"
                opacity="0.7"
              />

              {/* Kilometre Taşı Noktaları */}
              {RANK_MILESTONES.map((m) => {
                const pt = getCurvePointForRank(
                  m.band === "A1"
                    ? 500
                    : m.band === "A2"
                    ? 1500
                    : m.band === "B1"
                    ? 3000
                    : m.band === "B2"
                    ? 5000
                    : 7800
                );
                const selected = levelBand === m.band;
                return (
                  <g
                    key={m.band}
                    onClick={() =>
                      setLevelBand((prev) => (prev === m.band ? "ALL" : m.band))
                    }
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={selected ? 7 : 4.5}
                      fill={selected ? "#FACC15" : "#FAF7F0"}
                      stroke={selected ? "#0B4F32" : "#10B981"}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>

            {/* 3 BOYUTLU CAM KÜRE İŞARETÇİSİ + "ŞU AN BURADASIN" ROZETİ */}
            <motion.div
              animate={{
                left: `${(orbPoint.x / 600) * 100}%`,
                top: `${(orbPoint.y / 200) * 100}%`,
              }}
              transition={{ type: "spring", stiffness: 180, damping: 24 }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 flex flex-col items-center"
            >
              {/* Üst Yüzer Cam Etiket */}
              <div className="mb-2 -mt-12 whitespace-nowrap px-3 py-1 rounded-full liquid-glass-elevated border border-gold/60 text-[11px] font-extrabold text-[#0B4F32] dark:text-[#FEF08A] shadow-lg flex items-center gap-1.5">
                <span className="text-[#C89B2B] dark:text-gold-bright">✦</span>
                <span>
                  Buradasın • Rank #{currentEstimatedRank.toLocaleString("tr-TR")} ({userLevel})
                </span>
              </div>

              {/* 3B Nefes Alan Cam Küre */}
              <div className="relative flex items-center justify-center">
                <span className="rank-orb-halo absolute w-11 h-11 rounded-full bg-emerald-400/35 dark:bg-emerald-300/35 blur-[2px]" />
                <span className="rank-glass-orb relative w-7 h-7 rounded-full flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#FFF]" />
                </span>
              </div>
            </motion.div>
          </div>

          {/* Alt Etkileşimli Kilometre Taşı Kapsülleri */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#C89B2B]/20 dark:border-gold/18">
            <div className="flex flex-wrap items-center gap-1.5">
              {RANK_MILESTONES.map((m) => {
                const active = levelBand === m.band;
                return (
                  <button
                    key={m.band}
                    type="button"
                    onClick={() =>
                      setLevelBand((prev) => (prev === m.band ? "ALL" : m.band))
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                      active
                        ? "vocab-target-capsule"
                        : "liquid-pill text-[#3F4D46] dark:text-[#CBE3D6] hover:text-[#0B4F32] dark:hover:text-gold-bright"
                    }`}
                  >
                    {m.band}{" "}
                    <span className="opacity-75 font-mono">{m.rankLabel}</span>
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
              Filtrelemek için basamağa tıklayın
            </span>
          </div>
        </section>

        {/* SAĞ (5 SÜTUN): A1 → C1 IŞIK KAPAKLI CAM SÜTUNLAR + KÖŞEDE YILDIZ PARILTISI (✦) */}
        <section className="lg:col-span-5 liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
          {/* Sağ Üst Köşede Zarif Yıldız Parıltıları (✦ — Анимированный график продаж) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-5 flex items-start gap-1.5 select-none"
          >
            <span className="academy-star-twinkle text-lg leading-none text-[#C89B2B] dark:text-[#FEF08A] drop-shadow-[0_0_10px_rgba(250,204,21,0.75)]">
              ✦
            </span>
            <span
              className="academy-star-twinkle text-xs leading-none text-emerald-500 dark:text-emerald-300 mt-2.5"
              style={{ animationDelay: "1.1s" }}
            >
              ✦
            </span>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
              Seviye Dağılım Yoğunluğu
            </p>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white mt-0.5">
              A1 → C1 Bilinen Kelimeler
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              Kelime durumlarını değiştirdiğinizde cam sütunlar anında güncellenir.
            </p>
          </div>

          {/* Yükselen Yarı Saydam Cam Sütunlar */}
          <div className="relative pt-7 pb-1">
            {/* Sütunların Üstünden Geçen Zarif Işıklı Trend Çizgisi */}
            <svg
              aria-hidden="true"
              viewBox="0 0 250 40"
              className="pointer-events-none absolute top-1 left-2 right-2 w-[calc(100%-16px)] h-9 opacity-60"
            >
              <defs>
                <linearGradient id="colTrendGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="55%" stopColor="#E2C15A" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <path
                d="M 16 10 Q 75 18, 128 24 T 236 32"
                fill="none"
                stroke="url(#colTrendGrad)"
                strokeWidth="1.8"
                strokeDasharray="4 4"
              />
            </svg>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-3 items-end h-[170px]">
              {levelDistribution.map((col, idx) => {
                const isSelected = levelBand === col.band;
                const isHovered = hoveredLevelCol === col.band;
                // Görsel ferahlık için min %18 yükseklik
                const barHeightPct = Math.max(18, col.pct);

                return (
                  <button
                    key={col.band}
                    type="button"
                    onMouseEnter={() => setHoveredLevelCol(col.band)}
                    onMouseLeave={() => setHoveredLevelCol(null)}
                    onClick={() =>
                      setLevelBand((prev) => (prev === col.band ? "ALL" : col.band))
                    }
                    className="group relative flex flex-col items-center justify-end h-full focus:outline-none cursor-pointer"
                  >
                    {/* Hover / Seçili Buzlu Cam Bilgi Balonu */}
                    <AnimatePresence>
                      {(isHovered || isSelected) && (
                        <motion.div
                          initial={{ opacity: 0, y: 4, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.94 }}
                          transition={{ duration: 0.16 }}
                          className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-2 py-0.5 rounded-lg liquid-glass-elevated border border-gold/55 text-[10px] font-extrabold text-[#0B4F32] dark:text-gold-bright shadow-md"
                        >
                          {col.known}/{col.total} • %{col.pct}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Yüzde Etiketi */}
                    <span className="text-[11px] font-extrabold tabular-nums text-[#0B4F32] dark:text-emerald-200 mb-1.5">
                      %{col.pct}
                    </span>

                    {/* Cam Sütun Rayı */}
                    <div className="w-full max-w-[46px] h-[116px] rounded-2xl bg-[#0B4F32]/6 dark:bg-black/28 border border-[#C89B2B]/18 dark:border-gold/15 p-1 flex items-end overflow-hidden">
                      <motion.div
                        initial={{ height: "10%" }}
                        animate={{ height: `${barHeightPct}%` }}
                        transition={{
                          type: "spring",
                          stiffness: 220,
                          damping: 22,
                          delay: idx * 0.07,
                        }}
                        className={`w-full rounded-xl glass-bar-column flex flex-col justify-between transition-all ${
                          isSelected
                            ? "ring-2 ring-gold dark:ring-gold-bright brightness-110"
                            : "group-hover:brightness-105"
                        }`}
                      >
                        {/* Tepedeki Parlak Işık Kapağı */}
                        <div className="glass-bar-cap w-full shrink-0" />
                        <div className="h-3 w-full bg-gradient-to-t from-emerald-500/20 to-transparent" />
                      </motion.div>
                    </div>

                    {/* Alt Seviye Etiketi */}
                    <span
                      className={`mt-2 px-2 py-0.5 rounded-md text-[11px] font-extrabold transition ${
                        isSelected
                          ? "bg-[#0B4F32] text-[#FEF08A] dark:bg-gold-bright dark:text-[#072A1B]"
                          : "text-[#3D4C45] dark:text-[#CBE3D6] group-hover:text-[#0B4F32] dark:group-hover:text-gold-bright"
                      }`}
                    >
                      {col.band}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#C89B2B]/20 dark:border-gold/18 text-[#4A5550] dark:text-[#B4D0C2]">
            <span>
              Kayıtlı (Öğreniliyor):{" "}
              <strong className="text-[#9A6B10] dark:text-gold-bright">
                {savedItemsSummary.total}
              </strong>
            </span>
            {levelBand !== "ALL" ? (
              <button
                type="button"
                onClick={() => setLevelBand("ALL")}
                className="font-extrabold text-[#0B4F32] dark:text-gold-bright hover:underline cursor-pointer"
              >
                {levelBand} Filtresini Kaldır ×
              </button>
            ) : (
              <span>Tüm seviyeler aktif</span>
            )}
          </div>
        </section>
      </div>

      {/* =====================================================================
          KAYAR CAM SEKMELER + YATAY IŞIK PARILTILI ARAMA VE FİLTRE PANELİ
          Referanslar: Интерактивный график + Designer Salim.webp
         ===================================================================== */}
      <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-4 sm:p-5 space-y-4">
        {/* Kayar Cam Sekme Barı */}
        <div className="p-1.5 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 shadow-[inset_0_2px_6px_rgba(11,79,50,0.08)] overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {VOCAB_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setVisibleLimit(48);
                  }}
                  className={`relative z-10 min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-white dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="academyVocabSlidingPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] via-[#0F6943] to-[#0B4F32] dark:from-[#E2C15A] dark:via-[#F5D97B] dark:to-[#E2C15A] border border-gold/60 shadow-[0_8px_20px_-6px_rgba(11,79,50,0.52),inset_0_1.5px_0_rgba(255,255,255,0.42)]"
                    />
                  )}
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                      active
                        ? "bg-white/20 text-[#FEF08A] dark:bg-[#072A1B]/18 dark:text-[#072A1B]"
                        : "bg-[#0B4F32]/10 dark:bg-white/10 text-[#0B4F32] dark:text-emerald-200"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Yatay Işık Parıltılı Arama + Seviye Kapsülleri */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 edge-flare-glass rounded-2xl">
            <Search className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kelime, Rank (#), Türkçe anlam, Phrasal Verb veya Ek/Kök ara..."
              className="liquid-input w-full min-h-[44px] pl-11 pr-10 py-2.5 rounded-2xl text-xs sm:text-sm text-[#13221B] dark:text-white placeholder:text-[#6A7570] dark:placeholder:text-[#8FB09F]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#4A5550] dark:text-[#B4D0C2]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Seviye Filtresi (Oxford, Phrasal, Saved için) */}
          {activeTab !== "affix" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {["ALL", ...LEVEL_BANDS].map((lv) => {
                const active = levelBand === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevelBand(lv)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? "vocab-target-capsule"
                        : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                    }`}
                  >
                    {lv === "ALL" ? "Tümü" : lv}
                  </button>
                );
              })}
            </div>
          )}

          {/* Ek/Kök Tür Filtresi */}
          {activeTab === "affix" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "ALL" as const, label: "Tüm Ek & Kökler" },
                { id: "prefix" as const, label: "Önek (Prefix)" },
                { id: "suffix" as const, label: "Sonek (Suffix)" },
                { id: "root" as const, label: "Kök (Root)" },
                { id: "combo" as const, label: "Birleşik" },
              ].map((t) => {
                const active = affixTypeFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAffixTypeFilter(t.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? "vocab-target-capsule"
                        : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Language Reactor 4 Renk Durumu Filtresi + Phrasal Grup Seçici */}
        {(activeTab === "oxford" || activeTab === "phrasal") && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#C89B2B]/20 dark:border-gold/18">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-[#4A5550] dark:text-[#B4D0C2] inline-flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5 text-[#C89B2B] dark:text-gold-bright" />
                <span>Durum:</span>
              </span>
              {(["ALL", "unknown", "learning", "known", "ignored"] as const).map(
                (st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                        active
                          ? st === "ALL"
                            ? "bg-[#0B4F32] text-white border-gold dark:bg-gold-bright dark:text-[#072A1B] shadow-sm"
                            : STATUS_META[st].activePillClass +
                              " ring-2 ring-[#0B4F32]/50 dark:ring-gold-bright/70"
                          : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                      }`}
                    >
                      {st === "ALL" ? "Tümü" : STATUS_META[st].label}
                    </button>
                  );
                }
              )}
            </div>

            {activeTab === "phrasal" && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  Grup:
                </span>
                <select
                  value={phrasalGroupFilter}
                  onChange={(e) => setPhrasalGroupFilter(e.target.value)}
                  aria-label="Phrasal Verb Grubu Seç"
                  className="liquid-input rounded-xl px-3 py-1.5 text-xs font-bold text-[#13221B] dark:text-white cursor-pointer"
                >
                  <option value="ALL">
                    Tüm 38 Grup ({phrasalVerbsMaster.length})
                  </option>
                  {allPhrasalGroups.map((g) => (
                    <option key={g.group} value={g.group}>
                      Grup {g.group} ({g.count} deyim)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Seçili Kelimeler Hızlı Şeridi (Stüdyoya Aktarım Önizlemesi) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-[#C89B2B]/20 dark:border-gold/18">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright">
              Hikâye Seçimi ({checkedWords.length}):
            </span>
            {checkedWords.length === 0 ? (
              <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                Satırların solundaki kutucuktan kelime seçerek özel hikâye oluşturabilirsiniz.
              </span>
            ) : (
              checkedWords.slice(0, 8).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => toggleChecked(w)}
                  title="Seçimden çıkar"
                  className="px-2.5 py-0.5 rounded-full bg-[#0B4F32]/12 dark:bg-gold/18 border border-[#0B4F32]/25 dark:border-gold/40 text-[11px] font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                >
                  <span>{w}</span>
                  <X className="w-3 h-3" />
                </button>
              ))
            )}
            {checkedWords.length > 8 && (
              <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                +{checkedWords.length - 8} daha
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeTab === "saved" && savedItemsSummary.total > 0 && (
              <button
                type="button"
                onClick={selectAllSavedForStory}
                className="px-3 py-1 rounded-full liquid-pill text-[11px] font-extrabold text-[#0B4F32] dark:text-gold-bright hover:scale-[1.02] transition cursor-pointer"
              >
                Tüm Kayıtlıları Seç
              </button>
            )}
            {checkedWords.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedWords([])}
                className="text-[11px] font-bold text-[#6A7570] dark:text-[#9AB9A8] hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
              >
                Temizle
              </button>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          LİSTE İÇERİĞİ — GERÇEK VERİ & BREEZE SÖZLÜK ENTEGRASYONU
         ===================================================================== */}

      {/* 1. OXFORD 3000–5000 & KAYIT MERKEZİ (SAVED) */}
      {(activeTab === "oxford" || activeTab === "saved") && (
        <div className="space-y-3">
          {activeTab === "saved" && (
            <div className="traveling-light-frame">
              <div className="traveling-light-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                    Kişisel Kayıt Merkezi • Öğreniliyor (Altın)
                  </p>
                  <p className="text-xs sm:text-sm text-[#13221B] dark:text-white font-semibold">
                    Toplam <strong>{savedItemsSummary.total}</strong> kayıtlı kelimeniz var.
                    Seçtiklerinizi tek tıkla Kitap Stüdyosu&apos;na aktarıp kendi hikâyenizde pekiştirin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startStoryFromSelectedWords(
                      checkedWords.length > 0
                        ? checkedWords
                        : savedItemsSummary.oxford.slice(0, 8).map((w) => w.word)
                    )
                  }
                  className="glow-cta-capsule shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <span className="glow-cta-inner px-4 py-2 text-xs font-extrabold inline-flex items-center gap-2">
                    <Wand2 className="w-3.5 h-3.5 text-[#FEF08A]" />
                    <span>Kayıtlılardan Hikâye Üret</span>
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeTab === "oxford" && oxfordLoading && filteredOxford.length === 0 ? (
            <div className="liquid-glass rounded-3xl p-8 text-center flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#0B4F32] dark:text-gold-bright" />
              <p className="text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                Kelimeler canlı Supabase veritabanından getiriliyor...
              </p>
            </div>
          ) : filteredOxford.length === 0 &&
          (activeTab !== "saved" || filteredPhrasals.length === 0) ? (
            <div className="liquid-glass rounded-3xl p-8 text-center space-y-2">
              <p className="font-serif font-bold text-lg text-[#13221B] dark:text-white">
                Eşleşen kelime bulunamadı
              </p>
              <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                Arama metnini veya seviye/durum filtrelerini temizleyip tekrar deneyin.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(activeTab === "oxford"
                ? filteredOxford
                : filteredOxford.slice(0, visibleLimit)
              ).map((item) => {
                const key = item.word.toLowerCase();
                const status = wordStatuses[key] || "unknown";
                const isChecked = checkedWords.includes(item.word);

                return (
                  <div
                    key={item.id}
                    className={`liquid-glass rounded-2xl p-3.5 sm:p-4 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${STATUS_META[status].rowTintClass}`}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {/* Sıvı Cam Seçim Kutusu */}
                      <button
                        type="button"
                        onClick={() => toggleChecked(item.word)}
                        aria-label={`${item.word} kelimesini hikâye için seç`}
                        className={`mt-0.5 w-6 h-6 rounded-lg shrink-0 flex items-center justify-center border transition cursor-pointer ${
                          isChecked
                            ? "bg-gradient-to-br from-[#0B4F32] to-[#10B981] border-gold text-[#FEF08A] shadow-[0_4px_12px_-3px_rgba(16,185,129,0.55)]"
                            : "liquid-pill border-[#C89B2B]/35 text-transparent hover:border-gold"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-lg bg-[#0B4F32]/8 dark:bg-black/30 border border-[#C89B2B]/25 text-[11px] font-mono font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                            Rank #{item.rank}
                          </span>
                          <span className="crystal-badge px-2 py-0.5 rounded-lg bg-gradient-to-b from-[#0B4F32] to-[#0E643F] dark:from-gold/25 dark:to-gold/15 text-[#FEF08A] dark:text-gold-bright text-[11px] font-extrabold border border-gold/45">
                            {item.level}
                          </span>

                          {/* Kelime Başlığı — Tıklandığında Orijinal Breeze Sözlük Kartını Açar */}
                          <button
                            type="button"
                            onClick={() =>
                              openWordDictionary(
                                item.word,
                                item.definitionEn,
                                item.definitionTr
                              )
                            }
                            className={`group inline-flex items-center gap-1.5 font-serif font-bold text-base sm:text-lg transition cursor-pointer ${
                              status === "ignored"
                                ? "line-through text-stone-400"
                                : "text-[#13221B] dark:text-white hover:text-[#0B4F32] dark:hover:text-gold-bright"
                            }`}
                          >
                            <span>
                              {item.emoji} {item.word}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-md bg-gold/15 dark:bg-gold/20 text-[10px] font-sans font-extrabold text-[#9A6B10] dark:text-gold-bright opacity-80 group-hover:opacity-100">
                              Breeze ✦
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => speakEnglishText(item.word, 0.9)}
                            aria-label={`${item.word} telaffuzunu dinle`}
                            className="min-h-[32px] min-w-[32px] rounded-full liquid-pill inline-flex items-center justify-center text-[#0B4F32] dark:text-gold-bright hover:scale-105 transition cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-[#0B4F32] dark:text-emerald-300">
                          {item.meaningsTr.join(" • ")}
                        </p>
                        <p className="text-[11px] sm:text-xs text-[#4A5550] dark:text-[#B4D0C2] line-clamp-1">
                          {item.definitionEn} — {item.definitionTr}
                        </p>
                      </div>
                    </div>

                    {/* Language Reactor 4 Durum Tek Tık Değiştirici */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end lg:self-center">
                      {(
                        ["unknown", "learning", "known", "ignored"] as WordLearningStatus[]
                      ).map((st) => {
                        const active = status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setWordStatus(item.word, st, {
                                itemType: "word",
                                itemId: item.id,
                                wordItem: item,
                              })
                            }
                            className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                              active
                                ? STATUS_META[st].activePillClass
                                : "bg-white/60 dark:bg-[#082C1D]/65 text-[#4A5550] dark:text-[#A4C4B4] border-[#C89B2B]/20 dark:border-gold/15 hover:border-gold/50 hover:text-[#13221B] dark:hover:text-white"
                            }`}
                          >
                            {STATUS_META[st].shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Kayıt Merkezi Sekmesinde Kayıtlı Phrasal Verb'leri de Göster */}
              {activeTab === "saved" && filteredPhrasals.length > 0 && (
                <div className="pt-2 space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                    Kayıtlı Phrasal Verbs ({filteredPhrasals.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {filteredPhrasals.map((pv) => {
                      const isChecked = checkedWords.includes(pv.verb);
                      return (
                        <div
                          key={pv.id}
                          className={`liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-3 ${STATUS_META.learning.rowTintClass}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleChecked(pv.verb)}
                              className={`w-5 h-5 rounded-md shrink-0 flex items-center justify-center border cursor-pointer ${
                                isChecked
                                  ? "bg-[#0B4F32] border-gold text-[#FEF08A]"
                                  : "liquid-pill border-gold/35 text-transparent"
                              }`}
                            >
                              <Check className="w-3 h-3" strokeWidth={3} />
                            </button>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  openWordDictionary(
                                    pv.verb,
                                    `In stories, "${pv.verb}" is used naturally in ${pv.level} context.`,
                                    pv.meaningTr
                                  )
                                }
                                className="font-serif font-bold text-sm text-[#13221B] dark:text-white hover:underline cursor-pointer"
                              >
                                {pv.verb}
                              </button>
                              <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] truncate">
                                {pv.meaningTr}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setWordStatus(pv.verb, "known", {
                                itemType: "phrasal_verb",
                                itemId: pv.id,
                              })
                            }
                            className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold border vocab-known-glass cursor-pointer shrink-0"
                          >
                            Bilinen ✓
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Daha Fazla Göster (Supabase Akıllı Sayfalama — 4.901 Kelime) */}
              {activeTab === "oxford" && oxfordHasMore && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    disabled={oxfordLoading}
                    onClick={() => void loadNextOxfordPage()}
                    className="liquid-pill px-5 py-2.5 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright hover:scale-[1.02] transition cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {oxfordLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      Daha Fazla Kelime Yükle (
                      {Math.max(0, oxfordTotalMatched - oxfordRows.length).toLocaleString("tr-TR")}{" "}
                      kaldı)
                    </span>
                  </button>
                </div>
              )}
              {activeTab === "saved" && filteredOxford.length > visibleLimit && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((v) => v + 60)}
                    className="liquid-pill px-5 py-2.5 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright hover:scale-[1.02] transition cursor-pointer"
                  >
                    Daha Fazla Kelime Göster ({filteredOxford.length - visibleLimit} kaldı)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. PHRASAL VERBS (38 GRUP) */}
      {activeTab === "phrasal" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPhrasals.slice(0, visibleLimit).map((pv) => {
              const key = pv.verb.toLowerCase();
              const status = wordStatuses[key] || "unknown";
              const isChecked = checkedWords.includes(pv.verb);

              return (
                <div
                  key={pv.id}
                  className={`liquid-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${STATUS_META[status].rowTintClass}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleChecked(pv.verb)}
                      aria-label={`${pv.verb} deyimini hikâye için seç`}
                      className={`mt-0.5 w-6 h-6 rounded-lg shrink-0 flex items-center justify-center border transition cursor-pointer ${
                        isChecked
                          ? "bg-gradient-to-br from-[#0B4F32] to-[#10B981] border-gold text-[#FEF08A]"
                          : "liquid-pill border-[#C89B2B]/35 text-transparent hover:border-gold"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7]/90 dark:bg-gold/20 border border-gold/45 text-[10px] font-extrabold text-[#78350F] dark:text-gold-bright">
                          Grup {pv.group} • {pv.level}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openWordDictionary(
                              pv.verb,
                              `Use "${pv.verb}" naturally while telling a ${pv.level} story.`,
                              pv.meaningTr
                            )
                          }
                          className={`font-serif font-bold text-base hover:underline cursor-pointer ${
                            status === "ignored"
                              ? "line-through text-stone-400"
                              : "text-[#13221B] dark:text-white"
                          }`}
                        >
                          {pv.verb}
                        </button>
                        <button
                          type="button"
                          onClick={() => speakEnglishText(pv.verb, 0.9)}
                          className="p-1 rounded-full liquid-pill text-[#0B4F32] dark:text-gold-bright cursor-pointer"
                          title="Sesli dinle"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                        {pv.meaningTr}
                      </p>
                    </div>
                  </div>

                  {/* Tek Tık Durum Butonları */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        setWordStatus(
                          pv.verb,
                          status === "learning" ? "unknown" : "learning",
                          { itemType: "phrasal_verb", itemId: pv.id }
                        )
                      }
                      title="Öğreniliyor (Kaydet)"
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold border inline-flex items-center gap-1 transition cursor-pointer ${
                        status === "learning"
                          ? STATUS_META.learning.activePillClass
                          : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Kaydet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setWordStatus(
                          pv.verb,
                          status === "known" ? "unknown" : "known",
                          { itemType: "phrasal_verb", itemId: pv.id }
                        )
                      }
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                        status === "known"
                          ? STATUS_META.known.activePillClass
                          : "liquid-pill text-[#0B4F32] dark:text-emerald-300"
                      }`}
                    >
                      Bilinen ✓
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredPhrasals.length > visibleLimit && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 60)}
                className="liquid-pill px-5 py-2.5 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright cursor-pointer"
              >
                Daha Fazla Phrasal Verb Göster ({filteredPhrasals.length - visibleLimit} kaldı)
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. EK & KÖK TABLOSU (163+ KAYIT) */}
      {activeTab === "affix" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredAffixes.slice(0, visibleLimit).map((af) => {
              const key = af.affix.toLowerCase();
              const isKnown = wordStatuses[key] === "known";

              return (
                <div
                  key={af.id}
                  className={`liquid-glass rounded-2xl p-4 sm:p-5 space-y-2.5 transition ${
                    isKnown ? STATUS_META.known.rowTintClass : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="crystal-badge px-3 py-1 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#117349] dark:from-gold-bright dark:to-[#F4D97B] text-[#FEF08A] dark:text-[#072A1B] font-mono font-black text-xs border border-gold/55 shadow-sm">
                        {af.affix}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full liquid-pill text-[10px] font-extrabold uppercase text-[#4A5550] dark:text-[#B4D0C2]">
                        {af.part}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setWordStatus(af.affix, isKnown ? "unknown" : "known", {
                          itemType: "affix",
                          itemId: af.id,
                        })
                      }
                      className={`min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                        isKnown
                          ? STATUS_META.known.activePillClass
                          : "liquid-pill text-[#0B4F32] dark:text-emerald-300"
                      }`}
                    >
                      {isKnown ? "Bilinen ✓" : "Yeşil İşaretle"}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-[#13221B] dark:text-white">
                    Anlam Katkısı:{" "}
                    <span className="text-[#0B4F32] dark:text-gold-bright">
                      {af.meaningTr}
                    </span>
                  </p>

                  {af.examples.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                        Örnekler:
                      </span>
                      {af.examples.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() =>
                            openWordDictionary(ex, af.sentenceEn, af.sentenceTr)
                          }
                          title="Breeze sözlükte incele"
                          className="px-2.5 py-0.5 rounded-full bg-[#0B4F32]/10 dark:bg-emerald-400/15 border border-[#0B4F32]/20 dark:border-emerald-400/30 text-[11px] font-extrabold text-[#0B4F32] dark:text-emerald-200 hover:border-gold cursor-pointer"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="pt-1 border-t border-[#C89B2B]/15 dark:border-gold/15 flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs italic text-[#13221B] dark:text-[#FAF7F0]">
                        {af.sentenceEn}
                      </p>
                      <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                        {af.sentenceTr}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(af.sentenceEn, 0.92)}
                      className="p-1.5 rounded-full liquid-pill text-[#0B4F32] dark:text-gold-bright shrink-0 cursor-pointer"
                      title="Örnek cümleyi dinle"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredAffixes.length > visibleLimit && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 60)}
                className="liquid-pill px-5 py-2.5 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright cursor-pointer"
              >
                Daha Fazla Ek/Kök Göster ({filteredAffixes.length - visibleLimit} kaldı)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// EKRAN 11: GRAMER AKADEMİSİ (ÖZGÜN LG-01 – LG-50 + SİNEMA ÇEKMECESİ)
// Referanslar: Gamify your retention.jpg, Imagens de movimento.mp4, crafted by Needle.jpg
// ============================================================================
const GRAMMAR_STAGES = [
  {
    stage: 1,
    code: "01",
    shortTitle: "Temel",
    levels: "A1 & A1+",
    range: "LG-01 – LG-10",
    subtitle: "Dil Temeli ve İlk İfade Kalıpları",
  },
  {
    stage: 2,
    code: "02",
    shortTitle: "Gelişim",
    levels: "A2 & A2+",
    range: "LG-11 – LG-20",
    subtitle: "Geçmiş, Gelecek ve Bağlantılar",
  },
  {
    stage: 3,
    code: "03",
    shortTitle: "Bağımsız",
    levels: "B1 & B1+",
    range: "LG-21 – LG-30",
    subtitle: "Akıcı Anlatım ve Nüanslar",
  },
  {
    stage: 4,
    code: "04",
    shortTitle: "Üst Orta",
    levels: "B2 & B2+",
    range: "LG-31 – LG-40",
    subtitle: "Karmaşık Yapılar ve Doğal Akış",
  },
  {
    stage: 5,
    code: "05",
    shortTitle: "Ustalık",
    levels: "C1, C1+ & C2",
    range: "LG-41 – LG-50",
    subtitle: "Üslup, Vurgu ve Zarafet",
  },
] as const;

export function Screen11GrammarAcademy() {
  const {
    isAdmin,
    grammarTopics,
    grammarRules,
    grammarVideosEnabled,
    toggleGrammarKnown,
    toggleGrammarExcluded,
    speakEnglishText,
    openWordDictionary,
    setActiveScreen,
  } = useLingo();

  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [onlyExcluded, setOnlyExcluded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCode, setSelectedCode] = useState<string>("LG-15");
  const [openStages, setOpenStages] = useState<number[]>([2, 3]);

  // Kişisel oturum içi video çekmecesi görünümü (Site geneli görünürlük Admin tarafından grammar_topics üzerinden yönetilir)
  const [localAllVideosOpen, setLocalAllVideosOpen] = useState<boolean>(false);
  const [topicVideoOverride, setTopicVideoOverride] = useState<Record<string, boolean>>({});

  const activeTopic =
    grammarTopics.find((t) => t.code === selectedCode) || grammarTopics[0];
  const activeRule = grammarRules[activeTopic.code] || {
    known: false,
    excluded: false,
  };

  const canWatchActiveVideo =
    grammarVideosEnabled && activeTopic.youtubeVisible !== false;

  const isActiveVideoOpen =
    canWatchActiveVideo &&
    (topicVideoOverride[activeTopic.code] !== undefined
      ? topicVideoOverride[activeTopic.code]
      : localAllVideosOpen);

  const handleToggleGlobalVideos = () => {
    if (!grammarVideosEnabled) return;
    const next = !localAllVideosOpen;
    setLocalAllVideosOpen(next);
    setTopicVideoOverride({});
  };

  const handleToggleTopicVideo = (code: string) => {
    if (!canWatchActiveVideo) return;
    setTopicVideoOverride((prev) => {
      const current = prev[code] !== undefined ? prev[code] : localAllVideosOpen;
      return { ...prev, [code]: !current };
    });
  };

  // Genel Müfredat İstatistikleri (Kitap Stüdyosu ile Anlık Senkron)
  const { knownCount, excludedCount } = useMemo(() => {
    let known = 0;
    let excluded = 0;
    grammarTopics.forEach((t) => {
      const r = grammarRules[t.code];
      if (r?.known) known += 1;
      if (r?.excluded) excluded += 1;
    });
    return { knownCount: known, excludedCount: excluded };
  }, [grammarTopics, grammarRules]);

  // Aşama Bazlı İlerleme (5 Aşamalı Işıklı Yol Haritası İçin)
  const stageStats = useMemo(() => {
    return GRAMMAR_STAGES.map((st) => {
      const topics = grammarTopics.filter((t) => t.stage === st.stage);
      const known = topics.filter((t) => grammarRules[t.code]?.known).length;
      const excluded = topics.filter((t) => grammarRules[t.code]?.excluded).length;
      return {
        ...st,
        total: topics.length,
        known,
        excluded,
        completed: topics.length > 0 && known === topics.length,
      };
    });
  }, [grammarTopics, grammarRules]);

  // Filtrelenmiş Konular
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return grammarTopics.filter((t) => {
      const rule = grammarRules[t.code] || { known: false, excluded: false };
      if (selectedLevel !== "ALL" && t.level !== selectedLevel) return false;
      if (onlyExcluded && !rule.excluded) return false;
      if (
        q &&
        !t.code.toLowerCase().includes(q) &&
        !t.titleTr.toLowerCase().includes(q) &&
        !t.scopeTr.toLowerCase().includes(q) &&
        !t.level.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [grammarTopics, grammarRules, selectedLevel, onlyExcluded, searchQuery]);

  const toggleStageAccordion = (stageNum: number) => {
    setOpenStages((prev) =>
      prev.includes(stageNum)
        ? prev.filter((s) => s !== stageNum)
        : [...prev, stageNum]
    );
  };

  const focusStage = (stageNum: number) => {
    setSelectedLevel("ALL");
    setOnlyExcluded(false);
    setOpenStages((prev) => (prev.includes(stageNum) ? prev : [...prev, stageNum]));
    const firstTopic = grammarTopics.find((t) => t.stage === stageNum);
    if (firstTopic) {
      setSelectedCode(firstTopic.code);
    }
  };

  const activeIndex = grammarTopics.findIndex((t) => t.code === activeTopic.code);
  const prevTopic = activeIndex > 0 ? grammarTopics[activeIndex - 1] : null;
  const nextTopic =
    activeIndex >= 0 && activeIndex < grammarTopics.length - 1
      ? grammarTopics[activeIndex + 1]
      : null;

  const roadmapProgressPct = ((activeTopic.stage - 1) / 4) * 100;

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* =====================================================================
          ÜST CAM BAR: BAŞLIK + STÜDYO SENKRONU + TÜM DERS VİDEOLARI ANAHTARI
         ===================================================================== */}
      <section className="liquid-glass-elevated edge-flare-glass rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright">
              <GraduationCap className="w-4 h-4" />
              <span>Özgün Lingozera Müfredatı • 5 Aşama • LG-01 – LG-50</span>
            </div>
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
              Lingozera Gramer Akademisi
            </h1>
          </div>

          {/* Üst Cam Kontrol Kapsülleri: Senkron + Genel Video Göster/Gizle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Stüdyo Senkron Rozeti */}
            <button
              type="button"
              onClick={() => setActiveScreen(4)}
              title="Kitap Stüdyosu Adım 2 ile anlık senkronize — Stüdyo'ya git"
              className="liquid-pill min-h-[44px] px-3.5 py-2 rounded-2xl inline-flex items-center gap-2 text-xs font-extrabold text-[#0B4F32] dark:text-emerald-200 hover:scale-[1.01] transition cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
              <span>
                Bilinen: <strong>{knownCount}/50</strong> • Hariç:{" "}
                <strong className="text-rose-600 dark:text-rose-300">
                  {excludedCount}
                </strong>
              </span>
            </button>

            {/* KİŞİSEL SIVI CAM ANAHTAR: Yalnızca yönetici site genelinde videolara izin verdiğinde görünür */}
            {grammarVideosEnabled ? (
              <div className="liquid-pill min-h-[44px] px-3.5 py-1.5 rounded-2xl border border-gold/45 inline-flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Clapperboard className="w-4 h-4 text-[#9A6B10] dark:text-gold-bright shrink-0" />
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#13221B] dark:text-white">
                      Video Çekmeceleri
                    </p>
                    <p className="text-[10px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                      {localAllVideosOpen ? "Açık" : "Gizli (Ferah Mod)"}
                    </p>
                  </div>
                </div>
                <AcademyLiquidSwitch
                  checked={localAllVideosOpen}
                  onChange={handleToggleGlobalVideos}
                  variant="gold"
                  ariaLabel="Ders video çekmecelerini göster veya gizle"
                />
              </div>
            ) : isAdmin ? (
              <button
                type="button"
                onClick={() => setActiveScreen(13)}
                className="liquid-pill min-h-[44px] px-3.5 py-2 rounded-2xl border border-amber-400/55 text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright cursor-pointer"
              >
                Admin: Videolar Ziyaretçilere Gizli
              </button>
            ) : null}
          </div>
        </div>

        {/* ===================================================================
            5 AŞAMALI IŞIKLI YOL HARİTASI (Gamify your retention.jpg)
           =================================================================== */}
        <div className="pt-2">
          <div className="relative">
            {/* Yatay Işıklı Enerji Hattı */}
            <div className="pointer-events-none absolute top-[22px] sm:top-[24px] left-[8%] right-[8%] h-[6px] rounded-full studio-energy-track overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(8, roadmapProgressPct)}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                className="h-full rounded-full studio-energy-beam"
              />
            </div>

            {/* 5 Aşama Düğümü */}
            <div className="relative z-10 grid grid-cols-5 gap-1.5 sm:gap-3">
              {stageStats.map((st) => {
                const isActive = activeTopic.stage === st.stage;
                const isDone = st.completed;

                return (
                  <button
                    key={st.stage}
                    type="button"
                    onClick={() => focusStage(st.stage)}
                    className="group flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer"
                  >
                    <motion.div
                      animate={{
                        scale: isActive ? 1.08 : 1,
                        y: isActive ? -2 : 0,
                      }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-extrabold text-xs sm:text-sm transition-all ${
                        isActive
                          ? "studio-step-node-active text-[#FFFDF5]"
                          : isDone
                          ? "studio-step-node-done text-white"
                          : "studio-step-node-idle text-[#4A5550] dark:text-[#B4D0C2] group-hover:border-gold/65 group-hover:text-[#0B4F32] dark:group-hover:text-gold-bright"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-1.5 rounded-[20px] border border-gold/55 dark:border-gold-bright/55 animate-pulse"
                        />
                      )}
                      {isDone ? (
                        <Check className="w-5 h-5 text-[#FEF08A]" strokeWidth={2.8} />
                      ) : (
                        <span>{st.code}</span>
                      )}
                      <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded-full bg-[#FAF7F0] dark:bg-[#072A1B] border border-gold/50 text-[9px] font-black text-[#0B4F32] dark:text-gold-bright leading-none">
                        {st.known}/{st.total}
                      </span>
                    </motion.div>

                    <div className="text-center pt-1">
                      <p
                        className={`text-[11px] sm:text-xs font-extrabold leading-tight ${
                          isActive
                            ? "text-[#0B4F32] dark:text-gold-bright"
                            : "text-[#3D4B44] dark:text-[#B4D0C2]"
                        }`}
                      >
                        {st.shortTitle}
                      </p>
                      <p className="text-[10px] font-bold text-[#6A7570] dark:text-[#8FB09F] hidden sm:block">
                        {st.levels}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ARAMA VE SEVİYE FİLTRESİ ŞERİDİ
         ===================================================================== */}
      <section className="liquid-glass rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Gramer kodu (LG-26), konu adı veya kural ara..."
              className="liquid-input w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl text-xs sm:text-sm text-[#13221B] dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5550] dark:text-[#B4D0C2]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyExcluded((v) => !v)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 ${
              onlyExcluded
                ? "bg-gradient-to-r from-[#9F1239] to-[#E11D48] text-white border-rose-300 shadow-md"
                : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
            }`}
          >
            <Ban className="w-3.5 h-3.5" />
            <span>Sadece Hariç Tutulanlar ({excludedCount})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedLevel("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              selectedLevel === "ALL"
                ? "vocab-target-capsule"
                : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
            }`}
          >
            Tümü (50)
          </button>
          {ALL_CEFR_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                selectedLevel === lvl
                  ? "vocab-target-capsule"
                  : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          ANA 2 SÜTUNLU ÇALIŞMA SAHNESİ (5 SOL AKORDEON + 7 SAĞ KONU & SİNEMA)
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* SOL SÜTUN (5): 5 AŞAMALI YAY ANİMASYONLU CAM AKORDEON (Imagens de movimento.mp4) */}
        <div className="lg:col-span-5 space-y-2.5 lg:max-h-[780px] lg:overflow-y-auto lg:pr-1">
          {GRAMMAR_STAGES.map((st) => {
            const stageTopics = filteredTopics.filter((t) => t.stage === st.stage);
            if (stageTopics.length === 0) return null;

            const isSearchingOrFiltering =
              searchQuery.trim().length > 0 ||
              selectedLevel !== "ALL" ||
              onlyExcluded;
            const isOpen = isSearchingOrFiltering || openStages.includes(st.stage);
            const stageKnownCount = stageTopics.filter(
              (t) => grammarRules[t.code]?.known
            ).length;

            return (
              <div
                key={st.stage}
                className="liquid-glass rounded-2xl overflow-hidden"
              >
                {/* Akordeon Başlığı */}
                <button
                  type="button"
                  onClick={() => toggleStageAccordion(st.stage)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-[#0B4F32]/5 dark:hover:bg-white/5 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="crystal-badge w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B4F32] to-[#117349] dark:from-gold/30 dark:to-gold/15 border border-gold/55 text-[#FEF08A] dark:text-gold-bright font-black text-xs flex items-center justify-center shrink-0">
                      {st.code}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-serif font-bold text-sm text-[#13221B] dark:text-white truncate">
                          {st.shortTitle} ({st.levels})
                        </p>
                      </div>
                      <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2] truncate">
                        {st.range} • {stageKnownCount}/{stageTopics.length} Bilinen
                      </p>
                    </div>
                  </div>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="w-7 h-7 rounded-xl liquid-pill flex items-center justify-center text-[#0B4F32] dark:text-gold-bright shrink-0"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.span>
                </button>

                {/* Akordeon İçeriği — Yumuşak Yay Animasyonu */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 space-y-2 border-t border-[#C89B2B]/18 dark:border-gold/15">
                        {stageTopics.map((topic) => {
                          const isSelected = topic.code === activeTopic.code;
                          const rule = grammarRules[topic.code] || {
                            known: false,
                            excluded: false,
                          };

                          return (
                            <div
                              key={topic.code}
                              onClick={() => setSelectedCode(topic.code)}
                              className={`cursor-pointer rounded-2xl p-3 border transition-all space-y-2.5 ${
                                isSelected
                                  ? "bg-gradient-to-br from-[#0B4F32]/12 via-white/85 to-[#FEF3C7]/45 dark:from-emerald-500/20 dark:via-[#0E432C]/85 dark:to-gold/15 border-gold shadow-[0_10px_24px_-10px_rgba(11,79,50,0.28)]"
                                  : "bg-white/60 dark:bg-[#072C1C]/62 border-[#C89B2B]/20 dark:border-gold/15 hover:border-gold/55"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-md bg-[#0B4F32] text-[#FEF08A] dark:bg-gold-bright dark:text-[#072A1B] text-[10px] font-black">
                                      {topic.code}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-[#0B4F32]/10 dark:bg-emerald-400/15 text-[#0B4F32] dark:text-emerald-200 text-[10px] font-extrabold">
                                      {topic.level}
                                    </span>
                                    {rule.excluded && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-rose-600/15 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold">
                                        Hariç
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-bold text-xs sm:text-sm text-[#13221B] dark:text-white mt-1 leading-snug">
                                    {topic.titleTr}
                                  </p>
                                </div>
                              </div>

                              {/* 3B Sıvı Cam Biliyorum / Hariç Tut Anahtarları */}
                              <div
                                className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#C89B2B]/15 dark:border-gold/12"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                  <AcademyLiquidSwitch
                                    checked={rule.known}
                                    onChange={() => toggleGrammarKnown(topic.code)}
                                    variant="emerald"
                                    size="sm"
                                    ariaLabel={`${topic.code} konusunu biliyorum`}
                                  />
                                  <span
                                    className={`text-[11px] font-extrabold ${
                                      rule.known
                                        ? "text-[#0B4F32] dark:text-emerald-300"
                                        : "text-[#4A5550] dark:text-[#9AB9A8]"
                                    }`}
                                  >
                                    Biliyorum
                                  </span>
                                </label>

                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                  <span
                                    className={`text-[11px] font-extrabold ${
                                      rule.excluded
                                        ? "text-rose-700 dark:text-rose-300"
                                        : "text-[#4A5550] dark:text-[#9AB9A8]"
                                    }`}
                                  >
                                    Hariç Tut
                                  </span>
                                  <AcademyLiquidSwitch
                                    checked={rule.excluded}
                                    onChange={() => toggleGrammarExcluded(topic.code)}
                                    variant="exclude"
                                    size="sm"
                                    ariaLabel={`${topic.code} konusunu hikâyeden hariç tut`}
                                  />
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {filteredTopics.length === 0 && (
            <div className="liquid-glass rounded-2xl p-6 text-center space-y-1.5">
              <p className="font-serif font-bold text-base text-[#13221B] dark:text-white">
                Eşleşen gramer konusu yok
              </p>
              <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                Filtreleri sıfırlayarak 50 konunun tamamını görebilirsiniz.
              </p>
            </div>
          )}
        </div>

        {/* SAĞ SÜTUN (7): FERAH DERS NOTLARI + TEK TUŞLA ALTIN SİNEMA ÇEKMECESİ */}
        <div className="lg:col-span-7 liquid-glass-elevated rounded-3xl p-5 sm:p-7 space-y-5">
          {/* Konu Başlığı & 3B Sıvı Cam Biliyorum / Hariç Tut Anahtarları */}
          <div className="space-y-4 pb-4 border-b border-[#C89B2B]/25 dark:border-gold/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-pill text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright">
                <Layers className="w-3.5 h-3.5" />
                <span>{activeTopic.stageTitle}</span>
              </span>
              <span className="crystal-badge px-3 py-1 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#117349] dark:from-gold-bright dark:to-[#F4D97B] text-[#FEF08A] dark:text-[#072A1B] text-xs font-black border border-gold/55">
                {activeTopic.code} • {activeTopic.level}
              </span>
            </div>

            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white leading-tight">
              {activeTopic.titleTr}
            </h2>

            {/* 3B Sıvı Cam Kontrol Kartları (Biliyorum + Hikâyeye Ekleme / Hariç Tut) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className={`rounded-2xl p-3 border flex items-center justify-between gap-3 transition ${
                  activeRule.known
                    ? "vocab-known-glass"
                    : "liquid-glass border-[#C89B2B]/25"
                }`}
              >
                <div>
                  <p className="text-xs font-extrabold text-[#13221B] dark:text-white">
                    Bu Konuyu Biliyorum
                  </p>
                  <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                    {activeRule.known
                      ? "Hakimiyet listenizde işaretli"
                      : "Henüz öğreniliyor"}
                  </p>
                </div>
                <AcademyLiquidSwitch
                  checked={activeRule.known}
                  onChange={() => toggleGrammarKnown(activeTopic.code)}
                  variant="emerald"
                  ariaLabel={`${activeTopic.code} konusunu biliyorum`}
                />
              </div>

              <div
                className={`rounded-2xl p-3 border flex items-center justify-between gap-3 transition ${
                  activeRule.excluded
                    ? "bg-rose-50/90 dark:bg-rose-950/40 border-rose-400/60"
                    : "liquid-glass border-[#C89B2B]/25"
                }`}
              >
                <div>
                  <p className="text-xs font-extrabold text-[#13221B] dark:text-white">
                    Hikâyeye Ekleme (Hariç Tut)
                  </p>
                  <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                    {activeRule.excluded
                      ? "Stüdyo bu yapıyı üretmez"
                      : "Hikâyelerde serbestçe geçer"}
                  </p>
                </div>
                <AcademyLiquidSwitch
                  checked={activeRule.excluded}
                  onChange={() => toggleGrammarExcluded(activeTopic.code)}
                  variant="exclude"
                  ariaLabel={`${activeTopic.code} konusunu hikâyeye ekleme`}
                />
              </div>
            </div>

            {/* KRİTİK ÖZELLİK: Işıklı Sıvı Cam "🎬 Ders Videosunu Göster / Gizle" Düğmesi (Yalnızca Admin izin verdiğinde aktif) */}
            {canWatchActiveVideo && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleToggleTopicVideo(activeTopic.code)}
                  className={`min-h-[46px] px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2.5 transition-all cursor-pointer border ${
                    isActiveVideoOpen
                      ? "bg-gradient-to-r from-[#0B4F32] via-[#107248] to-[#0B4F32] text-[#FEF08A] border-gold/80 shadow-[0_12px_28px_-6px_rgba(16,185,129,0.45),0_0_20px_-4px_rgba(226,193,90,0.42),inset_0_1.5px_1px_rgba(255,255,255,0.45)]"
                      : "liquid-pill text-[#0B4F32] dark:text-gold-bright border-gold/55 hover:scale-[1.01] shadow-[0_10px_24px_-8px_rgba(200,155,43,0.34)]"
                  }`}
                >
                  <span className="text-base leading-none">🎬</span>
                  <span>
                    {isActiveVideoOpen
                      ? "Ders Videosunu Gizle"
                      : "Ders Videosunu Göster"}
                  </span>
                  {isActiveVideoOpen ? (
                    <EyeOff className="w-4 h-4 shrink-0" />
                  ) : (
                    <Eye className="w-4 h-4 shrink-0" />
                  )}
                </button>

                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  {isActiveVideoOpen
                    ? "Sinema çekmecesi açık • Ücretsiz Plan (0 TL)"
                    : "Video gizli — Ders notları tam boy ferah görünümde"}
                </span>
              </div>
            )}
          </div>

          {/* ALTIN ÇERÇEVELİ SİNEMA ÇEKMECESİ (Sadece Açıkken Yumuşak Yay Animasyonuyla Kayar) */}
          <AnimatePresence initial={false}>
            {isActiveVideoOpen && (
              <motion.div
                key={`cinema-drawer-${activeTopic.code}`}
                initial={{ height: 0, opacity: 0, scale: 0.98 }}
                animate={{ height: "auto", opacity: 1, scale: 1 }}
                exit={{ height: 0, opacity: 0, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="overflow-hidden"
              >
                <div className="cinema-drawer-frame rounded-3xl p-3 sm:p-4 space-y-3 mb-1">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] shadow-[0_0_10px_#FACC15]" />
                      <span className="text-xs font-extrabold text-[#FEF08A] truncate">
                        Lingozera Sinema Dersi • {activeTopic.code} ({activeTopic.level})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTopicVideo(activeTopic.code)}
                      className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-bold text-[#FAF7F0] inline-flex items-center gap-1 transition cursor-pointer shrink-0"
                    >
                      <EyeOff className="w-3 h-3" />
                      <span>Kapat</span>
                    </button>
                  </div>

                  <div className="aspect-video w-full overflow-hidden rounded-2xl border border-gold/55 bg-[#041810] shadow-inner">
                    <iframe
                      src={activeTopic.youtubeUrl}
                      title={`Lingozera ${activeTopic.code} Ders Videosu`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FERAH KONU ANLATIM NOTLARI (VİDEO GİZLİYKEN TAM BOY ODAKLI OKUMA) */}
          <div className="space-y-4">
            {/* 1. Odak & Kapsam */}
            <div className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                Odak &amp; Kapsam
              </p>
              <p className="text-sm sm:text-base font-medium text-[#13221B] dark:text-[#FAF7F0] leading-relaxed">
                {activeTopic.scopeTr}
              </p>
            </div>

            {/* 2. Yapı Formülü — Altın Mücevher Cam Kartı */}
            <div className="jewel-glass-box rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#FFFBEB]/92 via-[#FEF3C7]/75 to-[#FDE68A]/55 dark:from-[#2B250D]/78 dark:via-[#1C2A17]/82 dark:to-[#123926]/85 border border-[#C89B2B]/55 dark:border-gold-bright/45 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
                <span>✦</span>
                <span>Yapı Formülü</span>
              </p>
              <p className="font-mono font-extrabold text-sm sm:text-base text-[#13221B] dark:text-[#FFFDF5] leading-relaxed">
                {activeTopic.formula}
              </p>
            </div>

            {/* 3. Hikâye Bağlamında Örnek Cümle (Tıklanabilir Kelimeler + Sesli Dinle) */}
            <div className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B4F32] dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Hikâye Bağlamında Örnek Cümle</span>
                </span>
                <button
                  type="button"
                  onClick={() => speakEnglishText(activeTopic.exampleEn, 0.92)}
                  className="liquid-pill px-3 py-1.5 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Sesli Dinle</span>
                </button>
              </div>

              <p className="font-serif text-lg sm:text-xl font-bold text-[#13221B] dark:text-white leading-relaxed">
                {activeTopic.exampleEn.split(" ").map((token, idx) => {
                  const clean = token.replace(/[^a-zA-Z'-]/g, "");
                  return (
                    <React.Fragment key={`${activeTopic.code}-w-${idx}`}>
                      <button
                        type="button"
                        onClick={() =>
                          clean &&
                          openWordDictionary(
                            clean,
                            activeTopic.exampleEn,
                            activeTopic.exampleTr
                          )
                        }
                        className="hover:text-[#0B4F32] dark:hover:text-gold-bright hover:underline decoration-gold/70 underline-offset-4 transition cursor-pointer"
                        title="Breeze sözlükte incele"
                      >
                        {token}
                      </button>{" "}
                    </React.Fragment>
                  );
                })}
              </p>

              <p className="text-xs sm:text-sm text-[#4A5550] dark:text-[#B4D0C2] leading-relaxed">
                {activeTopic.exampleTr}
              </p>
              <p className="text-[11px] text-[#6A7570] dark:text-[#8FB09F]">
                İpucu: Cümledeki herhangi bir İngilizce kelimeye tıklayarak Breeze sözlük kartını açabilirsiniz.
              </p>
            </div>

            {/* 4. Lingozera Öğretmen Notu — Sol Kenarı Dikey Işıklı Cam Kart (FitMind AI.png) */}
            <div className="relative overflow-hidden liquid-glass rounded-2xl p-4 sm:p-5 pl-6 border-emerald-500/35 dark:border-emerald-400/35">
              <span
                aria-hidden="true"
                className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full bg-gradient-to-b from-[#10B981] via-[#E2C15A] to-[#0B4F32] shadow-[0_0_14px_rgba(16,185,129,0.65)]"
              />
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B4F32] dark:text-emerald-300">
                    Lingozera Öğretmen İpucu
                  </p>
                  <p className="text-xs sm:text-sm text-[#13221B] dark:text-[#FAF7F0] leading-relaxed">
                    {activeTopic.tipTr}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Alt Önceki / Sonraki Konu Hızlı Gezinme */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#C89B2B]/20 dark:border-gold/18">
            <button
              type="button"
              disabled={!prevTopic}
              onClick={() => {
                if (!prevTopic) return;
                setSelectedCode(prevTopic.code);
                setOpenStages((prev) =>
                  prev.includes(prevTopic.stage) ? prev : [...prev, prevTopic.stage]
                );
              }}
              className="liquid-pill min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright" />
              <span>{prevTopic ? prevTopic.code : "İlk Konu"}</span>
            </button>

            <span className="text-[11px] font-extrabold text-[#4A5550] dark:text-[#B4D0C2]">
              Konu {activeIndex + 1} / {grammarTopics.length}
            </span>

            <button
              type="button"
              disabled={!nextTopic}
              onClick={() => {
                if (!nextTopic) return;
                setSelectedCode(nextTopic.code);
                setOpenStages((prev) =>
                  prev.includes(nextTopic.stage) ? prev : [...prev, nextTopic.stage]
                );
              }}
              className="liquid-pill min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#13221B] dark:text-white inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{nextTopic ? nextTopic.code : "Son Konu"}</span>
              <ChevronRight className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
