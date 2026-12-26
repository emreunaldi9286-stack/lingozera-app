"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Clock,
  FileText,
  Headphones,
  Image as ImageIcon,
  Layers,
  Lock,
  Mic,
  MicOff,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { ScreenId, useLingo } from "@/context/LingoContext";
import { LingozeraCrest } from "@/components/LingozeraCrest";
import { RawWordItem } from "@/data/booksAndDictionary";
import { CefrSubLevel } from "@/data/grammarData";
import { queryWordsMaster } from "@/lib/supabase/wordsQuery";

// ============================================================================
// YARDIMCI 1: YAĞ GİBİ CANLI SAYAN RAKAM (Живой график и счётчик)
// Kaydırıcı oynadıkça sıfıra dönmeden önceki değerden yeni hedefe akar
// ============================================================================
function SmoothCounter({
  value,
  durationMs = 360,
  prefix = "",
  suffix = "",
}: {
  value: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
}) {
  const [display, setDisplay] = useState<number>(value);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevValueRef.current;
    const endVal = value;
    if (startVal === endVal) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      prevValueRef.current = value;
    };
  }, [value, durationMs]);

  return (
    <span className="tabular-nums">
      {prefix}
      {Math.round(display).toLocaleString("tr-TR")}
      {suffix}
    </span>
  );
}

// ============================================================================
// YARDIMCI 2: 3 BOYUTLU SIVI CAM ANAHTAR (SWITCH — crafted by Needle.jpg)
// "Biliyorum" (Zümrüt Kristali) ve "Hikâyeye Ekleme / Hariç Tut" (Yakut Cam)
// ============================================================================
function StudioLiquidSwitch({
  checked,
  onChange,
  variant,
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  variant: "emerald" | "exclude";
  ariaLabel: string;
}) {
  const activeTrackClass =
    variant === "emerald"
      ? "bg-gradient-to-r from-[#0B4F32] via-[#107A4D] to-[#10B981] border-gold/70 shadow-[0_6px_18px_-4px_rgba(16,185,129,0.58),inset_0_1.5px_1px_rgba(255,255,255,0.48)]"
      : "bg-gradient-to-r from-[#9F1239] via-[#E11D48] to-[#F59E0B] border-rose-300/75 dark:border-rose-400/70 shadow-[0_6px_18px_-4px_rgba(225,29,72,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.45)]";

  const dotClass =
    variant === "emerald"
      ? "bg-emerald-600 shadow-[0_0_7px_#10B981]"
      : "bg-rose-600 shadow-[0_0_7px_#F43F5E]";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-all duration-300 border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 ${
        checked
          ? activeTrackClass
          : "bg-[#E9E2D2]/92 dark:bg-[#052115]/92 border-[#C89B2B]/34 dark:border-[#E2C15A]/24 shadow-[inset_0_2px_5px_rgba(11,79,50,0.16)] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`h-6 w-6 rounded-full flex items-center justify-center ${
          checked
            ? "ml-auto bg-gradient-to-b from-white via-[#FFFBEB] to-[#FDE68A] shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
            : "mr-auto bg-gradient-to-b from-white to-[#F0EAE0] dark:from-[#1B5C3F] dark:to-[#0E3825] shadow-[0_2px_6px_rgba(0,0,0,0.24)]"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full transition-colors ${
            checked ? dotClass : "bg-[#9A9488] dark:bg-emerald-300/40"
          }`}
        />
      </motion.span>
    </button>
  );
}

// ============================================================================
// 1. ORTAK STÜDYO ADIM ÇUBUĞU (FÜTÜRİSTİK ENERJİ HATTI — Gamify your retention.jpg)
// Ekran 3, 4, 5 ve 6'nın en üstünde ortak görünür
// ============================================================================
function StudioStepper({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { setActiveScreen } = useLingo();
  const steps: {
    num: 1 | 2 | 3 | 4;
    code: string;
    screen: ScreenId;
    label: string;
    shortLabel: string;
  }[] = [
    { num: 1, code: "01", screen: 3, label: "Seviye & Süre", shortLabel: "Seviye" },
    { num: 2, code: "02", screen: 4, label: "Kelime & Gramer", shortLabel: "Kelime" },
    { num: 3, code: "03", screen: 5, label: "Konu & Görsel", shortLabel: "Konu" },
    { num: 4, code: "04", screen: 6, label: "Onay", shortLabel: "Onay" },
  ];

  const beamProgressPercent = ((step - 1) / (steps.length - 1)) * 100;

  return (
    <div className="liquid-glass-elevated rounded-3xl px-3 sm:px-6 py-4 sm:py-5 overflow-hidden">
      {/* Üst Kristal Işık Yansıması */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-gold/70 dark:via-gold-bright/80 to-transparent"
      />

      <div className="relative">
        {/* Yatay Enerji Hattı Kanalı (Düğüm 01 merkezinden 04 merkezine) */}
        <div
          aria-hidden="true"
          className="studio-energy-track absolute top-[21px] sm:top-[23px] left-[12.5%] right-[12.5%] h-[6px] rounded-full overflow-hidden"
        >
          <motion.div
            initial={false}
            animate={{ width: `${beamProgressPercent}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            className="studio-energy-beam relative h-full rounded-full"
          >
            {/* Enerji Hattı Ön Uç Parıltısı */}
            {step > 1 && (
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#FFFBEB] shadow-[0_0_12px_3px_#FACC15]" />
            )}
          </motion.div>
        </div>

        {/* 4 Işıklı Cam Düğüm */}
        <div className="relative z-10 grid grid-cols-4 gap-1 sm:gap-2">
          {steps.map((s) => {
            const active = s.num === step;
            const done = s.num < step;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setActiveScreen(s.screen)}
                className="group flex flex-col items-center gap-2 focus:outline-none min-h-[54px]"
              >
                {/* Işıklı Cam Düğüm Küresi */}
                <motion.div
                  animate={{
                    scale: active ? 1.08 : 1,
                    y: active ? -2 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-extrabold text-xs sm:text-sm transition-all ${
                    active
                      ? "studio-step-node-active text-[#FFFDF5]"
                      : done
                      ? "studio-step-node-done text-white"
                      : "studio-step-node-idle text-[#4A5550] dark:text-[#B4D0C2] group-hover:border-gold/60 group-hover:text-emerald-brand dark:group-hover:text-gold-bright"
                  }`}
                >
                  {/* Aktif Adım Dış Nefes Halesi */}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1.5 rounded-[20px] border border-gold/55 dark:border-gold-bright/55 animate-pulse"
                    />
                  )}

                  {done ? (
                    <Check className="w-5 h-5 text-[#FEF08A] drop-shadow" strokeWidth={2.8} />
                  ) : (
                    <span className="tracking-tight">{s.code}</span>
                  )}

                  {/* Tamamlanan Düğüm Köşe Kodu */}
                  {done && (
                    <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-[#FAF7F0] dark:bg-[#072A1B] text-emerald-brand dark:text-gold-bright border border-gold/55 shadow-sm leading-none">
                      {s.code}
                    </span>
                  )}
                </motion.div>

                {/* Adım Etiketi */}
                <div className="text-center px-0.5">
                  <p
                    className={`text-[11px] sm:text-xs font-extrabold leading-tight transition-colors ${
                      active
                        ? "text-emerald-brand dark:text-gold-bright"
                        : done
                        ? "text-[#13221B] dark:text-[#FAF7F0]"
                        : "text-[#57635D] dark:text-[#8FB3A2] group-hover:text-[#13221B] dark:group-hover:text-white"
                    }`}
                  >
                    <span className="hidden sm:inline">{s.label}</span>
                    <span className="sm:hidden">{s.shortLabel}</span>
                  </p>
                  {active && (
                    <motion.span
                      layoutId="studioStepperActiveBar"
                      className="mt-1 mx-auto block h-[3px] w-7 sm:w-10 rounded-full bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A] dark:from-[#34D399] dark:to-[#FACC15] shadow-[0_0_8px_rgba(200,155,43,0.55)]"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 3: KİTAP STÜDYOSU — ADIM 1 (SEVİYE & SÜRE)
// ============================================================================
const MAIN_CEFR_CARDS: {
  level: CefrSubLevel;
  titleTr: string;
  hintTr: string;
}[] = [
  { level: "A1", titleTr: "Başlangıç", hintTr: "İlk 500 kelime" },
  { level: "A2", titleTr: "Temel", hintTr: "Günlük diyalog" },
  { level: "B1", titleTr: "Orta", hintTr: "Bağımsız okuma" },
  { level: "B2", titleTr: "İleri Orta", hintTr: "Akıcı anlatım" },
  { level: "C1", titleTr: "İleri", hintTr: "Akademik derinlik" },
  { level: "C2", titleTr: "Ustalık", hintTr: "Edebi nüanslar" },
];

const BRIDGE_CEFR_CARDS: {
  level: CefrSubLevel;
  titleTr: string;
  hintTr: string;
}[] = [
  { level: "A1+", titleTr: "Temel Geçiş", hintTr: "A1 → A2 köprüsü" },
  { level: "A2+", titleTr: "Akıcı Temel", hintTr: "A2 → B1 köprüsü" },
  { level: "B1+", titleTr: "Üst-Orta Köprü", hintTr: "B1 → B2 köprüsü" },
  { level: "B2+", titleTr: "Akademik Köprü", hintTr: "B2 → C1 köprüsü" },
  { level: "C1+", titleTr: "Ustalık Köprüsü", hintTr: "C1 → C2 köprüsü" },
];

const ALL_LEVEL_META: Record<CefrSubLevel, string> = {
  A1: "Başlangıç",
  "A1+": "Temel Geçiş",
  A2: "Temel",
  "A2+": "Akıcı Temel",
  B1: "Orta",
  "B1+": "Üst-Orta Köprü",
  B2: "İleri Orta",
  "B2+": "Akademik Köprü",
  C1: "İleri",
  "C1+": "Ustalık Köprüsü",
  C2: "Ustalık",
};

export function Screen3StudioStep1() {
  const { studio, updateStudio, estimatedAudioMinutes, setActiveScreen } = useLingo();
  const [sliderFocused, setSliderFocused] = useState(false);

  const estimatedWords =
    studio.sliderMode === "pages"
      ? studio.targetPages * 185
      : studio.targetMinutes * 110;

  // Aktif okuma + sözlük/öbek inceleme tahmini süresi
  const estimatedReadingMinutes = Math.max(4, Math.round(estimatedWords / 135));

  const isPagesMode = studio.sliderMode === "pages";
  const sliderMin = isPagesMode ? 4 : 5;
  const sliderMax = isPagesMode ? 24 : 45;
  const sliderStep = isPagesMode ? 2 : 5;
  const sliderValue = isPagesMode ? studio.targetPages : studio.targetMinutes;
  const sliderRatio = Math.min(
    1,
    Math.max(0, (sliderValue - sliderMin) / (sliderMax - sliderMin))
  );

  // Canlı grafik eğrisi için dinamik yükseklik (Живой график и счётчик)
  const curvePeakY = Math.round(44 - sliderRatio * 28);
  const curveMidY = Math.round(52 - sliderRatio * 18);
  const curveEndY = Math.round(38 - sliderRatio * 26);

  const paceTag = isPagesMode
    ? studio.targetPages <= 6
      ? "Hızlı Kısa Öykü"
      : studio.targetPages <= 14
      ? "Bölümlü İdeal Hikâye"
      : "Tam Uzunlukta Kitap"
    : studio.targetMinutes <= 10
    ? "Kahve Molası Seansı"
    : studio.targetMinutes <= 25
    ? "1 Pomodoro Odak Seansı"
    : "Derin Okuma Maratonu";

  const renderLevelCard = (
    item: { level: CefrSubLevel; titleTr: string; hintTr: string },
    isBridge: boolean
  ) => {
    const active = studio.level === item.level;
    return (
      <motion.button
        key={item.level}
        type="button"
        onClick={() => updateStudio({ level: item.level })}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        animate={{
          y: active ? -4 : 0,
          scale: active ? 1.02 : 1,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
        className={`relative overflow-hidden rounded-2xl p-3 text-left transition-all cursor-pointer min-h-[78px] flex flex-col justify-between ${
          active
            ? "bg-gradient-to-br from-[#0B4F32] via-[#0F6943] to-[#083B25] dark:from-[#167F54] dark:via-[#0E5939] dark:to-[#083421] text-white border-[1.5px] border-[#E2C15A] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.48),0_14px_28px_-8px_rgba(11,79,50,0.45),0_0_22px_-3px_rgba(226,193,90,0.48)]"
            : "liquid-glass text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/60 dark:hover:border-gold-bright/50"
        }`}
      >
        {/* Seçili Kart Üst Altın-Zümrüt Parlama Şeridi */}
        {active && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#FEF08A] to-transparent"
          />
        )}

        <div className="flex items-center justify-between gap-1">
          <span
            className={`font-serif font-extrabold text-lg sm:text-xl leading-none tracking-tight ${
              active
                ? "text-[#FEF08A]"
                : isBridge
                ? "text-[#9A6B10] dark:text-[#E2C15A]"
                : "text-[#0B4F32] dark:text-[#34D399]"
            }`}
          >
            {item.level}
          </span>
          {active ? (
            <span className="w-5 h-5 rounded-full bg-[#FEF08A]/25 border border-[#FEF08A]/80 flex items-center justify-center shadow-[0_0_10px_rgba(250,204,21,0.55)]">
              <Check className="w-3 h-3 text-[#FEF08A]" strokeWidth={3} />
            </span>
          ) : (
            <span
              className={`w-2 h-2 rounded-full ${
                isBridge
                  ? "bg-gold/45 dark:bg-gold-bright/40"
                  : "bg-emerald-brand/30 dark:bg-emerald-400/35"
              }`}
            />
          )}
        </div>

        <div className="mt-2">
          <p
            className={`text-xs font-bold leading-snug truncate ${
              active ? "text-white" : "text-[#13221B] dark:text-[#FAF7F0]"
            }`}
          >
            {item.titleTr}
          </p>
          <p
            className={`text-[10px] leading-tight truncate mt-0.5 ${
              active
                ? "text-emerald-100/90"
                : "text-[#4A5550] dark:text-[#B4D0C2]"
            }`}
          >
            {item.hintTr}
          </p>
        </div>
      </motion.button>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kişisel Kitap Stüdyosu • Adım 1 / 4</span>
          </p>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white mt-0.5">
            Seviye ve Çalışma Süresini Belirleyin
          </h1>
        </div>

        <div className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-pill text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
          <span>
            Seçili: {studio.level} • {ALL_LEVEL_META[studio.level]}
          </span>
        </div>
      </div>

      <StudioStepper step={1} />

      {/* 1. BÖLÜM: 6 ANA CEFR + 5 ARA SEVİYE SIVI CAM KARTLARI */}
      <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Hikâye Dil Seviyesi (6 Ana + 5 Ara Seviye)
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              Metin cümle uzunluğu, kelime yoğunluğu ve doğal konuşma ritmi bu seviyeye göre ayarlanır.
            </p>
          </div>
          <span className="self-start sm:self-auto crystal-badge px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#FEF5D4] to-[#FBE6A2] dark:from-gold/25 dark:to-gold/15 text-amber-950 dark:text-gold-bright text-xs font-extrabold border border-gold/55 shadow-sm">
            Hedef Seviye: {studio.level}
          </span>
        </div>

        {/* 6 Ana Seviye (A1 – C2) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B4F32] dark:text-emerald-300">
              Ana Seviyeler (A1 – C2)
            </span>
            <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
              6 Temel CEFR Basamağı
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {MAIN_CEFR_CARDS.map((item) => renderLevelCard(item, false))}
          </div>
        </div>

        {/* 5 Ara Seviye (A1+ – C1+) */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
              Ara Seviyeler (A1+ – C1+)
            </span>
            <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
              5 Yumuşak Geçiş Köprüsü
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {BRIDGE_CEFR_CARDS.map((item) => renderLevelCard(item, true))}
          </div>
        </div>
      </section>

      {/* 2. BÖLÜM: SIVI IŞIKLI KALIN CAM KAYDIRICI (Music Player App Design & Black and light purple app icons.jpg) */}
      <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Kitap Uzunluğu & Süre Planlayıcı
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              İster hedef sayfa sayısına ister günlük çalışma dakikanıza göre ayarlayın.
            </p>
          </div>

          {/* Kayar Cam Sekme (Sayfa Sayısı <-> Çalışma Süresi) */}
          <div className="relative inline-flex p-1 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/85 border border-gold/30 shadow-[inset_0_2px_5px_rgba(11,79,50,0.08)] self-start sm:self-auto">
            {[
              { id: "pages" as const, label: "Hedef Sayfa Sayısı", icon: BookOpen },
              { id: "minutes" as const, label: "Çalışma Süresi (dk)", icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = studio.sliderMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateStudio({ sliderMode: tab.id })}
                  className={`relative z-10 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? "text-white dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studioStep1SliderModePill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#117349] dark:from-[#E2C15A] dark:to-[#F6DB7B] shadow-[0_6px_16px_-4px_rgba(11,79,50,0.45)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Seçili Değer Başlığı */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif font-extrabold text-3xl sm:text-4xl text-[#0B4F32] dark:text-gold-bright leading-none">
              <SmoothCounter
                value={sliderValue}
                suffix={isPagesMode ? " Sayfa" : " Dakika"}
              />
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-brand/10 dark:bg-emerald-400/15 text-[#0B4F32] dark:text-emerald-300 border border-emerald-brand/20 dark:border-emerald-400/30">
              {paceTag}
            </span>
          </div>
          <span className="text-xs font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
            {isPagesMode
              ? `≈ ${studio.targetMinutes} dk odak oturumu`
              : `≈ ${studio.targetPages} sayfalık kitap`}
          </span>
        </div>

        {/* KALIN BUZLU CAM KAPSÜL + SIVI IŞIK DOLGU + PARLAYAN KÜRE BAŞLIK */}
        <div className="pt-1 pb-2">
          <div className="liquid-slider-capsule flex items-center select-none">
            {/* Arka Plan İnce Ölçek Noktaları */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 flex justify-between"
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <span
                  key={idx}
                  className="w-1 h-1 rounded-full bg-[#0B4F32]/20 dark:bg-white/15"
                />
              ))}
            </div>

            {/* Sıvı Zümrüt-Altın Işık Dolgusu */}
            <div
              className="liquid-slider-fill transition-[width] duration-150 ease-out"
              style={{
                width: `calc(34px + (100% - 34px) * ${sliderRatio})`,
              }}
            >
              <span className="liquid-charge-shimmer" />
            </div>

            {/* Parlayan 3B Küre Başlık */}
            <div
              aria-hidden="true"
              className={`liquid-slider-orb pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-transform duration-150 ${
                sliderFocused ? "scale-110" : "scale-100"
              }`}
              style={{
                left: `calc(22px + (100% - 44px) * ${sliderRatio})`,
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_10px_2px_#FFFFFF]" />
            </div>

            {/* Tam Erişilebilir Yerel Kaydırıcı Katmanı */}
            <input
              type="range"
              aria-label={isPagesMode ? "Hedef Sayfa Sayısı" : "Hedef Çalışma Süresi"}
              min={sliderMin}
              max={sliderMax}
              step={sliderStep}
              value={sliderValue}
              onFocus={() => setSliderFocused(true)}
              onBlur={() => setSliderFocused(false)}
              onPointerDown={() => setSliderFocused(true)}
              onPointerUp={() => setSliderFocused(false)}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (isPagesMode) {
                  updateStudio({
                    targetPages: v,
                    targetMinutes: Math.max(5, Math.round(v * 1.75)),
                  });
                } else {
                  updateStudio({
                    targetMinutes: v,
                    targetPages: Math.max(4, Math.round(v / 1.75)),
                  });
                }
              }}
              className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          {/* Alt Ölçek Etiketleri & Tek Tık Hızlı Cam Kapsüller */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3.5">
            {(isPagesMode
              ? [
                  { val: 4, label: "4 Sayfa • Hızlı" },
                  { val: 8, label: "8 Sayfa • Dengeli" },
                  { val: 12, label: "12 Sayfa • Bölümlü" },
                  { val: 18, label: "18 Sayfa • Uzun" },
                  { val: 24, label: "24 Sayfa • Tam" },
                ]
              : [
                  { val: 5, label: "5 dk • Mini" },
                  { val: 15, label: "15 dk • Seri" },
                  { val: 25, label: "25 dk • Pomodoro" },
                  { val: 35, label: "35 dk • Odak" },
                  { val: 45, label: "45 dk • Derin" },
                ]
            ).map((preset) => {
              const selected = sliderValue === preset.val;
              return (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() =>
                    isPagesMode
                      ? updateStudio({
                          targetPages: preset.val,
                          targetMinutes: Math.max(5, Math.round(preset.val * 1.75)),
                        })
                      : updateStudio({
                          targetMinutes: preset.val,
                          targetPages: Math.max(4, Math.round(preset.val / 1.75)),
                        })
                  }
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    selected
                      ? "vocab-target-capsule"
                      : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. BÖLÜM: CANLI SAYAN TAHMİN PANELİ (Живой график и счётчик) */}
      <section className="traveling-light-frame">
        <div className="traveling-light-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Canlı Stüdyo Tahmin Motoru</span>
              </p>
              <h3 className="font-serif font-bold text-lg text-[#13221B] dark:text-white mt-0.5">
                Ses, Kelime ve Okuma Süresi Hesabı
              </h3>
            </div>

            {/* Canlı Dalgalanan Işıklı Eğri + Pulse Dot (Живой график и счётчик) */}
            <div className="w-full sm:w-52 h-14 rounded-2xl liquid-glass px-3 py-1.5 flex items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 180 56"
                className="w-full h-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="liveStudioCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0B4F32" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#E2C15A" />
                  </linearGradient>
                  <linearGradient id="liveStudioAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <motion.path
                  animate={{
                    d: `M 6 48 Q 48 ${curveMidY}, 92 ${curvePeakY} T 168 ${curveEndY} L 168 54 L 6 54 Z`,
                  }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  fill="url(#liveStudioAreaGrad)"
                />
                <motion.path
                  animate={{
                    d: `M 6 48 Q 48 ${curveMidY}, 92 ${curvePeakY} T 168 ${curveEndY}`,
                  }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  fill="none"
                  stroke="url(#liveStudioCurveGrad)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <motion.circle
                  animate={{ cy: curveEndY }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  cx="168"
                  r="7"
                  fill="#FACC15"
                  fillOpacity="0.26"
                />
                <motion.circle
                  animate={{ cy: curveEndY }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  cx="168"
                  r="3.8"
                  fill="#FEF08A"
                  stroke="#0B4F32"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          </div>

          {/* 3 Canlı Sayan Metrik Kartı */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* 1. Sesli Kitap Süresi */}
            <div className="liquid-glass rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  Sesli Kitap Süresi
                </span>
                <span className="w-7 h-7 rounded-xl bg-emerald-brand/10 dark:bg-emerald-400/15 flex items-center justify-center text-[#0B4F32] dark:text-emerald-300">
                  <Headphones className="w-4 h-4" />
                </span>
              </div>
              <p className="font-serif font-extrabold text-2xl sm:text-3xl text-[#0B4F32] dark:text-gold-bright">
                <SmoothCounter value={estimatedAudioMinutes} prefix="~" suffix=" dk" />
              </p>
              <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                Öbek vurgulu stüdyo anlatımı
              </p>
            </div>

            {/* 2. Hedef Kelime Sayısı */}
            <div className="liquid-glass rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  Hedef Kelime Sayısı
                </span>
                <span className="w-7 h-7 rounded-xl bg-gold/15 dark:bg-gold/20 flex items-center justify-center text-[#9A6B10] dark:text-gold-bright">
                  <Layers className="w-4 h-4" />
                </span>
              </div>
              <p className="font-serif font-extrabold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
                <SmoothCounter value={estimatedWords} prefix="~" />
              </p>
              <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                Toplam hikâye kelime hacmi
              </p>
            </div>

            {/* 3. Okuma Süresi */}
            <div className="liquid-glass rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                  Okuma Süresi
                </span>
                <span className="w-7 h-7 rounded-xl bg-emerald-known/12 dark:bg-emerald-400/15 flex items-center justify-center text-emerald-known dark:text-emerald-300">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <p className="font-serif font-extrabold text-2xl sm:text-3xl text-emerald-known dark:text-emerald-300">
                <SmoothCounter value={estimatedReadingMinutes} prefix="~" suffix=" dk" />
              </p>
              <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                Sözlük & çeviri dahil okuma
              </p>
            </div>
          </div>

          {/* Anlaşılır Girdi Bilgi Şeridi */}
          <div className="rounded-2xl bg-emerald-brand/6 dark:bg-emerald-400/10 border border-emerald-brand/15 dark:border-emerald-400/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0B4F32] dark:text-emerald-300 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Anlaşılır Girdi (i+1) Dengesi: %95 Bilinen + %5 Yeni Hedef</span>
            </span>
            <span className="font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
              Seviye {studio.level} • {studio.targetPages} Sayfa
            </span>
          </div>
        </div>
      </section>

      {/* İleri Aksiyon Barı */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => setActiveScreen(4)}
          className="glow-cta-capsule cursor-pointer"
        >
          <span className="glow-cta-inner px-6 py-3.5 text-sm font-extrabold inline-flex items-center gap-2">
            <span>Adım 2: Kelime & Gramer Seçimine Geç</span>
            <ArrowRight className="w-4 h-4 text-gold-bright" />
          </span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 4: KİTAP STÜDYOSU — ADIM 2 (KELİME & GRAMER KİŞİSELLEŞTİRMESİ)
// ============================================================================
type StudioVocabTab = "oxford" | "rank" | "phrasal" | "affix" | "saved";

const RANK_BANDS = [
  {
    id: "band-1",
    label: "Rank 1 – 1.000",
    subtitle: "A1 – A2 Günlük Çekirdek Kelimeler",
    min: 1,
    max: 1000,
  },
  {
    id: "band-2",
    label: "Rank 1.001 – 2.500",
    subtitle: "A2+ – B1 Akıcı İletişim Kelimeleri",
    min: 1001,
    max: 2500,
  },
  {
    id: "band-3",
    label: "Rank 2.501 – 4.000",
    subtitle: "B1+ – B2 Orta-İleri Kelime Köprüsü",
    min: 2501,
    max: 4000,
  },
  {
    id: "band-4",
    label: "Rank 4.001 – 6.600",
    subtitle: "B2+ – C1 Akademik & Uzmanlık Seviyesi",
    min: 4001,
    max: 6600,
  },
];

const AFFIX_TYPE_LABELS: Record<string, string> = {
  prefix: "Önek",
  suffix: "Sonek",
  root: "Kök",
  combo: "Birleşik",
};

export function Screen4StudioStep2() {
  const {
    studio,
    updateStudio,
    wordStatuses,
    grammarTopics,
    grammarRules,
    toggleGrammarKnown,
    toggleGrammarExcluded,
    setActiveScreen,
    phrasalVerbsMaster,
    affixesMaster,
    totalMasterWordsCount,
    savedWordItems,
    registerWordMeta,
  } = useLingo();

  // Kelime Seçici Durumları
  const [vocabTab, setVocabTab] = useState<StudioVocabTab>("oxford");
  const [oxfordSearch, setOxfordSearch] = useState("");
  const [debouncedOxfordSearch, setDebouncedOxfordSearch] = useState("");
  const [oxfordLevelFilter, setOxfordLevelFilter] = useState<string>("ALL");
  const [studioOxfordRows, setStudioOxfordRows] = useState<RawWordItem[]>([]);
  const [studioOxfordPage, setStudioOxfordPage] = useState<number>(0);
  const [studioOxfordTotal, setStudioOxfordTotal] = useState<number>(totalMasterWordsCount);
  const [studioOxfordHasMore, setStudioOxfordHasMore] = useState<boolean>(false);

  const [expandedRankBandId, setExpandedRankBandId] = useState<string>("band-2");
  const [rankBandWords, setRankBandWords] = useState<RawWordItem[]>([]);
  const [phrasalSearch, setPhrasalSearch] = useState("");
  const [showAllPhrasalGroups, setShowAllPhrasalGroups] = useState(false);

  const [affixTypeFilter, setAffixTypeFilter] = useState<string>("ALL");
  const [affixSearch, setAffixSearch] = useState("");
  const [showAllAffixes, setShowAllAffixes] = useState(false);

  const [savedShowKnownAlso, setSavedShowKnownAlso] = useState(false);

  // Gramer Filtresi Durumları
  const [grammarSearch, setGrammarSearch] = useState("");
  const [grammarLevelFilter, setGrammarLevelFilter] = useState<string>("ALL");
  const [grammarOnlyExcluded, setGrammarOnlyExcluded] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedOxfordSearch(oxfordSearch.trim()), 240);
    return () => window.clearTimeout(t);
  }, [oxfordSearch]);

  // Oxford sekmesi için akıllı sayfalamalı Supabase words_master sorgusu (36 kayıt/sayfa)
  useEffect(() => {
    if (vocabTab !== "oxford") return;
    let cancelled = false;
    setStudioOxfordPage(0);
    void queryWordsMaster({
      page: 0,
      pageSize: 36,
      search: debouncedOxfordSearch,
      levelBand: oxfordLevelFilter,
    }).then((res) => {
      if (cancelled) return;
      setStudioOxfordRows(res.items);
      setStudioOxfordTotal(res.totalCount);
      setStudioOxfordHasMore(res.hasMore);
      registerWordMeta(res.items);
    });
    return () => {
      cancelled = true;
    };
  }, [vocabTab, debouncedOxfordSearch, oxfordLevelFilter, registerWordMeta]);

  // Rank Grupları sekmesinde açık bandın ilk 48 kelimesini Supabase'den çek
  useEffect(() => {
    if (vocabTab !== "rank" || !expandedRankBandId) return;
    const band = RANK_BANDS.find((b) => b.id === expandedRankBandId);
    if (!band) return;
    let cancelled = false;
    void queryWordsMaster({
      page: 0,
      pageSize: 48,
      rankMin: band.min,
      rankMax: band.max,
    }).then((res) => {
      if (cancelled) return;
      setRankBandWords(res.items);
      registerWordMeta(res.items);
    });
    return () => {
      cancelled = true;
    };
  }, [vocabTab, expandedRankBandId, registerWordMeta]);

  const loadMoreStudioOxford = async () => {
    if (!studioOxfordHasMore) return;
    const nextPage = studioOxfordPage + 1;
    const res = await queryWordsMaster({
      page: nextPage,
      pageSize: 36,
      search: debouncedOxfordSearch,
      levelBand: oxfordLevelFilter,
    });
    setStudioOxfordRows((prev) => {
      const seen = new Set(prev.map((x) => x.id));
      const merged = [...prev];
      res.items.forEach((it) => {
        if (!seen.has(it.id)) merged.push(it);
      });
      return merged;
    });
    setStudioOxfordPage(nextPage);
    setStudioOxfordHasMore(res.hasMore);
    registerWordMeta(res.items);
  };

  // Seçim Yardımcıları
  const selectedWordSet = useMemo(
    () => new Set(studio.selectedWords.map((w) => w.toLowerCase())),
    [studio.selectedWords]
  );

  const isWordSelected = (word: string) => selectedWordSet.has(word.toLowerCase());
  const isWordKnown = (word: string) =>
    wordStatuses[word.toLowerCase().trim()] === "known";

  const toggleWordInStudio = (word: string) => {
    const lower = word.toLowerCase();
    const exists = studio.selectedWords.some((w) => w.toLowerCase() === lower);
    updateStudio({
      selectedWords: exists
        ? studio.selectedWords.filter((w) => w.toLowerCase() !== lower)
        : [...studio.selectedWords, word],
    });
  };

  const addWordsBatch = (words: string[]) => {
    const existingLower = new Set(studio.selectedWords.map((w) => w.toLowerCase()));
    const merged = [...studio.selectedWords];
    words.forEach((w) => {
      if (!existingLower.has(w.toLowerCase())) {
        existingLower.add(w.toLowerCase());
        merged.push(w);
      }
    });
    updateStudio({ selectedWords: merged });
  };

  const removeWordsBatch = (words: string[]) => {
    const removeSet = new Set(words.map((w) => w.toLowerCase()));
    updateStudio({
      selectedWords: studio.selectedWords.filter(
        (w) => !removeSet.has(w.toLowerCase())
      ),
    });
  };

  const togglePhrasalGroup = (groupCode: string) => {
    const exists = studio.selectedPhrasalGroups.includes(groupCode);
    updateStudio({
      selectedPhrasalGroups: exists
        ? studio.selectedPhrasalGroups.filter((g) => g !== groupCode)
        : [...studio.selectedPhrasalGroups, groupCode],
    });
  };

  // Canlı Verilerden Türetilen Listeler
  const oxfordWordLookup = useMemo(() => {
    const map = new Map<string, RawWordItem>();
    [...savedWordItems, ...studioOxfordRows, ...rankBandWords].forEach((item) =>
      map.set(item.word.toLowerCase(), item)
    );
    return map;
  }, [savedWordItems, studioOxfordRows, rankBandWords]);

  const filteredOxfordWords = studioOxfordRows;
  const visibleOxfordWords = studioOxfordRows;

  // Tüm 38 Phrasal Verb Grubu (Canlı Supabase 230 satır)
  const allPhrasalGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        group: string;
        groupNum: number;
        level: CefrSubLevel;
        items: typeof phrasalVerbsMaster;
      }
    >();
    phrasalVerbsMaster.forEach((pv) => {
      if (!map.has(pv.group)) {
        map.set(pv.group, {
          group: pv.group,
          groupNum: pv.groupNum,
          level: pv.level,
          items: [],
        });
      }
      map.get(pv.group)!.items.push(pv);
    });
    return Array.from(map.values()).sort((a, b) => a.groupNum - b.groupNum);
  }, [phrasalVerbsMaster]);

  const filteredPhrasalGroups = useMemo(() => {
    const q = phrasalSearch.trim().toLowerCase();
    if (!q) return allPhrasalGroups;
    return allPhrasalGroups.filter(
      (grp) =>
        grp.group.toLowerCase().includes(q) ||
        grp.items.some(
          (pv) =>
            pv.verb.toLowerCase().includes(q) ||
            pv.meaningTr.toLowerCase().includes(q)
        )
    );
  }, [allPhrasalGroups, phrasalSearch]);

  const visiblePhrasalGroups =
    showAllPhrasalGroups || phrasalSearch.trim().length > 0
      ? filteredPhrasalGroups
      : filteredPhrasalGroups.slice(0, 12);

  // Canlı Ek / Kök Listesi (Supabase 208 kayıt)
  const filteredAffixes = useMemo(() => {
    const q = affixSearch.trim().toLowerCase();
    return affixesMaster.filter((a) => {
      const matchType = affixTypeFilter === "ALL" || a.type === affixTypeFilter;
      const matchQuery =
        !q ||
        a.affix.toLowerCase().includes(q) ||
        a.meaningTr.toLowerCase().includes(q) ||
        a.examples.some((ex) => ex.toLowerCase().includes(q));
      return matchType && matchQuery;
    });
  }, [affixesMaster, affixTypeFilter, affixSearch]);

  const visibleAffixes =
    showAllAffixes || affixSearch.trim().length > 0
      ? filteredAffixes
      : filteredAffixes.slice(0, 16);

  // Kayıtlı (Saved) ve Bilinen Kelimeler
  const savedWordsList = useMemo(
    () =>
      Object.entries(wordStatuses)
        .filter(([, st]) => st === "learning")
        .map(([w]) => w),
    [wordStatuses]
  );

  const knownWordsList = useMemo(
    () =>
      Object.entries(wordStatuses)
        .filter(([, st]) => st === "known")
        .map(([w]) => w)
        .slice(0, 40),
    [wordStatuses]
  );

  // Gramer Arama & Filtreleme (LG-01 – LG-50)
  const filteredGrammar = useMemo(() => {
    const q = grammarSearch.trim().toLowerCase();
    return grammarTopics.filter((g) => {
      const rule = grammarRules[g.code] || { known: false, excluded: false };
      const matchLevel =
        grammarLevelFilter === "ALL" || g.level.startsWith(grammarLevelFilter);
      const matchExcluded = !grammarOnlyExcluded || rule.excluded;
      const matchSearch =
        !q ||
        g.code.toLowerCase().includes(q) ||
        g.titleTr.toLowerCase().includes(q) ||
        g.scopeTr.toLowerCase().includes(q) ||
        g.level.toLowerCase().includes(q);
      return matchLevel && matchExcluded && matchSearch;
    });
  }, [
    grammarTopics,
    grammarRules,
    grammarLevelFilter,
    grammarOnlyExcluded,
    grammarSearch,
  ]);

  const excludedCount = useMemo(
    () => Object.values(grammarRules).filter((r) => r.excluded).length,
    [grammarRules]
  );

  const knownGrammarCount = useMemo(
    () => Object.values(grammarRules).filter((r) => r.known).length,
    [grammarRules]
  );

  const VOCAB_TABS: { id: StudioVocabTab; label: string; count: string }[] = [
    {
      id: "oxford",
      label: "Oxford 3000–5000",
      count: `${totalMasterWordsCount.toLocaleString("tr-TR")}`,
    },
    { id: "rank", label: "Rank Grupları", count: "4 Bant" },
    {
      id: "phrasal",
      label: "Phrasal Verbs (38 Grup)",
      count: `${phrasalVerbsMaster.length}`,
    },
    { id: "affix", label: "Ek/Kök", count: `${affixesMaster.length}` },
    {
      id: "saved",
      label: "Kayıtlı Kelimelerim (Saved)",
      count: `${savedWordsList.length}`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-28 md:pb-8">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kişisel Kitap Stüdyosu • Adım 2 / 4</span>
          </p>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white mt-0.5">
            Kelime ve Gramer Kişiselleştirmesi
          </h1>
        </div>

        {/* Renk Kodu Göstergesi */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="vocab-known-glass px-2.5 py-1 rounded-full inline-flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>Bilinen Kelime</span>
          </span>
          <span className="vocab-target-capsule px-2.5 py-1 rounded-full inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#FEF08A]" />
            <span>Hikâye Hedef Kelimesi</span>
          </span>
        </div>
      </div>

      <StudioStepper step={2} />

      {/* ====================================================================
          BÖLÜM A: KAYAR CAM SEKMELİ KELİME SEÇİCİ (Интерактивный график)
         ==================================================================== */}
      <section className="liquid-glass-elevated rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Hikâyeye Dahil Edilecek Hedef Kelimeler
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              Hem toplu grup hâlinde hem de tek tek tıklayarak hedef kelimelerinizi seçin.
            </p>
          </div>

          <div className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full vocab-target-capsule text-xs font-extrabold">
            <span>{studio.selectedWords.length} Hedef Kelime</span>
            {studio.selectedPhrasalGroups.length > 0 && (
              <>
                <span className="opacity-50">•</span>
                <span className="text-[#FEF08A]">
                  {studio.selectedPhrasalGroups.length} Phrasal Grup
                </span>
              </>
            )}
          </div>
        </div>

        {/* 5 KAYAR CAM SEKME (layoutId cam yastık yağ gibi kayar) */}
        <div className="p-1.5 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 shadow-[inset_0_2px_6px_rgba(11,79,50,0.08)] overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {VOCAB_TABS.map((t) => {
              const active = vocabTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVocabTab(t.id)}
                  className={`relative z-10 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-white dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studioStep2VocabTabCushion"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] via-[#0F6C45] to-[#117A4E] dark:from-[#E2C15A] dark:via-[#F3D572] dark:to-[#FDE047] shadow-[0_8px_20px_-6px_rgba(11,79,50,0.5),inset_0_1.5px_0_rgba(255,255,255,0.4)]"
                    />
                  )}
                  <span>{t.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? "bg-white/20 dark:bg-[#072A1B]/18 text-white dark:text-[#072A1B]"
                        : "bg-black/5 dark:bg-white/10 text-[#4A5550] dark:text-[#B4D0C2]"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Seçilen Hedef Kelimeler Canlı Tepsisi */}
        {studio.selectedWords.length > 0 && (
          <div className="rounded-2xl liquid-glass px-3.5 py-2.5 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright shrink-0">
              Seçili ({studio.selectedWords.length}):
            </span>
            <div className="flex items-center gap-1.5 min-w-0">
              {studio.selectedWords.slice(0, 14).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => toggleWordInStudio(w)}
                  title="Hikâyeden çıkar"
                  className="vocab-target-capsule px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 shrink-0 hover:opacity-90 transition cursor-pointer"
                >
                  <span>{w}</span>
                  <X className="w-3 h-3 opacity-80" />
                </button>
              ))}
              {studio.selectedWords.length > 14 && (
                <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] shrink-0 px-1">
                  +{studio.selectedWords.length - 14} daha
                </span>
              )}
            </div>
          </div>
        )}

        {/* SEKME İÇERİKLERİ */}
        <AnimatePresence mode="wait">
          {/* SEKME 1: OXFORD 3000–5000 */}
          {vocabTab === "oxford" && (
            <motion.div
              key="tab-oxford"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex flex-col md:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#4A5550] dark:text-gold-bright/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={oxfordSearch}
                    onChange={(e) => setOxfordSearch(e.target.value)}
                    placeholder="Oxford kelimesi, Türkçe anlam veya rank ara... (örn: breeze, 1200)"
                    className="liquid-input w-full h-11 rounded-2xl pl-10 pr-9 text-xs sm:text-sm text-[#13221B] dark:text-white placeholder:text-[#6B7670] dark:placeholder:text-[#8EB1A0]"
                  />
                  {oxfordSearch && (
                    <button
                      type="button"
                      onClick={() => setOxfordSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {["ALL", "A1", "A2", "B1", "B2", "C1"].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setOxfordLevelFilter(lv)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        oxfordLevelFilter === lv
                          ? "vocab-target-capsule"
                          : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                      }`}
                    >
                      {lv === "ALL" ? "Tümü" : lv}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addWordsBatch(filteredOxfordWords.slice(0, 6).map((w) => w.word))
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-gradient-to-b from-[#FEF5D4] to-[#FBE6A2] dark:from-gold/25 dark:to-gold/15 border border-gold/55 text-amber-950 dark:text-gold-bright text-xs font-extrabold inline-flex items-center gap-1 hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>İlk 6&apos;yı Ekle</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-[310px] overflow-y-auto pr-1">
                {visibleOxfordWords.map((w) => {
                  const picked = isWordSelected(w.word);
                  const known = isWordKnown(w.word);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => toggleWordInStudio(w.word)}
                      className={`p-3 rounded-2xl text-left transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                        picked
                          ? "vocab-target-capsule"
                          : known
                          ? "vocab-known-glass hover:border-emerald-500/70"
                          : "liquid-glass text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-extrabold text-xs sm:text-sm leading-tight truncate">
                          {w.emoji} {w.word}
                        </span>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                            picked
                              ? "bg-white/20 text-[#FEF08A]"
                              : known
                              ? "bg-emerald-600/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-200"
                              : "bg-black/5 dark:bg-white/10 text-[#4A5550] dark:text-[#B4D0C2]"
                          }`}
                        >
                          {w.level}
                        </span>
                      </div>

                      <p
                        className={`text-[11px] truncate ${
                          picked
                            ? "text-emerald-50/95"
                            : known
                            ? "text-emerald-900/85 dark:text-emerald-100/85"
                            : "text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        {w.meaningsTr[0]}
                      </p>

                      <div className="flex items-center justify-between pt-0.5">
                        <span
                          className={`text-[10px] font-bold ${
                            picked
                              ? "text-[#FEF08A]"
                              : "opacity-75"
                          }`}
                        >
                          #{w.rank} • {w.source}
                        </span>
                        {picked ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#FEF08A]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Seçili</span>
                          </span>
                        ) : known ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold">
                            <Check className="w-3 h-3" />
                            <span>Bilinen</span>
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {studioOxfordHasMore && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => void loadMoreStudioOxford()}
                    className="liquid-pill px-4 py-2 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>
                      Daha Fazla Göster (
                      {Math.max(0, studioOxfordTotal - studioOxfordRows.length).toLocaleString("tr-TR")}{" "}
                      kaldı)
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* SEKME 2: RANK GRUPLARI */}
          {vocabTab === "rank" && (
            <motion.div
              key="tab-rank"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3"
            >
              {RANK_BANDS.map((band) => {
                const isExpanded = expandedRankBandId === band.id;
                const bandWords = isExpanded ? rankBandWords : [];
                const knownInBand = bandWords.filter((w) => isWordKnown(w.word)).length;
                const selectedInBand = bandWords.filter((w) =>
                  isWordSelected(w.word)
                ).length;
                const batchTargetWords = bandWords.slice(0, 10).map((w) => w.word);
                const allBatchPicked =
                  batchTargetWords.length > 0 &&
                  batchTargetWords.every((w) => isWordSelected(w));

                return (
                  <div
                    key={band.id}
                    className="liquid-glass rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif font-bold text-base text-[#13221B] dark:text-white">
                            {band.label}
                          </h3>
                          {isExpanded && (
                            <span className="vocab-known-glass px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                              {knownInBand} Bilinen
                            </span>
                          )}
                          {selectedInBand > 0 && (
                            <span className="vocab-target-capsule px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                              {selectedInBand} Seçili
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                          {band.subtitle} • Canlı Supabase frekans bandı
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isExpanded && batchTargetWords.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              allBatchPicked
                                ? removeWordsBatch(batchTargetWords)
                                : addWordsBatch(batchTargetWords)
                            }
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                              allBatchPicked
                                ? "vocab-target-capsule"
                                : "liquid-pill text-[#0B4F32] dark:text-gold-bright hover:border-gold/70"
                            }`}
                          >
                            {allBatchPicked
                              ? "✓ Gruptan 10 Kelime Seçili"
                              : "+ Gruptan 10 Kelime Ekle"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRankBandId(isExpanded ? "" : band.id)
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-xl liquid-pill text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isExpanded ? "Gizle" : "Tek Tek Seç"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-gold/20 max-h-44 overflow-y-auto pr-1">
                        {bandWords.map((w) => {
                          const picked = isWordSelected(w.word);
                          const known = isWordKnown(w.word);
                          return (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => toggleWordInStudio(w.word)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                                picked
                                  ? "vocab-target-capsule"
                                  : known
                                  ? "vocab-known-glass"
                                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/60"
                              }`}
                            >
                              <span>{w.word}</span>
                              <span className="text-[10px] opacity-75">#{w.rank}</span>
                              {picked && <Check className="w-3 h-3 text-[#FEF08A]" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* SEKME 3: PHRASAL VERBS (38 GRUP — 230 GERÇEK PHRASAL VERB) */}
          {vocabTab === "phrasal" && (
            <motion.div
              key="tab-phrasal"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#4A5550] dark:text-gold-bright/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={phrasalSearch}
                    onChange={(e) => setPhrasalSearch(e.target.value)}
                    placeholder="38 grupta phrasal verb veya Türkçe anlam ara... (örn: buckle up, 3/38)"
                    className="liquid-input w-full h-11 rounded-2xl pl-10 pr-9 text-xs sm:text-sm text-[#13221B] dark:text-white placeholder:text-[#6B7670] dark:placeholder:text-[#8EB1A0]"
                  />
                  {phrasalSearch && (
                    <button
                      type="button"
                      onClick={() => setPhrasalSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5550] dark:text-[#B4D0C2]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <span className="text-xs font-bold text-[#4A5550] dark:text-[#B4D0C2] px-1">
                  {filteredPhrasalGroups.length} / 38 Grup •{" "}
                  <strong className="text-[#0B4F32] dark:text-gold-bright">
                    {studio.selectedPhrasalGroups.length} grup seçili
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {visiblePhrasalGroups.map((grp) => {
                  const groupSelected = studio.selectedPhrasalGroups.includes(grp.group);
                  return (
                    <div
                      key={grp.group}
                      className={`rounded-2xl p-3.5 transition-all space-y-2.5 ${
                        groupSelected
                          ? "bg-gradient-to-br from-[#0B4F32]/14 via-[#10B981]/10 to-[#E2C15A]/15 dark:from-[#10784C]/35 dark:to-[#E2C15A]/18 border-[1.5px] border-gold/70 shadow-[0_10px_24px_-10px_rgba(11,79,50,0.3)]"
                          : "liquid-glass"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#0B4F32]/12 dark:bg-gold/20 text-[#0B4F32] dark:text-gold-bright text-xs font-extrabold">
                            Grup {grp.group}
                          </span>
                          <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                            {grp.level} • {grp.items.length} ifade
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => togglePhrasalGroup(grp.group)}
                          className={`px-3 py-1 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer ${
                            groupSelected
                              ? "vocab-target-capsule"
                              : "liquid-pill text-[#0B4F32] dark:text-gold-bright hover:border-gold/70"
                          }`}
                        >
                          {groupSelected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#FEF08A]" />
                              <span>Grup Seçili</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Grubu Seç</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Tek Tek Phrasal Verb Seçim Kapsülleri */}
                      <div className="flex flex-wrap gap-1.5">
                        {grp.items.map((pv) => {
                          const picked = isWordSelected(pv.verb);
                          const known = isWordKnown(pv.verb);
                          return (
                            <button
                              key={pv.id}
                              type="button"
                              onClick={() => toggleWordInStudio(pv.verb)}
                              title={`${pv.verb}: ${pv.meaningTr}`}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                                picked
                                  ? "vocab-target-capsule"
                                  : known
                                  ? "vocab-known-glass"
                                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/60"
                              }`}
                            >
                              <span>{pv.verb}</span>
                              {picked && <Check className="w-3 h-3 text-[#FEF08A]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredPhrasalGroups.length > 12 && !phrasalSearch.trim() && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllPhrasalGroups((v) => !v)}
                    className="liquid-pill px-4 py-2 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {showAllPhrasalGroups ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>İlk 12 Grubu Göster</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Tüm 38 Phrasal Verb Grubunu Göster</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* SEKME 4: EK / KÖK (REAL_AFFIXES — 163 KAYIT) */}
          {vocabTab === "affix" && (
            <motion.div
              key="tab-affix"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex flex-col md:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#4A5550] dark:text-gold-bright/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={affixSearch}
                    onChange={(e) => setAffixSearch(e.target.value)}
                    placeholder="Önek, sonek, kök veya örnek kelime ara... (örn: PRE-, -ABLE, predict)"
                    className="liquid-input w-full h-11 rounded-2xl pl-10 pr-9 text-xs sm:text-sm text-[#13221B] dark:text-white placeholder:text-[#6B7670] dark:placeholder:text-[#8EB1A0]"
                  />
                  {affixSearch && (
                    <button
                      type="button"
                      onClick={() => setAffixSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5550] dark:text-[#B4D0C2]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "ALL", label: "Tümü" },
                    { id: "prefix", label: "Önek" },
                    { id: "suffix", label: "Sonek" },
                    { id: "root", label: "Kök" },
                    { id: "combo", label: "Birleşik" },
                  ].map((ft) => (
                    <button
                      key={ft.id}
                      type="button"
                      onClick={() => setAffixTypeFilter(ft.id)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        affixTypeFilter === ft.id
                          ? "vocab-target-capsule"
                          : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
                      }`}
                    >
                      {ft.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {visibleAffixes.map((af) => {
                  const allExamplesPicked =
                    af.examples.length > 0 &&
                    af.examples.every((ex) => isWordSelected(ex));
                  return (
                    <div
                      key={af.id}
                      className="liquid-glass rounded-2xl p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-extrabold text-base text-[#0B4F32] dark:text-gold-bright">
                              {af.affix}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gold/15 dark:bg-gold/20 text-[#9A6B10] dark:text-gold-bright border border-gold/35">
                              {AFFIX_TYPE_LABELS[af.type] || af.type}
                            </span>
                          </div>
                          <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
                            {af.meaningTr}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            allExamplesPicked
                              ? removeWordsBatch(af.examples)
                              : addWordsBatch(af.examples)
                          }
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                            allExamplesPicked
                              ? "vocab-target-capsule"
                              : "liquid-pill text-[#0B4F32] dark:text-gold-bright"
                          }`}
                        >
                          {allExamplesPicked ? "✓ Tümü Seçili" : "+ Tümünü Ekle"}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {af.examples.map((ex) => {
                          const picked = isWordSelected(ex);
                          const known = isWordKnown(ex);
                          return (
                            <button
                              key={ex}
                              type="button"
                              onClick={() => toggleWordInStudio(ex)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                                picked
                                  ? "vocab-target-capsule"
                                  : known
                                  ? "vocab-known-glass"
                                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/60"
                              }`}
                            >
                              <span>{ex}</span>
                              {picked && <Check className="w-3 h-3 text-[#FEF08A]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredAffixes.length > 16 && !affixSearch.trim() && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllAffixes((v) => !v)}
                    className="liquid-pill px-4 py-2 rounded-full text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {showAllAffixes ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Daha Az Göster</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Tüm Ek ve Kökleri Göster ({filteredAffixes.length})</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* SEKME 5: KAYITLI KELİMELERİM (SAVED) */}
          {vocabTab === "saved" && (
            <motion.div
              key="tab-saved"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  Okurken kaydettiğiniz{" "}
                  <strong className="text-[#13221B] dark:text-white">
                    {savedWordsList.length} kelime
                  </strong>{" "}
                  yeni hikâyenize doğal bağlamla yerleştirilebilir.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addWordsBatch(savedWordsList)}
                    className="px-3.5 py-1.5 rounded-full vocab-target-capsule text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#FEF08A]" />
                    <span>Tüm Kayıtlıları Ekle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavedShowKnownAlso((v) => !v)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      savedShowKnownAlso
                        ? "vocab-known-glass"
                        : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2]"
                    }`}
                  >
                    {savedShowKnownAlso
                      ? "✓ Bilinen Yeşil Havuz Açık"
                      : "Bilinen Kelimelerimi de Gör"}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1">
                {savedWordsList.map((word) => {
                  const picked = isWordSelected(word);
                  const meta = oxfordWordLookup.get(word.toLowerCase());
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => toggleWordInStudio(word)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                        picked
                          ? "vocab-target-capsule"
                          : "bg-gradient-to-b from-[#FEF5D4]/90 to-[#FBE8AE]/75 dark:from-gold/25 dark:to-gold/12 border border-gold/55 text-amber-950 dark:text-gold-bright shadow-sm"
                      }`}
                    >
                      <span>{picked ? "✓" : "+"}</span>
                      <span>{word}</span>
                      {meta && (
                        <span className="text-[10px] opacity-80 font-semibold">
                          • {meta.meaningsTr[0]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {savedShowKnownAlso && (
                <div className="pt-3 border-t border-gold/20 space-y-2">
                  <p className="text-[11px] font-extrabold text-emerald-known dark:text-emerald-300">
                    Bilinen (Yeşil) Kelime Havuzunuzdan Örnekler (Temel Metni Oluşturur):
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {knownWordsList.map((w) => {
                      const picked = isWordSelected(w);
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => toggleWordInStudio(w)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                            picked ? "vocab-target-capsule" : "vocab-known-glass"
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>{w}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ====================================================================
          BÖLÜM B: GRAMER FİLTRESİ — 3B SIVI CAM ANAHTARLAR (LG-01 – LG-50)
          Referans: crafted by Needle.jpg
         ==================================================================== */}
      <section className="liquid-glass-elevated rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Gramer Filtresi: Biliyorum &amp; Hikâyeye Ekleme (LG-01 – LG-50)
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              &ldquo;Hikâyeye Ekleme (Hariç Tut)&rdquo; anahtarı açık olan yapılar üretilen metinde kesinlikle kullanılmaz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="vocab-known-glass px-3 py-1 rounded-full text-xs font-extrabold">
              {knownGrammarCount} Bilinen
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-500/15 dark:bg-rose-500/25 border border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-extrabold">
              {excludedCount} Hariç Tutuldu
            </span>
          </div>
        </div>

        {/* KALIN SIVI CAM ARAMA KUTUSU (crafted by Needle.jpg) */}
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#0B4F32] dark:text-gold-bright absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={grammarSearch}
              onChange={(e) => setGrammarSearch(e.target.value)}
              placeholder="Gramer kodu veya konu ara... (örn: LG-14, Passive, Conditionals, Zamanlar)"
              className="liquid-input w-full h-12 rounded-2xl pl-11 pr-10 text-sm font-medium text-[#13221B] dark:text-white placeholder:text-[#6B7670] dark:placeholder:text-[#8EB1A0]"
            />
            {grammarSearch && (
              <button
                type="button"
                onClick={() => setGrammarSearch("")}
                aria-label="Aramayı Temizle"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#4A5550] dark:text-[#B4D0C2]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Seviye & Hariç Filtresi */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "A1", "A2", "B1", "B2", "C1", "C2"].map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setGrammarLevelFilter(lv)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  grammarLevelFilter === lv
                    ? "vocab-target-capsule"
                    : "liquid-pill text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                }`}
              >
                {lv === "ALL" ? "Tümü (50)" : lv}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setGrammarOnlyExcluded((v) => !v)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                grammarOnlyExcluded
                  ? "bg-gradient-to-r from-[#9F1239] to-[#E11D48] text-white border border-rose-300/70 shadow-md"
                  : "liquid-pill text-rose-700 dark:text-rose-300"
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Hariçler ({excludedCount})</span>
            </button>
          </div>
        </div>

        {/* 50 Özgün Lingozera Gramer Satırı + 3B Sıvı Cam Switchler */}
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {filteredGrammar.length === 0 ? (
            <div className="liquid-glass rounded-2xl p-6 text-center text-xs font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
              Aramanızla eşleşen gramer konusu bulunamadı.
            </div>
          ) : (
            filteredGrammar.map((topic) => {
              const rule = grammarRules[topic.code] || {
                known: false,
                excluded: false,
              };
              return (
                <div
                  key={topic.code}
                  className={`rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all ${
                    rule.excluded
                      ? "liquid-glass border-rose-500/45 dark:border-rose-400/45 bg-rose-50/45 dark:bg-rose-950/25"
                      : rule.known
                      ? "liquid-glass border-emerald-500/35 dark:border-emerald-400/35"
                      : "liquid-glass"
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ${
                          rule.excluded
                            ? "bg-rose-600/15 dark:bg-rose-500/25 text-rose-800 dark:text-rose-200 border border-rose-500/35"
                            : "bg-[#0B4F32]/12 dark:bg-gold/20 text-[#0B4F32] dark:text-gold-bright border border-gold/30"
                        }`}
                      >
                        {topic.code} • {topic.level}
                      </span>
                      <span className="font-bold text-xs sm:text-sm text-[#13221B] dark:text-white">
                        {topic.titleTr}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2] leading-snug">
                      {topic.scopeTr}
                    </p>
                  </div>

                  {/* 3B Sıvı Cam "Biliyorum" ve "Hikâyeye Ekleme (Hariç Tut)" Anahtarları */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-5 shrink-0 pt-1 md:pt-0 border-t md:border-t-0 border-gold/15">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-xs font-extrabold whitespace-nowrap ${
                          rule.known
                            ? "text-[#0B4F32] dark:text-emerald-300"
                            : "text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        Biliyorum
                      </span>
                      <StudioLiquidSwitch
                        checked={rule.known}
                        onChange={() => toggleGrammarKnown(topic.code)}
                        variant="emerald"
                        ariaLabel={`${topic.code} Biliyorum`}
                      />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-xs font-extrabold whitespace-nowrap ${
                          rule.excluded
                            ? "text-rose-700 dark:text-rose-300"
                            : "text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        Hikâyeye Ekleme
                      </span>
                      <StudioLiquidSwitch
                        checked={rule.excluded}
                        onChange={() => toggleGrammarExcluded(topic.code)}
                        variant="exclude"
                        ariaLabel={`${topic.code} Hikâyeye Ekleme (Hariç Tut)`}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ====================================================================
          ALT BAR: CANLI ÖZET KAPSÜLÜ + ADIM GEÇİŞ BUTONLARI
         ==================================================================== */}
      <div className="sticky bottom-[84px] md:bottom-4 z-20">
        <div className="liquid-glass-elevated rounded-3xl p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Canlı Özet Kapsülü */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="vocab-target-capsule px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FEF08A]" />
              <span>{studio.selectedWords.length} Hedef Kelime</span>
              {studio.selectedPhrasalGroups.length > 0 && (
                <span className="text-[#FEF08A]">
                  + {studio.selectedPhrasalGroups.length} Phrasal Grup
                </span>
              )}
            </span>

            <span className="px-3.5 py-2 rounded-full bg-rose-500/14 dark:bg-rose-500/24 border border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-extrabold inline-flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5" />
              <span>{excludedCount} Hariç Gramer</span>
            </span>
          </div>

          {/* Geri / İleri Aksiyonları */}
          <div className="flex items-center justify-between md:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setActiveScreen(3)}
              className="liquid-pill min-h-[44px] px-4 py-2.5 rounded-full text-xs font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Adım 1</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveScreen(5)}
              className="glow-cta-capsule cursor-pointer"
            >
              <span className="glow-cta-inner px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
                <span>Adım 3: Konu &amp; Görsel</span>
                <ArrowRight className="w-4 h-4 text-gold-bright" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 5: KİTAP STÜDYOSU — ADIM 3 (KONU, SESLİ ASİSTAN & GÖRSEL TARZ)
// Referanslar: Energy.mp4, vaodifvmf.mp4, AI Voice Assistant.png,
//              Voice User Interface Design.webp, 55025dc1be0ecd5df2ceb7f3ac4dc840.jpg
// ============================================================================
const INTEREST_TAGS: { label: string; emoji: string }[] = [
  { label: "Macera & Keşif", emoji: "🧭" },
  { label: "Bilim Kurgu", emoji: "🚀" },
  { label: "Psikoloji", emoji: "🧠" },
  { label: "Tarih & Medeniyet", emoji: "🏛️" },
  { label: "İş & Girişimcilik", emoji: "💼" },
  { label: "Gizem & Dedektif", emoji: "🔍" },
  { label: "Günlük Yaşam", emoji: "☕" },
  { label: "Felsefe & Sanat", emoji: "🎭" },
  { label: "Mitoloji & Destan", emoji: "🐉" },
  { label: "Doğa & Yolculuk", emoji: "🏔️" },
];

interface ArtStyleCardDef {
  id: string;
  tag: string;
  desc: string;
  gradient: string;
  accentColor: string;
  motif: "digital" | "anime" | "warm" | "photo" | "cinema" | "watercolor";
}

const ART_STYLES: ArtStyleCardDef[] = [
  {
    id: "Modern Dijital",
    tag: "Editoryal",
    desc: "Keskin ışık geçişli çağdaş dijital kitap sanatı",
    gradient:
      "linear-gradient(135deg, #092C22 0%, #0E6B4F 48%, #C89B2B 100%)",
    accentColor: "#34D399",
    motif: "digital",
  },
  {
    id: "Anime",
    tag: "Stüdyo Çizim",
    desc: "Sıcak gökyüzü ve sinematik anime atmosferi",
    gradient:
      "linear-gradient(135deg, #1A2444 0%, #1C6B5C 52%, #E8B858 100%)",
    accentColor: "#FDE047",
    motif: "anime",
  },
  {
    id: "Sıcak İllüstrasyon",
    tag: "Klasik Kitap",
    desc: "Akademik prestijli el çizimi masalsı doku",
    gradient:
      "linear-gradient(135deg, #432818 0%, #9A6B10 52%, #1B6A4A 100%)",
    accentColor: "#FBBF24",
    motif: "warm",
  },
  {
    id: "Ultra Gerçekçi",
    tag: "Foto Gerçek",
    desc: "Doğal lens derinliği ve yüksek fotogerçek detay",
    gradient:
      "linear-gradient(135deg, #0D1F1B 0%, #1E4E43 52%, #6DA38E 100%)",
    accentColor: "#6EE7B7",
    motif: "photo",
  },
  {
    id: "Sinematik Film Kalitesi",
    tag: "Geniş Açı",
    desc: "Altın saat ışığı ve dramatik sinema karesi",
    gradient:
      "linear-gradient(135deg, #061E14 0%, #0D5838 45%, #D4A12A 100%)",
    accentColor: "#FACC15",
    motif: "cinema",
  },
  {
    id: "Suluboya",
    tag: "Sanat Kağıdı",
    desc: "Göz yormayan yumuşak pigment ve kağıt dokusu",
    gradient:
      "linear-gradient(135deg, #275347 0%, #4E937A 48%, #E6C987 100%)",
    accentColor: "#FEF08A",
    motif: "watercolor",
  },
];

const VOICE_DEMO_SCRIPTS: Record<"tr" | "en", string[]> = {
  tr: [
    "İstanbul Boğazı'ndaki",
    "sisli",
    "bir",
    "deniz",
    "fenerinde",
    "gizli",
    "bir",
    "kütüphane",
    "haritası",
    "bulan",
    "iki",
    "genç",
    "araştırmacının",
    "sürükleyici",
    "keşif",
    "hikâyesi.",
  ],
  en: [
    "A",
    "young",
    "clockmaker",
    "in",
    "old",
    "Edinburgh",
    "discovers",
    "a",
    "glowing",
    "emerald",
    "compass",
    "that",
    "opens",
    "forgotten",
    "stories",
    "at",
    "midnight.",
  ],
};

interface BrowserSpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function ArtStyleArtworkPreview({ style }: { style: ArtStyleCardDef }) {
  return (
    <div
      className="relative w-full h-36 sm:h-40 overflow-hidden"
      style={{ background: style.gradient }}
    >
      {/* Sanatsal Atmosferik SVG Sahne (0 TL — Sıfır Dış Görsel Çağrısı) */}
      <svg
        viewBox="0 0 260 150"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`artGlow-${style.motif}`} cx="72%" cy="28%" r="60%">
            <stop offset="0%" stopColor={style.accentColor} stopOpacity="0.65" />
            <stop offset="55%" stopColor={style.accentColor} stopOpacity="0.14" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="260" height="150" fill={`url(#artGlow-${style.motif})`} />

        {style.motif === "digital" && (
          <>
            <path d="M0 112 L56 68 L112 96 L176 48 L260 88 L260 150 L0 150 Z" fill="#041E15" fillOpacity="0.58" />
            <circle cx="192" cy="40" r="24" fill="#FEF08A" fillOpacity="0.28" />
            <circle cx="192" cy="40" r="11" fill="#FEF08A" fillOpacity="0.72" />
            <path d="M18 120 L242 28" stroke="#6EE7B7" strokeOpacity="0.45" strokeWidth="1.2" />
          </>
        )}

        {style.motif === "anime" && (
          <>
            <circle cx="196" cy="36" r="20" fill="#FEF9C3" fillOpacity="0.82" />
            <circle cx="204" cy="32" r="17" fill="#1C5852" fillOpacity="0.88" />
            <path d="M0 105 Q65 76 130 96 T260 84 L260 150 L0 150 Z" fill="#0B2330" fillOpacity="0.62" />
            <circle cx="48" cy="38" r="2.5" fill="#FEF08A" />
            <circle cx="96" cy="24" r="1.8" fill="#FFFFFF" />
            <circle cx="144" cy="52" r="2" fill="#FDE68A" />
            <path d="M30 88 Q80 62 128 74" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          </>
        )}

        {style.motif === "warm" && (
          <>
            <circle cx="130" cy="54" r="38" fill="#FDE68A" fillOpacity="0.25" />
            <circle cx="130" cy="54" r="14" fill="#FEF08A" fillOpacity="0.78" />
            <path d="M0 120 Q82 88 156 108 T260 94 L260 150 L0 150 Z" fill="#2A1A0E" fillOpacity="0.56" />
            <rect x="116" y="68" width="28" height="36" rx="14" fill="#0B4F32" fillOpacity="0.55" stroke="#FDE68A" strokeOpacity="0.55" />
          </>
        )}

        {style.motif === "photo" && (
          <>
            <path d="M0 102 L48 64 L96 86 L154 42 L212 78 L260 56 L260 150 L0 150 Z" fill="#071915" fillOpacity="0.65" />
            <path d="M0 116 Q130 94 260 112 L260 150 L0 150 Z" fill="#0E382B" fillOpacity="0.7" />
            <ellipse cx="164" cy="32" rx="68" ry="12" fill="#A7F3D0" fillOpacity="0.25" />
          </>
        )}

        {style.motif === "cinema" && (
          <>
            <path d="M180 0 L240 0 L132 150 L74 150 Z" fill="#FEF08A" fillOpacity="0.16" />
            <path d="M140 0 L176 0 L86 150 L54 150 Z" fill="#34D399" fillOpacity="0.16" />
            <path d="M0 110 Q74 80 144 102 T260 88 L260 150 L0 150 Z" fill="#041910" fillOpacity="0.74" />
            <circle cx="196" cy="40" r="14" fill="#FEF08A" fillOpacity="0.82" />
            <line x1="156" y1="40" x2="236" y2="40" stroke="#FEF08A" strokeOpacity="0.75" strokeWidth="1.4" />
          </>
        )}

        {style.motif === "watercolor" && (
          <>
            <circle cx="62" cy="46" r="42" fill="#A7F3D0" fillOpacity="0.34" />
            <circle cx="184" cy="42" r="46" fill="#FEF08A" fillOpacity="0.34" />
            <circle cx="128" cy="84" r="38" fill="#10B981" fillOpacity="0.28" />
            <path d="M0 108 Q88 86 176 106 T260 96 L260 150 L0 150 Z" fill="#133D31" fillOpacity="0.45" />
          </>
        )}
      </svg>

      {/* İnce Kristal Köşe Parıltısı */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-white/10"
      />
    </div>
  );
}

export function Screen5StudioStep3() {
  const { studio, updateStudio, setActiveScreen } = useLingo();
  const [micActive, setMicActive] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"tr" | "en">("tr");
  const [liveWords, setLiveWords] = useState<string[]>([]);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [voiceSourceLabel, setVoiceSourceLabel] = useState<string>(
    "Canlı Sesli Asistan Hazır"
  );

  const recognitionRef = useRef<BrowserSpeechRecognitionLike | null>(null);
  const gotLiveMicSpeechRef = useRef(false);

  // Canlı Sesli Asistan Motoru (0 TL — Tarayıcı Mikrofonu + Anlık Tipografi Akışı)
  useEffect(() => {
    if (!micActive) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Sessiz kapatma
        }
        recognitionRef.current = null;
      }
      return;
    }

    gotLiveMicSpeechRef.current = false;
    setLiveWords([]);
    setVoiceSeconds(0);
    setVoiceSourceLabel("Dinleniyor... Fikrinizi konuşarak anlatın");

    // 1. Süre sayacı (00:01...)
    const secInterval = window.setInterval(() => {
      setVoiceSeconds((s) => s + 1);
    }, 1000);

    // 2. Tarayıcı yerleşik Web Speech API desteği varsa bağla (0 TL)
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognitionLike;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = voiceLang === "tr" ? "tr-TR" : "en-US";
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (event) => {
          let fullTranscript = "";
          for (let i = 0; i < event.results.length; i++) {
            fullTranscript += event.results[i][0]?.transcript || "";
          }
          const cleaned = fullTranscript.trim();
          if (cleaned) {
            gotLiveMicSpeechRef.current = true;
            setVoiceSourceLabel("Tarayıcı Mikrofonu Canlı Algılıyor");
            setLiveWords(cleaned.split(/\s+/));
            updateStudio({ topicText: cleaned });
          }
        };
        rec.onerror = () => {
          // Mikrofon izni yoksa sessizce akıcı vitrin simülasyonuna düşer
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // Sessiz simülasyon yedek
      }
    }

    // 3. Mikrofon izni verilmediyse veya sessiz ortamdaysa 1.1sn sonra canlı kelime akışı vitrini başlar
    const demoWords = VOICE_DEMO_SCRIPTS[voiceLang];
    let wordIdx = 0;
    let demoInterval: number | null = null;

    const demoStartTimeout = window.setTimeout(() => {
      if (gotLiveMicSpeechRef.current) return;
      setVoiceSourceLabel(
        voiceLang === "tr"
          ? "Canlı Sesli Döküm Akışı (Türkçe Önizleme)"
          : "Canlı Sesli Döküm Akışı (İngilizce Önizleme)"
      );
      demoInterval = window.setInterval(() => {
        if (gotLiveMicSpeechRef.current) {
          if (demoInterval) window.clearInterval(demoInterval);
          return;
        }
        wordIdx += 1;
        const slice = demoWords.slice(0, wordIdx);
        setLiveWords(slice);
        updateStudio({ topicText: slice.join(" ") });
        if (wordIdx >= demoWords.length) {
          if (demoInterval) window.clearInterval(demoInterval);
          window.setTimeout(() => {
            setMicActive(false);
          }, 900);
        }
      }, 210);
    }, 1100);

    return () => {
      window.clearInterval(secInterval);
      window.clearTimeout(demoStartTimeout);
      if (demoInterval) window.clearInterval(demoInterval);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Sessiz kapatma
        }
        recognitionRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [micActive, voiceLang]);

  const toggleInterest = (tag: string) => {
    const exists = studio.selectedInterests.includes(tag);
    updateStudio({
      selectedInterests: exists
        ? studio.selectedInterests.filter((i) => i !== tag)
        : [...studio.selectedInterests, tag],
    });
  };

  const formattedVoiceTimer = `00:${String(voiceSeconds).padStart(2, "0")}`;

  const previewCostLabel =
    studio.visualMode === "text_only"
      ? "1 Kredi"
      : studio.visualFrequency === "low"
      ? "2 Kredi"
      : "4 Kredi";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Üst Başlık */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kişisel Kitap Stüdyosu • Adım 3 / 4</span>
          </p>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white mt-0.5">
            Konu, Sesli Asistan ve Görsel Sanat Tarzı
          </h1>
        </div>

        <div className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-pill text-xs font-extrabold text-[#0B4F32] dark:text-gold-bright">
          <Coins className="w-3.5 h-3.5 text-gold dark:text-gold-bright" />
          <span>Tahmini Maliyet: {previewCostLabel}</span>
        </div>
      </div>

      <StudioStepper step={3} />

      {/* ====================================================================
          BÖLÜM 1: CANLI SESLİ ASİSTAN SAHNESİ & KONU GİRİŞİ
          Referanslar: Energy.mp4, vaodifvmf.mp4, AI Voice Assistant, VUI 2026
         ==================================================================== */}
      <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Hikâyeniz Ne Hakkında Olsun?
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              Yazarak anlatın, ilgi alanı kapsüllerinden seçin veya canlı Sesli Asistan küresine konuşun.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* TR / EN Ses Dili Seçimi */}
            <div className="inline-flex p-1 rounded-full bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30">
              {(["tr", "en"] as const).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => setVoiceLang(lng)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase transition cursor-pointer ${
                    voiceLang === lng
                      ? "bg-[#0B4F32] text-white dark:bg-gold-bright dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2]"
                  }`}
                >
                  {lng}
                </button>
              ))}
            </div>

            {/* Mikrofon Küresi Tetikleyici Butonu */}
            <button
              type="button"
              onClick={() => setMicActive((m) => !m)}
              className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
                micActive
                  ? "bg-gradient-to-r from-[#9F1239] via-[#E11D48] to-[#F59E0B] text-white border border-rose-300/80 shadow-[0_8px_24px_-4px_rgba(225,29,72,0.55)]"
                  : "vocab-target-capsule hover:scale-[1.02]"
              }`}
            >
              {micActive ? (
                <MicOff className="w-4 h-4 shrink-0" />
              ) : (
                <Mic className="w-4 h-4 text-[#FEF08A] shrink-0" />
              )}
              <span>
                {micActive ? "Dinlemeyi Durdur" : "Sesli Asistan ile Anlat"}
              </span>
            </button>
          </div>
        </div>

        {/* CANLI 3B ENERJİ KÜRESİ + ZIT ÇİFT HALKALAR + İPEK TÜL SES DALGASI SAHNESİ */}
        <AnimatePresence initial={false}>
          {micActive && (
            <motion.div
              key="voice-assistant-live-stage"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#072C1D] via-[#0A3E29] to-[#051F14] border-[1.5px] border-gold/55 p-5 sm:p-7 text-white shadow-[0_24px_54px_-14px_rgba(0,0,0,0.62),0_0_40px_-8px_rgba(16,185,129,0.42)]"
            >
              {/* Arka Plan Çok Katmanlı İpek Tül Ses Dalgası (AI Voice Assistant.png) */}
              <svg
                viewBox="0 0 600 220"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-85"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="silkVeilEmerald" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
                    <stop offset="28%" stopColor="#34D399" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#FACC15" stopOpacity="0.72" />
                    <stop offset="78%" stopColor="#10B981" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="silkVeilGold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#E2C15A" stopOpacity="0" />
                    <stop offset="35%" stopColor="#FEF08A" stopOpacity="0.6" />
                    <stop offset="65%" stopColor="#34D399" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#E2C15A" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* İpek Tül Katman 1 */}
                <path
                  className="silk-wave-layer-a"
                  d="M-30 112 C 70 46, 170 176, 290 108 C 410 40, 510 170, 630 104"
                  fill="none"
                  stroke="url(#silkVeilEmerald)"
                  strokeWidth="4"
                />
                {/* İpek Tül Katman 2 (Yarı Saydam Tül Gövde) */}
                <path
                  className="silk-wave-layer-b"
                  d="M-30 120 C 90 178, 200 44, 320 116 C 440 186, 520 58, 630 118 L 630 144 C 520 96, 430 198, 315 138 C 195 78, 95 196, -30 140 Z"
                  fill="url(#silkVeilEmerald)"
                  fillOpacity="0.16"
                />
                {/* İpek Tül Katman 3 (Altın İnce Işık Teli) */}
                <path
                  className="silk-wave-layer-b"
                  d="M-30 106 C 110 162, 220 56, 330 108 C 440 160, 520 62, 630 108"
                  fill="none"
                  stroke="url(#silkVeilGold)"
                  strokeWidth="2.4"
                />
              </svg>

              {/* Üst Canlı Durum & Zamanlayıcı Şeridi */}
              <div className="relative z-10 flex items-center justify-between gap-2 text-xs mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-gold/40 font-bold text-[#FEF08A]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>{voiceSourceLabel}</span>
                </span>
                <span className="tabular-nums font-mono font-extrabold px-2.5 py-1 rounded-full bg-black/30 border border-white/15 text-emerald-200">
                  {formattedVoiceTimer}
                </span>
              </div>

              {/* Merkez 3B Enerji Küresi + Zıt Açılarla Dönen Çift Katmanlı Neon Işık Halkası */}
              <div className="relative z-10 flex flex-col items-center justify-center py-4">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  {/* Geniş Zümrüt-Altın Atmosferik Hale */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-full blur-2xl opacity-75"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(16,185,129,0.36) 52%, rgba(7,42,27,0) 76%)",
                    }}
                  />

                  {/* Dış Neon Işık Halkası (Saat Yönü — vaodifvmf.mp4) */}
                  <span
                    aria-hidden="true"
                    className="voice-dual-ring-cw pointer-events-none absolute inset-0"
                  />

                  {/* İç Neon Işık Halkası (Zıt Yön — vaodifvmf.mp4) */}
                  <span
                    aria-hidden="true"
                    className="voice-dual-ring-ccw pointer-events-none absolute inset-3"
                  />

                  {/* Merkez 3B Nefes Alan Canlı Enerji Küresi (Energy.mp4) */}
                  <button
                    type="button"
                    onClick={() => setMicActive(false)}
                    title="Dinlemeyi Tamamla"
                    className="studio-voice-energy-orb relative z-10 w-24 h-24 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  >
                    <Mic className="relative z-10 w-9 h-9 text-[#052919] drop-shadow-[0_2px_6px_rgba(255,255,255,0.85)]" strokeWidth={2.4} />
                  </button>
                </div>

                {/* Canlı Tipografi Akışı (Voice User Interface Design — The 2026 Guide) */}
                <div className="mt-5 w-full max-w-2xl rounded-2xl bg-black/28 backdrop-blur-md border border-white/15 px-4 py-3.5 text-center min-h-[68px] flex items-center justify-center">
                  {liveWords.length === 0 ? (
                    <p className="text-sm text-emerald-100/85 font-medium">
                      Mikrofona konuşun; kelimeleriniz canlı olarak ekrana akacak...
                    </p>
                  ) : (
                    <p className="font-serif text-base sm:text-lg leading-relaxed text-white/90">
                      {liveWords.map((word, idx) => {
                        const isNewest = idx >= liveWords.length - 2;
                        return (
                          <motion.span
                            key={`${idx}-${word}`}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`inline-block mr-1.5 ${
                              isNewest
                                ? "px-1.5 py-0.5 rounded-lg bg-gradient-to-r from-emerald-400/30 to-gold-bright/30 text-[#FEF08A] font-bold shadow-[0_0_14px_rgba(250,204,21,0.32)]"
                                : "text-white/90"
                            }`}
                          >
                            {word}
                          </motion.span>
                        );
                      })}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* İçe Gömülü Sıvı Cam Konu Metin Kutusu */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-[#13221B] dark:text-[#FAF7F0]">
              Hikâye Konusu &amp; Senaryo Özeti
            </span>
            <span className="text-[11px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
              {studio.topicText.length} karakter
            </span>
          </div>
          <textarea
            rows={3}
            value={studio.topicText}
            onChange={(e) => updateStudio({ topicText: e.target.value })}
            placeholder="Örn: Antik bir saatçinin Londra'da gizemli bir mektup bulması..."
            className="liquid-input w-full rounded-2xl p-4 text-sm leading-relaxed text-[#13221B] dark:text-white placeholder:text-[#6B7670] dark:placeholder:text-[#8EB1A0]"
          />
        </div>

        {/* Yatay Kayan Hazır İlgi Alanı Cam Kapsülleri (AI Voice Assistant.png) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-[#4A5550] dark:text-[#B4D0C2]">
              Hazır İlgi Alanları (Yatay Kaydırarak Seçin):
            </p>
            <span className="text-[11px] font-bold text-[#0B4F32] dark:text-gold-bright">
              {studio.selectedInterests.length} seçili
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
            {INTEREST_TAGS.map((tag) => {
              const active = studio.selectedInterests.includes(tag.label);
              return (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => toggleInterest(tag.label)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? "vocab-target-capsule"
                      : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/65"
                  }`}
                >
                  <span>{tag.emoji}</span>
                  <span>{tag.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#FEF08A]" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          BÖLÜM 2: GÖRSEL MODU & TARZ GALERİSİ (55025dc1be0ecd5df2ceb7f3ac4dc840.jpg)
         ==================================================================== */}
      <section className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#13221B] dark:text-white">
              Görsel Modu &amp; Sanat Tarzı Galerisi
            </h2>
            <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
              Sadece metin + ses veya sahneleri canlandıran görselli stüdyo kitabınızı seçin.
            </p>
          </div>

          {/* Kayar Cam Sekme: Sadece Yazı + Ses (1 Kredi) <-> Görselli Stüdyo */}
          <div className="relative inline-flex p-1 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 shadow-[inset_0_2px_5px_rgba(11,79,50,0.08)] self-start sm:self-auto">
            {[
              {
                id: "visual" as const,
                label: "Görselli Stüdyo",
                sub: "2–4 Kr",
                icon: ImageIcon,
              },
              {
                id: "text_only" as const,
                label: "Sadece Yazı + Ses",
                sub: "1 Kr",
                icon: FileText,
              },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = studio.visualMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateStudio({ visualMode: mode.id })}
                  className={`relative z-10 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-white dark:text-[#072A1B]"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-[#13221B] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studioStep3VisualModePill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#117349] dark:from-[#E2C15A] dark:to-[#F6DB7B] shadow-[0_6px_16px_-4px_rgba(11,79,50,0.45)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{mode.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active
                        ? "bg-white/20 dark:bg-[#072A1B]/18"
                        : "bg-black/5 dark:bg-white/10"
                    }`}
                  >
                    {mode.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {studio.visualMode === "text_only" ? (
            <motion.div
              key="mode-text-only"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="liquid-glass rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-brand/12 dark:bg-emerald-400/20 text-[#0B4F32] dark:text-emerald-300 text-[11px] font-extrabold">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Ekonomik Stüdyo Paketi • 1 Kredi</span>
                </span>
                <h3 className="font-serif font-bold text-base text-[#13221B] dark:text-white">
                  Sadece Yazı + Öbek Vurgulu Stüdyo Seslendirme
                </h3>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2] leading-relaxed">
                  Görsel üretilmez; tam odaklanmış edebi kitap sayfası, öbek öbek cam fosfor vurgusu, çift altyazı ve Lexa AI sözlük desteğiyle yalnızca <strong>1 Kredi</strong> harcar.
                </p>
              </div>
              <span className="shrink-0 px-4 py-2 rounded-2xl bg-gradient-to-b from-[#FEF5D4] to-[#FBE6A2] dark:from-gold/25 dark:to-gold/15 border border-gold/60 text-amber-950 dark:text-gold-bright font-extrabold text-sm">
                1 Kredi
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="mode-visual"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-5"
            >
              {/* 6 Görsel Sanat Tarzı Kartı (Aurora Music — ince ışıklı çerçeve + alt buzlu cam etiket) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ART_STYLES.map((style) => {
                  const selected =
                    studio.artStyle === style.id ||
                    (style.id === "Anime" && studio.artStyle === "Anime Stüdyo") ||
                    (style.id === "Suluboya" && studio.artStyle === "Suluboya Sanat");
                  return (
                    <motion.button
                      key={style.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => updateStudio({ artStyle: style.id })}
                      className={`group relative overflow-hidden rounded-2xl text-left transition-all cursor-pointer ${
                        selected
                          ? "ring-2 ring-gold dark:ring-gold-bright border border-[#FEF08A]/85 shadow-[0_18px_36px_-10px_rgba(11,79,50,0.45),0_0_24px_-4px_rgba(226,193,90,0.52)]"
                          : "border border-gold/30 dark:border-gold-bright/25 shadow-md hover:border-gold/70"
                      }`}
                    >
                      {/* Görsel Önizleme Alanı */}
                      <ArtStyleArtworkPreview style={style} />

                      {/* Üst Köşe Etiketi & Seçili Mührü */}
                      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-black/42 backdrop-blur-md text-[#FEF9C3] border border-white/25">
                          {style.tag}
                        </span>
                        {selected && (
                          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#10B981] to-[#0B4F32] border border-[#FEF08A] flex items-center justify-center shadow-[0_0_12px_rgba(250,204,21,0.65)]">
                            <Check className="w-3.5 h-3.5 text-[#FEF08A]" strokeWidth={3} />
                          </span>
                        )}
                      </div>

                      {/* Alt Kısma Binen Yarı Saydam Buzlu Cam Başlık Etiketi (55025dc1be0ecd5df2ceb7f3ac4dc840.jpg) */}
                      <div className="absolute bottom-2 inset-x-2 rounded-xl bg-[#072A1B]/72 dark:bg-[#052115]/78 backdrop-blur-xl border border-white/22 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-serif font-bold text-sm text-white leading-tight truncate">
                            {style.id}
                          </p>
                          {selected && (
                            <span className="text-[10px] font-extrabold text-[#FEF08A] shrink-0">
                              Seçili
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-emerald-100/90 leading-snug line-clamp-1 mt-0.5">
                          {style.desc}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Görsel Sıklığı & Görsel Kalitesi Cam Kapsülleri */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="liquid-glass rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#13221B] dark:text-white">
                      Görsel Sıklığı
                    </p>
                    <span className="text-[11px] font-bold text-[#9A6B10] dark:text-gold-bright">
                      Krediyi Belirler
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "low" as const, label: "Az Görselli", badge: "2 Kredi" },
                      { id: "rich" as const, label: "Bol Görselli", badge: "4 Kredi" },
                      { id: "ai_auto" as const, label: "AI Otomatik", badge: "Dengeli" },
                    ].map((opt) => {
                      const active = studio.visualFrequency === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateStudio({ visualFrequency: opt.id })}
                          className={`min-h-[48px] px-2.5 py-2 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                            active
                              ? "vocab-target-capsule"
                              : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/65"
                          }`}
                        >
                          <span className="text-xs font-extrabold leading-tight">
                            {opt.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold mt-0.5 ${
                              active
                                ? "text-[#FEF08A]"
                                : "text-[#4A5550] dark:text-[#B4D0C2]"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="liquid-glass rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-[#13221B] dark:text-white">
                      Görsel Kalitesi
                    </p>
                    <span className="text-[11px] font-bold text-[#0B4F32] dark:text-emerald-300">
                      Sahne Çözünürlüğü
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "standard" as const, label: "Hızlı Dengeli", badge: "HD" },
                      { id: "studio_hd" as const, label: "Stüdyo 4K", badge: "Ultra Net" },
                      { id: "ai_auto" as const, label: "AI Otomatik", badge: "Önerilen" },
                    ].map((opt) => {
                      const active = studio.visualQuality === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateStudio({ visualQuality: opt.id })}
                          className={`min-h-[48px] px-2.5 py-2 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                            active
                              ? "vocab-target-capsule"
                              : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-gold/65"
                          }`}
                        >
                          <span className="text-xs font-extrabold leading-tight">
                            {opt.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold mt-0.5 ${
                              active
                                ? "text-[#FEF08A]"
                                : "text-[#4A5550] dark:text-[#B4D0C2]"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Alt Gezinme Barı */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setActiveScreen(4)}
          className="liquid-pill min-h-[46px] px-4 py-2.5 rounded-full text-xs font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Adım 2</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen(6)}
          className="glow-cta-capsule cursor-pointer"
        >
          <span className="glow-cta-inner px-6 py-3.5 min-h-[46px] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
            <span>Adım 4: Tahmin &amp; Kredi Onayına Geç</span>
            <ArrowRight className="w-4 h-4 text-gold-bright" />
          </span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 6: KİTAP STÜDYOSU — ADIM 4 (TAHMİN, KREDİ ONAYI & ÜRETİM ŞOVU)
// Referanslar: Traveling Light.mp4, lv_0_20261215134429.jpg, Free tools...jpg,
//              Sometimes you look at a website.mp4, Dış tasarım.mp4,
//              Разработка приложений.mp4
// ============================================================================
export function Screen6StudioStep4() {
  const {
    studio,
    updateStudio,
    calculatedStudioCost,
    estimatedAudioMinutes,
    credits,
    isAdmin,
    grammarRules,
    generateBookFromStudio,
    setActiveScreen,
  } = useLingo();

  const [showFreeAlert, setShowFreeAlert] = useState(false);
  const [generationError, setGenerationError] = useState<{
    message: string;
    refunded: boolean;
  } | null>(null);
  const [generationPhase, setGenerationPhase] = useState<
    "idle" | "weaving" | "ready"
  >("idle");
  const [weaveStep, setWeaveStep] = useState<number>(0);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const excludedList = useMemo(
    () =>
      Object.entries(grammarRules)
        .filter(([, r]) => r.excluded)
        .map(([code]) => code),
    [grammarRules]
  );

  const effectiveCredits = isAdmin && studio.simulateFreeWall ? 0 : credits;
  const isBlockedByWall = effectiveCredits < calculatedStudioCost;

  const handleConfirmGenerate = async () => {
    if (generationPhase !== "idle") return;
    if (isBlockedByWall) {
      setShowFreeAlert(true);
      return;
    }

    setGenerationError(null);
    setShowFreeAlert(false);
    setGenerationPhase("weaving");
    setWeaveStep(1);

    // Gerçek üretim hattı çalışırken 4 aşamalı ilerleme akışı:
    // 1: Hikâye yazılıyor -> 2: Stüdyo seslendirme -> 3: Görseller hazırlanıyor -> 4: Kütüphaneye kaydediliyor
    clearTimers();
    const t1 = window.setTimeout(() => setWeaveStep(2), 3200);
    const t2 = window.setTimeout(() => setWeaveStep(3), 7500);
    const t3 = window.setTimeout(() => setWeaveStep(4), 12500);
    timersRef.current = [t1, t2, t3];

    const result = await generateBookFromStudio();
    clearTimers();

    if (result.ok) {
      setWeaveStep(4);
      setGenerationPhase("ready");
      const openTimer = window.setTimeout(() => {
        setActiveScreen(7);
      }, 950);
      timersRef.current = [openTimer];
    } else {
      setGenerationPhase("idle");
      setWeaveStep(0);
      if (result.code === "INSUFFICIENT_CREDITS") {
        setShowFreeAlert(true);
      } else {
        setGenerationError({
          message:
            result.errorTr ||
            "Kitap üretimi sırasında beklenmeyen bir sorun oluştu.",
          refunded: Boolean(result.refunded),
        });
      }
    }
  };

  const visualPackageSummary =
    studio.visualMode === "text_only"
      ? "Sadece Metin + Öbek Vurgulu Stüdyo Ses (1 Kredi)"
      : `${studio.artStyle} • ${
          studio.visualFrequency === "low"
            ? "Az Görselli (2 Kredi)"
            : studio.visualFrequency === "ai_auto"
            ? "AI Otomatik Dengeli (4 Kredi)"
            : "Bol Görselli Stüdyo (4 Kredi)"
        }`;

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Üst Başlık + Free Kullanıcı Kredi Duvarı Önizleme Anahtarı */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-gold-bright flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kişisel Kitap Stüdyosu • Adım 4 / 4</span>
          </p>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white mt-0.5">
            Onaylıyor musunuz? Kitabınız Üretime Hazır
          </h1>
        </div>

        {/* Admin Test Anahtarı: Free Kullanıcı Kredi Duvarı Önizlemesi (Yalnızca Admin'e görünür) */}
        {isAdmin && credits > 0 ? (
          <button
            type="button"
            onClick={() => {
              if (generationPhase !== "idle") return;
              const next = !studio.simulateFreeWall;
              updateStudio({ simulateFreeWall: next });
              setShowFreeAlert(next);
            }}
            className={`self-start sm:self-auto min-h-[42px] px-3.5 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer ${
              studio.simulateFreeWall
                ? "bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#F59E0B] text-white border border-amber-200/80 shadow-[0_8px_22px_-6px_rgba(217,119,6,0.55)]"
                : "liquid-pill text-[#4A5550] dark:text-gold-bright hover:border-gold/70"
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {studio.simulateFreeWall
                ? "Free Kullanıcı Duvarı Önizlemesi: AÇIK"
                : "Free Kullanıcı Duvarını Önizle"}
            </span>
          </button>
        ) : credits <= 0 ? (
          <span className="self-start sm:self-auto min-h-[42px] px-3.5 py-2 rounded-full bg-amber-500/15 border border-amber-400/60 text-xs font-extrabold text-amber-900 dark:text-gold-bright inline-flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Mevcut Bakiye: 0 Kredi • Ücretsiz Plan</span>
          </span>
        ) : null}
      </div>

      <StudioStepper step={4} />

      {/* ====================================================================
          PRESTİJ ONAY KARTI (Traveling Light.mp4 + Lingozera Mührü + Üretim Şovu)
         ==================================================================== */}
      <div className="traveling-light-frame">
        <div className="traveling-light-surface relative overflow-hidden p-5 sm:p-7">
          {/* Dört Köşede Zarif Kraliyet Altın Köşebentleri (lv_0_20261215134429.jpg) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-gold/55 rounded-tl-lg"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-gold/55 rounded-tr-lg"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-gold/55 rounded-bl-lg"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-gold/55 rounded-br-lg"
          />

          <AnimatePresence mode="wait">
            {generationPhase === "idle" ? (
              <motion.div
                key="confirm-summary-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                {/* Üst Lingozera Prestij Mühür Başlığı */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gold/25">
                  <div className="flex items-center gap-3.5">
                    <div className="relative p-2 rounded-2xl liquid-glass border border-gold/45 shrink-0">
                      <LingozeraCrest size={42} />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-brand/12 dark:bg-emerald-400/20 text-[#0B4F32] dark:text-emerald-300 text-[11px] font-extrabold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>
                          Lingozera Stüdyo Mührü • Seviye {studio.level}
                        </span>
                      </span>
                      <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#13221B] dark:text-white mt-1">
                        Kişiselleştirilmiş Hikâye Üretim Özeti
                      </h2>
                    </div>
                  </div>

                  {/* Harcanacak Kredi Mühür Rozeti */}
                  <div className="self-start sm:self-auto crystal-badge inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-b from-[#FEF5D4] to-[#FBE49D] dark:from-gold/28 dark:to-gold/14 border border-gold/70 text-amber-950 dark:text-gold-bright shadow-sm">
                    <Coins className="w-5 h-5 text-[#9A6B10] dark:text-gold-bright shrink-0" />
                    <div className="leading-tight">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                        Harcanacak
                      </p>
                      <p className="text-base font-black">
                        {calculatedStudioCost} Kredi
                      </p>
                    </div>
                  </div>
                </div>

                {/* Seçilen Parametreler Cam Özeti */}
                <div className="space-y-3 text-xs">
                  {/* Konu Kartı */}
                  <div className="liquid-glass rounded-2xl p-4 space-y-1">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                      Hikâye Konusu &amp; İlgi Alanları
                    </p>
                    <p className="text-sm font-semibold text-[#13221B] dark:text-white leading-relaxed">
                      &ldquo;{studio.topicText}&rdquo;
                    </p>
                    {studio.selectedInterests.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {studio.selectedInterests.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-emerald-brand/10 dark:bg-emerald-400/15 text-[#0B4F32] dark:text-emerald-200 text-[11px] font-bold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Hedef Kelimeler & Hariç Gramer 2'li Cam Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="liquid-glass rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-[#0B4F32] dark:text-emerald-300">
                          Hedef Kelimeler
                        </p>
                        <span className="vocab-known-glass px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                          {studio.selectedWords.length} kelime
                          {studio.selectedPhrasalGroups.length > 0
                            ? ` + ${studio.selectedPhrasalGroups.length} grup`
                            : ""}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {studio.selectedWords.slice(0, 8).map((w) => (
                          <span
                            key={w}
                            className="px-2 py-0.5 rounded-full bg-emerald-brand/10 dark:bg-emerald-400/15 border border-emerald-brand/20 dark:border-emerald-400/25 text-[11px] font-bold text-[#13221B] dark:text-emerald-100"
                          >
                            {w}
                          </span>
                        ))}
                        {studio.selectedWords.length > 8 && (
                          <span className="text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] self-center">
                            +{studio.selectedWords.length - 8} daha
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="liquid-glass rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-rose-700 dark:text-rose-300">
                          Hariç Tutulan Gramerler
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 dark:bg-rose-500/25 border border-rose-500/35 text-rose-800 dark:text-rose-200 text-[10px] font-extrabold">
                          {excludedList.length} konu kilitli
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {excludedList.length > 0 ? (
                          excludedList.slice(0, 8).map((code) => (
                            <span
                              key={code}
                              className="px-2 py-0.5 rounded-full bg-rose-500/12 dark:bg-rose-500/20 border border-rose-500/30 text-[11px] font-bold text-rose-800 dark:text-rose-200"
                            >
                              {code}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                            Tüm seviye gramerleri serbest bırakıldı.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Görsel & Ses Paketi Satırı */}
                  <div className="liquid-glass rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-gold/15 dark:bg-gold/20 flex items-center justify-center text-[#9A6B10] dark:text-gold-bright shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#13221B] dark:text-white truncate">
                        <strong className="font-extrabold">Görsel &amp; Ses:</strong>{" "}
                        {visualPackageSummary}
                      </span>
                    </div>
                    <Sparkles className="w-4 h-4 text-gold dark:text-gold-bright shrink-0" />
                  </div>
                </div>

                {/* 3 BÖLMELİ MÜCEVHER CAM ÖZET KAPSÜLÜ (Free tools that built You a $100K business.jpg) */}
                <div className="jewel-summary-bar rounded-2xl p-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gold/30">
                    <div className="px-4 py-3 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                        Tahmini Sayfa
                      </p>
                      <p className="font-serif font-extrabold text-2xl text-[#13221B] dark:text-white mt-0.5">
                        {studio.targetPages} Sayfa
                      </p>
                    </div>

                    <div className="px-4 py-3 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5550] dark:text-[#B4D0C2]">
                        Ses Süresi
                      </p>
                      <p className="font-serif font-extrabold text-2xl text-[#0B4F32] dark:text-emerald-300 mt-0.5">
                        ~{estimatedAudioMinutes} Dakika
                      </p>
                    </div>

                    <div className="px-4 py-3 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A6B10] dark:text-gold-bright">
                        Harcanacak Kredi
                      </p>
                      <p className="font-serif font-extrabold text-2xl text-[#9A6B10] dark:text-gold-bright mt-0.5">
                        {calculatedStudioCost} Kredi
                      </p>
                      <p className="text-[10px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
                        Bakiye: {effectiveCredits} →{" "}
                        {Math.max(0, effectiveCredits - calculatedStudioCost)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* FREE KULLANICI KREDİ DUVARI — ŞIK BUZLU CAM BİLGİLENDİRME KARTI (Zero-Burn Koruması) */}
                {(isBlockedByWall || showFreeAlert) && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFFBEB]/92 via-[#FEF3C7]/82 to-[#FFFDF5]/90 dark:from-[#3B2608]/80 dark:via-[#261A07]/85 dark:to-[#181207]/90 backdrop-blur-xl border-[1.5px] border-amber-400/75 p-4 sm:p-5 space-y-3.5 shadow-[0_14px_34px_-10px_rgba(217,119,6,0.28)]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-700 dark:text-gold-bright shrink-0">
                        <Lock className="w-5 h-5" />
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-serif font-bold text-base text-amber-950 dark:text-[#FEF08A]">
                          Kişisel Kitap Üretimi İçin Kredi Gerekli ({effectiveCredits} Kredi)
                        </h3>
                        <p className="text-xs text-amber-950/85 dark:text-amber-100/90 leading-relaxed">
                          Ücretsiz planda hazır vitrin kitapları, Oxford 3000–5000 kelime takibi, 50 konuluk Gramer Akademisi ve kendi metninizi tarayıcı sesiyle okuma tamamen ücretsizdir. Sıfırdan kişiselleştirilmiş sesli ve görselli kitap üretimi için{" "}
                          <strong>{calculatedStudioCost} Kredi</strong> gereklidir.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveScreen(13)}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-gradient-to-r from-[#B45309] via-[#C89B2B] to-[#E2C15A] text-white dark:text-[#072A1B] font-extrabold text-xs shadow-md hover:opacity-95 transition cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>Shopier TL Kredi Paketlerine Git</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveScreen(12)}
                        className="min-h-[42px] px-4 py-2 rounded-full liquid-pill text-[#0B4F32] dark:text-emerald-300 font-extrabold text-xs cursor-pointer"
                      >
                        Ücretsiz Vitrin Kitaplarını Oku (0 TL)
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ÜRETİM HATA & OTOMATİK KREDİ İADESİ BİLDİRİMİ */}
                {generationError && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50/92 via-amber-50/85 to-white/90 dark:from-[#3B1219]/85 dark:via-[#2A1511]/85 dark:to-[#18120B]/90 backdrop-blur-xl border-[1.5px] border-rose-400/65 p-4 space-y-2 shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-9 h-9 rounded-2xl bg-rose-500/15 border border-rose-400/50 flex items-center justify-center text-rose-700 dark:text-rose-300 shrink-0">
                        <AlertTriangle className="w-4.5 h-4.5" />
                      </span>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-serif font-bold text-sm text-rose-950 dark:text-rose-200">
                            Üretim Tamamlanamadı
                          </h3>
                          {generationError.refunded && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[10.5px] font-extrabold text-emerald-800 dark:text-emerald-200">
                              Kredi Otomatik İade Edildi ✓
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-rose-950/85 dark:text-rose-100/90 leading-relaxed">
                          {generationError.message}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ANA ONAY & GERİ AKSİYON BARI */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveScreen(5)}
                    className="liquid-pill min-h-[50px] sm:w-32 px-4 py-3 rounded-full text-xs font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center justify-center gap-1.5 hover:scale-[1.02] transition cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Geri</span>
                  </button>

                  {isBlockedByWall ? (
                    <button
                      type="button"
                      onClick={() => setShowFreeAlert(true)}
                      className="flex-1 min-h-[50px] px-6 py-3.5 rounded-full bg-stone-200/85 dark:bg-emerald-deep/75 border border-stone-400/60 dark:border-gold/25 text-stone-600 dark:text-[#A7C4B5] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Kredi Gerekli ({calculatedStudioCost} Kredi)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleConfirmGenerate}
                      className="glow-cta-capsule flex-1 cursor-pointer"
                    >
                      <span className="glow-cta-inner w-full min-h-[50px] px-6 py-3.5 text-sm font-extrabold inline-flex items-center justify-center gap-2">
                        <Wand2 className="w-4 h-4 text-[#FEF08A]" />
                        <span>
                          Onaylıyorum, Kitabımı Üret ({calculatedStudioCost} Kredi)
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              /* ==============================================================
                 2 SANİYELİK "KİTABINIZ DOKUNUYOR" CANLI BİRLEŞTİRME ŞOVU
                 Referanslar: Dış tasarım.mp4 & Разработка приложений.mp4
                 ============================================================== */
              <motion.div
                key="weaving-cinema-stage"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#072B1C] via-[#0B472E] to-[#051F14] text-white p-5 sm:p-8 min-h-[360px] flex flex-col items-center justify-center space-y-6 border border-gold/45"
              >
                {/* Faz 2: Alttan Yukarı Yıldızlı Yeşil Işık Dalgası (Разработка приложений.mp4) */}
                {generationPhase === "ready" && (
                  <>
                    <div aria-hidden="true" className="emerald-star-sweep" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-between px-10 text-[#FEF08A] text-lg opacity-85"
                    >
                      <motion.span
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: [0, 1, 0.4], scale: [0.5, 1.3, 1] }}
                        transition={{ duration: 0.75 }}
                      >
                        ✦
                      </motion.span>
                      <motion.span
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: [0, 1, 0.5], scale: [0.5, 1.4, 1] }}
                        transition={{ duration: 0.85, delay: 0.1 }}
                      >
                        ✦
                      </motion.span>
                    </div>
                  </>
                )}

                {/* 3 Kaynak Düğüm -> Altın Işık Hatları -> Merkez Onay Düğümü (Dış tasarım.mp4) */}
                <div className="relative z-10 w-full max-w-xl">
                  {/* Üstte 3 Girdi Düğümü */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      {
                        stepNum: 1,
                        title: "Kelimeler",
                        detail: `${studio.selectedWords.length} Hedef`,
                      },
                      {
                        stepNum: 2,
                        title: "Gramer Filtresi",
                        detail: `${excludedList.length} Hariç`,
                      },
                      {
                        stepNum: 3,
                        title: "Konu & Görsel",
                        detail:
                          studio.visualMode === "text_only"
                            ? "Yazı + Ses"
                            : studio.artStyle.split(" ")[0],
                      },
                    ].map((node) => {
                      const lit =
                        generationPhase === "ready" || weaveStep >= node.stepNum;
                      return (
                        <motion.div
                          key={node.title}
                          animate={{
                            scale: lit ? 1.03 : 0.97,
                            borderColor: lit
                              ? "rgba(250, 204, 21, 0.85)"
                              : "rgba(255, 255, 255, 0.18)",
                          }}
                          className={`rounded-2xl px-2.5 py-3 text-center backdrop-blur-md border transition-colors ${
                            lit
                              ? "bg-emerald-500/22 shadow-[0_0_22px_-4px_rgba(250,204,21,0.52)]"
                              : "bg-white/6"
                          }`}
                        >
                          <p className="text-[11px] sm:text-xs font-extrabold text-[#FEF08A] truncate">
                            {node.title}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-emerald-100/90 mt-0.5 truncate">
                            {node.detail}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Altın Işık Akışı Bağlantı Hatları (SVG Bezier Conduits) */}
                  <svg
                    viewBox="0 0 420 84"
                    className="w-full h-16 sm:h-20 overflow-visible"
                    aria-hidden="true"
                  >
                    {/* Sol düğümden merkeze */}
                    <path
                      d="M 70 4 C 70 46, 210 34, 210 78"
                      fill="none"
                      stroke="rgba(226,193,90,0.28)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 70 4 C 70 46, 210 34, 210 78"
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      className="gold-conduit-flow"
                    />

                    {/* Orta düğümden merkeze */}
                    <path
                      d="M 210 4 L 210 78"
                      fill="none"
                      stroke="rgba(52,211,153,0.32)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 210 4 L 210 78"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      className="gold-conduit-flow"
                    />

                    {/* Sağ düğümden merkeze */}
                    <path
                      d="M 350 4 C 350 46, 210 34, 210 78"
                      fill="none"
                      stroke="rgba(226,193,90,0.28)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 350 4 C 350 46, 210 34, 210 78"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      className="gold-conduit-flow"
                    />
                  </svg>

                  {/* Merkez Birleşme & Onay Düğümü */}
                  <div className="flex flex-col items-center text-center space-y-3">
                    <motion.div
                      animate={
                        generationPhase === "ready"
                          ? { scale: [0.92, 1.08, 1] }
                          : { scale: [0.97, 1.04, 0.97] }
                      }
                      transition={{
                        duration: generationPhase === "ready" ? 0.45 : 1.3,
                        repeat: generationPhase === "ready" ? 0 : Infinity,
                      }}
                      className={`w-20 h-20 rounded-3xl flex items-center justify-center border-2 transition-all ${
                        generationPhase === "ready"
                          ? "bg-gradient-to-br from-[#10B981] via-[#059669] to-[#0B4F32] border-[#FEF08A] shadow-[0_0_40px_6px_rgba(16,185,129,0.68)]"
                          : "studio-voice-energy-orb"
                      }`}
                    >
                      {generationPhase === "ready" ? (
                        <CheckCircle2 className="w-10 h-10 text-[#FEF08A]" strokeWidth={2.5} />
                      ) : (
                        <div className="relative z-10">
                          <LingozeraCrest size={42} />
                        </div>
                      )}
                    </motion.div>

                    <div className="space-y-1">
                      <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#FEF08A]">
                        {generationPhase === "ready"
                          ? "Kitabınız Hazır ✓"
                          : "Kitabınız Dokunuyor..."}
                      </h3>
                      <p className="text-xs sm:text-sm text-emerald-100/90">
                        {generationPhase === "ready"
                          ? `${calculatedStudioCost} Kredi onaylandı • Etkileşimli Kitap Okuyucu açılıyor`
                          : weaveStep === 1
                          ? "1/4 • Hikâye yazılıyor (Hedef kelimeler ve gramer filtresi işleniyor)..."
                          : weaveStep === 2
                          ? "2/4 • Stüdyo seslendirme ve milisaniyelik öbek zamanlaması üretiliyor..."
                          : weaveStep === 3
                          ? studio.visualMode === "text_only"
                            ? "3/4 • Sayfa düzeni ve ses akışı eşitleniyor..."
                            : "3/4 • Seçilen sanat tarzında görseller hazırlanıyor..."
                          : "4/4 • Yeni kitabınız bulut kütüphanenize kaydediliyor..."}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
