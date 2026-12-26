"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { LingozeraCrest } from "./LingozeraCrest";
import { useLingo } from "@/context/LingoContext";
import { WordDictionaryCardData } from "@/data/booksAndDictionary";
import {
  fetchDictionaryEnrichment,
  playDictionaryAudio,
  type DictionaryEnrichment,
} from "@/lib/tts/dictionaryAudio";

interface BreezeCardInnerProps {
  data: WordDictionaryCardData;
  onClose?: () => void;
  standaloneShowcase?: boolean;
}

// ============================================================================
// MÜCEVHER CAM KUTU RENK SİSTEMİ (Free tools that built You a $100K business.jpg)
// ============================================================================
function getJewelMorphStyle(label: string) {
  if (label.includes("Önek")) {
    return {
      box: "bg-gradient-to-br from-amber-100/90 via-amber-50/85 to-yellow-100/75 dark:from-amber-500/25 dark:via-amber-900/40 dark:to-amber-950/60 border-amber-400/60 dark:border-amber-300/45 shadow-[0_8px_20px_-6px_rgba(217,119,6,0.28)] dark:shadow-[0_0_20px_-4px_rgba(250,204,21,0.32)]",
      badge: "bg-amber-500/20 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200",
      segment: "text-amber-950 dark:text-[#FEF08A]",
      text: "text-amber-950/90 dark:text-amber-100/90",
      dot: "bg-amber-500 shadow-[0_0_8px_#F59E0B]",
    };
  }
  if (label.includes("Kök")) {
    return {
      box: "bg-gradient-to-br from-emerald-100/90 via-emerald-50/85 to-teal-100/75 dark:from-emerald-500/25 dark:via-emerald-900/40 dark:to-emerald-950/60 border-emerald-500/55 dark:border-emerald-400/45 shadow-[0_8px_20px_-6px_rgba(16,185,129,0.28)] dark:shadow-[0_0_20px_-4px_rgba(16,185,129,0.35)]",
      badge: "bg-emerald-600/15 text-emerald-950 dark:bg-emerald-400/20 dark:text-emerald-200",
      segment: "text-emerald-950 dark:text-emerald-200",
      text: "text-emerald-950/90 dark:text-emerald-100/90",
      dot: "bg-emerald-500 shadow-[0_0_8px_#10B981]",
    };
  }
  if (label.includes("İç-ek")) {
    return {
      box: "bg-gradient-to-br from-fuchsia-100/90 via-purple-50/85 to-violet-100/75 dark:from-purple-500/25 dark:via-purple-900/40 dark:to-purple-950/60 border-purple-400/55 dark:border-purple-300/45 shadow-[0_8px_20px_-6px_rgba(168,85,247,0.26)] dark:shadow-[0_0_20px_-4px_rgba(192,132,252,0.34)]",
      badge: "bg-purple-600/15 text-purple-950 dark:bg-purple-400/20 dark:text-purple-200",
      segment: "text-purple-950 dark:text-purple-200",
      text: "text-purple-950/90 dark:text-purple-100/90",
      dot: "bg-purple-500 shadow-[0_0_8px_#A855F7]",
    };
  }
  // Sonek (Suffix) — Buz Safiri
  return {
    box: "bg-gradient-to-br from-sky-100/90 via-cyan-50/85 to-blue-100/75 dark:from-sky-500/25 dark:via-sky-900/40 dark:to-sky-950/60 border-sky-400/55 dark:border-sky-300/45 shadow-[0_8px_20px_-6px_rgba(14,165,233,0.26)] dark:shadow-[0_0_20px_-4px_rgba(56,189,248,0.34)]",
    badge: "bg-sky-600/15 text-sky-950 dark:bg-sky-400/20 dark:text-sky-200",
    segment: "text-sky-950 dark:text-sky-200",
    text: "text-sky-950/90 dark:text-sky-100/90",
    dot: "bg-sky-500 shadow-[0_0_8px_#38BDF8]",
  };
}

// ============================================================================
// ORİJİNAL "BREEZE" MÜCEVHER CAM SÖZLÜK & LEXA AI KARTI
// Referanslar: 1797404616503.png, 1797404616503.jpg, FitMind AI.png, Energy.mp4
// ============================================================================
interface LexaLiveAnalysis {
  contextMeaningTr: string;
  idiomaticNuanceTr: string;
  grammarRoleTr: string;
  examples: { en: string; tr: string }[];
}

export function BreezeCardView({
  data,
  onClose,
  standaloneShowcase = false,
}: BreezeCardInnerProps) {
  const {
    wordStatuses,
    setWordStatus,
    narratorVoice,
    isGuest,
    credits,
    isAdmin,
    userLevel,
    setActiveScreen,
  } = useLingo();
  const currentStatus = wordStatuses[data.cleanWord.toLowerCase()] || "unknown";
  const uid = useId().replace(/:/g, "");
  const lightGradId = `breezeTrapezLight-${uid}`;
  const darkGradId = `breezeTrapezDark-${uid}`;

  const [enrichment, setEnrichment] = useState<DictionaryEnrichment | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [lexaLive, setLexaLive] = useState<LexaLiveAnalysis | null>(null);
  const [lexaLoading, setLexaLoading] = useState<boolean>(false);
  const [lexaCached, setLexaCached] = useState<boolean>(false);
  const [lexaNotice, setLexaNotice] = useState<{
    locked: boolean;
    message: string;
  } | null>(null);

  const contextSentence =
    data.contextSentenceEn?.trim() || data.examples[0]?.en || data.displayWord;

  const runLiveLexaAnalysis = useCallback(async () => {
    setLexaLoading(true);
    setLexaNotice(null);
    try {
      const res = await fetch("/api/lexa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: data.displayWord,
          sentence: contextSentence,
          cefrLevel: userLevel || data.cefr,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        cached?: boolean;
        locked?: boolean;
        error?: string;
        analysis?: LexaLiveAnalysis;
      };

      if (!res.ok || !json.ok || !json.analysis) {
        setLexaNotice({
          locked: Boolean(json.locked || res.status === 401 || res.status === 402),
          message:
            json.error ||
            "Lexa AI şu an bu cümleyi analiz edemedi. Lütfen tekrar deneyin.",
        });
        return;
      }

      setLexaLive(json.analysis);
      setLexaCached(Boolean(json.cached));
    } catch {
      setLexaNotice({
        locked: false,
        message: "Lexa AI bağlantısı kurulamadı. Lütfen tekrar deneyin.",
      });
    } finally {
      setLexaLoading(false);
    }
  }, [contextSentence, data.cefr, data.displayWord, userLevel]);

  useEffect(() => {
    setLexaLive(null);
    setLexaNotice(null);
    setLexaCached(false);
    setLexaLoading(false);

    // Vitrin hazır açıklaması olmayan kelimelerde (kredili/admin kullanıcıda) canlı Lexa AI'ı otomatik başlat
    if (
      !data.hasCuratedLexa &&
      Boolean(data.contextSentenceEn) &&
      !isGuest &&
      (credits > 0 || isAdmin)
    ) {
      void runLiveLexaAnalysis();
    }
  }, [
    data.cleanWord,
    data.contextSentenceEn,
    data.hasCuratedLexa,
    isGuest,
    credits,
    isAdmin,
    runLiveLexaAnalysis,
  ]);

  useEffect(() => {
    let active = true;
    setEnrichment(null);

    const lookupKey = data.displayWord.includes(" ")
      ? data.displayWord
      : data.cleanWord;

    void fetchDictionaryEnrichment(lookupKey).then((res) => {
      if (active && res) {
        setEnrichment(res);
      }
    });

    return () => {
      active = false;
    };
  }, [data.cleanWord, data.displayWord]);

  const resolvedIpa = enrichment?.ipa || data.ipa;
  const hasHumanDictAudio = Boolean(enrichment?.audioUrl);

  const handleSpeakWord = async () => {
    setSpeakingKey("word");
    try {
      await playDictionaryAudio({
        text: data.displayWord,
        directAudioUrl: enrichment?.audioUrl || null,
        voiceId: narratorVoice,
        rate: 0.94,
      });
    } finally {
      setSpeakingKey((cur) => (cur === "word" ? null : cur));
    }
  };

  const handleSpeakExample = async (exampleText: string, idx: number) => {
    const key = `ex-${idx}`;
    setSpeakingKey(key);
    try {
      await playDictionaryAudio({
        text: exampleText,
        voiceId: narratorVoice,
        rate: 0.96,
      });
    } finally {
      setSpeakingKey((cur) => (cur === key ? null : cur));
    }
  };

  return (
    <div
      className={`breeze-glass-plate w-full max-w-[530px] mx-auto rounded-[28px] overflow-hidden flex flex-col ${
        standaloneShowcase ? "" : "max-h-[88vh]"
      }`}
    >
      {/* =====================================================================
          1. DIŞ KRİSTAL KENAR PARLAMALARI (1797404616503.png & .jpg)
          Sol kenar zümrüt-kristal dikey ışık, sağ kenar sıcak altın dikey ışık
         ===================================================================== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-14 bottom-24 left-0 w-[3px] bg-gradient-to-b from-transparent via-emerald-400/95 to-transparent opacity-80 dark:opacity-100 blur-[0.5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-16 bottom-24 left-0 w-8 bg-gradient-to-r from-emerald-400/20 dark:from-emerald-400/25 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-24 bottom-12 right-0 w-[3px] bg-gradient-to-b from-transparent via-[#E2C15A] to-transparent opacity-85 dark:opacity-100 blur-[0.5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-24 bottom-12 right-0 w-9 bg-gradient-to-l from-[#E2C15A]/20 dark:from-[#E2C15A]/25 to-transparent"
      />
      {/* Üst-sol ve Sağ-alt Köşe Kristal Parıltı (Specular Highlight) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -left-6 w-44 h-24 rounded-full bg-emerald-300/20 dark:bg-emerald-300/25 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 right-4 w-36 h-20 rounded-full bg-[#FDE68A]/30 dark:bg-[#E2C15A]/25 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -right-6 w-44 h-24 rounded-full bg-[#E2C15A]/25 dark:bg-[#E2C15A]/20 blur-2xl"
      />

      {/* =====================================================================
          2. İÇ ALTIN ÇERÇEVE + 4 KÖŞE ÇEYREK DAİRE CAM YAY + YAN YILDIZ MÜHÜRLERİ
         ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#C89B2B]/55 dark:border-[#E2C15A]/45 z-10"
      >
        {/* Sol Üst Çeyrek Daire Cam Yay */}
        <div className="absolute -top-px -left-px w-12 h-12 rounded-br-[44px] border-b-[1.5px] border-r-[1.5px] border-[#C89B2B]/65 dark:border-[#FDE68A]/55 bg-gradient-to-br from-white/65 via-[#FEF3C7]/25 to-transparent dark:from-emerald-200/20 dark:via-white/10 dark:to-transparent shadow-[inset_1px_1px_4px_rgba(255,255,255,0.65)]" />
        {/* Sağ Üst Çeyrek Daire Cam Yay */}
        <div className="absolute -top-px -right-px w-12 h-12 rounded-bl-[44px] border-b-[1.5px] border-l-[1.5px] border-[#C89B2B]/65 dark:border-[#FDE68A]/55 bg-gradient-to-bl from-white/65 via-[#FEF3C7]/25 to-transparent dark:from-[#FDE68A]/20 dark:via-white/10 dark:to-transparent shadow-[inset_-1px_1px_4px_rgba(255,255,255,0.65)]" />
        {/* Sol Alt Çeyrek Daire Cam Yay */}
        <div className="absolute -bottom-px -left-px w-12 h-12 rounded-tr-[44px] border-t-[1.5px] border-r-[1.5px] border-[#C89B2B]/65 dark:border-[#FDE68A]/55 bg-gradient-to-tr from-white/55 via-emerald-100/20 to-transparent dark:from-emerald-300/15 dark:via-white/5 dark:to-transparent" />
        {/* Sağ Alt Çeyrek Daire Cam Yay */}
        <div className="absolute -bottom-px -right-px w-12 h-12 rounded-tl-[44px] border-t-[1.5px] border-l-[1.5px] border-[#C89B2B]/65 dark:border-[#FDE68A]/55 bg-gradient-to-tl from-white/55 via-[#FEF3C7]/25 to-transparent dark:from-[#E2C15A]/20 dark:via-white/5 dark:to-transparent" />

        {/* Sol ve Sağ Kenar 4 Köşeli Altın Yıldız Mühürleri (✦) */}
        <div className="absolute left-[-9px] top-1/2 -translate-y-1/2 w-[17px] h-[22px] flex items-center justify-center bg-[#FAF6EC] dark:bg-[#0C3625] rounded-full">
          <span className="text-[#C89B2B] dark:text-[#F6D773] text-sm leading-none drop-shadow-[0_0_8px_rgba(226,193,90,0.75)]">
            ✦
          </span>
        </div>
        <div className="absolute right-[-9px] top-1/2 -translate-y-1/2 w-[17px] h-[22px] flex items-center justify-center bg-[#FAF6EC] dark:bg-[#0C3625] rounded-full">
          <span className="text-[#C89B2B] dark:text-[#F6D773] text-sm leading-none drop-shadow-[0_0_8px_rgba(226,193,90,0.75)]">
            ✦
          </span>
        </div>
      </div>

      {/* Kapat Butonu (Modal modunda) */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Sözlük kartını kapat ve okumaya devam et"
          title="Kapat ve okumaya devam et (Esc)"
          className="absolute top-4 right-5 z-30 min-w-[36px] min-h-[36px] rounded-full liquid-pill flex items-center justify-center text-[#35453E] dark:text-[#D5EAE0] hover:text-emerald-brand dark:hover:text-gold-bright hover:scale-105 transition"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* =====================================================================
          3. ÜST ORTADAN SARKAN YAMUK (TRAPEZ) LİNGOZERA TABLASI + VOCABULARY KAPSÜLÜ
         ===================================================================== */}
      <div className="relative z-20 shrink-0 flex flex-col items-center">
        <div className="relative w-[256px] sm:w-[274px] h-[58px] flex items-center justify-center">
          {/* Gerçek Yamuk (Trapezoid) SVG Cam Tabla */}
          <svg
            viewBox="0 0 280 62"
            fill="none"
            className="absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(11,79,50,0.14)]"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={lightGradId} x1="0" y1="0" x2="0" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(11, 79, 50, 0.13)" />
                <stop offset="100%" stopColor="rgba(255, 253, 248, 0.72)" />
              </linearGradient>
              <linearGradient id={darkGradId} x1="0" y1="0" x2="0" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.18)" />
                <stop offset="100%" stopColor="rgba(16, 72, 48, 0.75)" />
              </linearGradient>
            </defs>
            <path
              d="M2 0 L278 0 L256 49 C253 56 247 60 239 60 L41 60 C33 60 27 56 24 49 Z"
              fill={`url(#${lightGradId})`}
              className="dark:hidden stroke-[#C89B2B]/65"
              strokeWidth="1.4"
            />
            <path
              d="M2 0 L278 0 L256 49 C253 56 247 60 239 60 L41 60 C33 60 27 56 24 49 Z"
              fill={`url(#${darkGradId})`}
              className="hidden dark:inline stroke-[#E2C15A]/55"
              strokeWidth="1.4"
            />
          </svg>

          <div className="relative z-10 flex items-center gap-2.5 pb-1">
            <LingozeraCrest size={30} />
            <div className="flex flex-col leading-none">
              <span className="font-serif font-bold text-[15px] tracking-[0.11em] text-[#0B4F32] dark:text-[#FFFDF7]">
                LINGOZERA
              </span>
              <span className="text-[9px] font-bold tracking-[0.30em] text-[#9A6B10] dark:text-[#E2C15A] mt-0.5">
                AKADEMİ
              </span>
            </div>
          </div>
        </div>

        {/* Yamuk Tablanın Alt Kenarına Oturan VOCABULARY • KELİME Buzlu Kapsülü */}
        <div className="-mt-3 relative z-20 px-4 py-1 rounded-full bg-gradient-to-b from-white/95 to-[#F6F1E4]/95 dark:from-[#1B5C41]/95 dark:to-[#11422E]/95 border border-[#C89B2B]/65 dark:border-[#E2C15A]/55 text-[10px] font-extrabold tracking-[0.16em] text-[#0B4F32] dark:text-[#F4FAF6] uppercase shadow-[0_4px_12px_rgba(11,79,50,0.16),inset_0_1px_0_rgba(255,255,255,0.65)]">
          VOCABULARY • KELİME
        </div>
      </div>

      {/* =====================================================================
          4. KAYDIRILABİLİR ANA GÖVDE (Yüksek Kontrast + Rahat İç Boşluk)
         ===================================================================== */}
      <div className="relative z-20 flex-1 overflow-y-auto px-6 sm:px-7 pt-4 pb-5 space-y-4">
        {/* Büyük Serif Kelime Başlığı + [IPA] • pos + Telaffuz + Frekans Rank/CEFR */}
        <div className="text-center space-y-2.5">
          <h3 className="font-serif font-bold text-3xl sm:text-[40px] leading-tight tracking-tight text-[#0C3724] dark:text-[#FFF6D8] dark:drop-shadow-[0_0_22px_rgba(250,204,21,0.38)]">
            {data.displayWord}
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Breeze İmzalı Buzlu Cam [IPA] • pos Kapsülü */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B4F32]/[0.07] dark:bg-white/[0.11] backdrop-blur-md border border-[#C89B2B]/50 dark:border-[#E2C15A]/45 text-xs sm:text-sm font-semibold text-[#13221B] dark:text-[#FAF7F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
              <span className="font-mono tracking-wide">[{resolvedIpa}]</span>
              <span className="text-[#C89B2B] dark:text-[#E2C15A]">•</span>
              <span className="italic font-serif">{data.pos}</span>
            </div>

            {/* Gerçek İnsan Telaffuzu + 0 TL Nöral TTS Hibrit Hoparlör Düğmesi */}
            <button
              type="button"
              onClick={() => void handleSpeakWord()}
              disabled={speakingKey === "word"}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white dark:from-[#E2C15A] dark:to-[#F6DB7B] dark:text-[#072A1B] text-xs font-extrabold shadow-[0_6px_16px_-4px_rgba(11,79,50,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] hover:scale-105 transition disabled:opacity-75"
              title={
                hasHumanDictAudio
                  ? "Gerçek İnsan Telaffuzunu Dinle (Free Dictionary API)"
                  : "Stüdyo Nöral Telaffuzu Dinle (0 TL)"
              }
            >
              {speakingKey === "word" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>{speakingKey === "word" ? "Ses..." : "Dinle"}</span>
            </button>

            {/* Frekans Rank & CEFR Rozeti */}
            <span className="crystal-badge inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-b from-[#FEF5D4] to-[#FBE7A5] dark:from-[#E2C15A]/25 dark:to-[#C89B2B]/15 text-[#7A5107] dark:text-[#F8DC7C] border border-[#C89B2B]/50 text-[11px] font-extrabold">
              Rank #{data.rank.toLocaleString("tr-TR")} • {data.cefr}
            </span>
          </div>
        </div>

        {/* EN & TR Temel Anlam Bloğu */}
        <div className="rounded-2xl liquid-pill p-3.5 text-center space-y-2">
          <p className="text-sm sm:text-[15px] font-bold text-[#13221B] dark:text-[#FFFDF7] leading-snug">
            {data.meaningEn}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {data.meaningsTr.map((m, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-lg bg-emerald-600/15 dark:bg-emerald-400/20 text-[#0B4F32] dark:text-emerald-200 text-xs font-bold border border-emerald-600/25 dark:border-emerald-400/30"
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Renkli Mücevher Cam Kutularla Morfoloji: Önek + Kök + İç-ek + Sonek */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4A5550] dark:text-[#B4D0C2]">
              Mücevher Yapı Taşları (Önek • Kök • İç-ek • Sonek)
            </span>
            <span className="text-[10px] font-bold text-[#9A6B10] dark:text-[#E2C15A]">
              {data.morphology.length} parça
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {data.morphology.map((part, idx) => {
              const st = getJewelMorphStyle(part.labelTr);
              return (
                <div
                  key={idx}
                  className={`jewel-glass-box rounded-2xl border px-3.5 py-2.5 ${st.box}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${st.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {part.labelTr}
                    </span>
                    <span className={`font-mono font-extrabold text-sm ${st.segment}`}>
                      {part.segment}
                    </span>
                  </div>
                  <p className={`text-[11.5px] mt-1.5 leading-snug font-medium ${st.text}`}>
                    {part.meaningTr}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================================================================
            LEXA AI BAĞLAMSAL CÜMLE ANALİZİ
            Sol kenar dikey ışıklı (FitMind AI.png) + Mini nefes alan enerji küresi (Energy.mp4)
           =================================================================== */}
        <div className="relative overflow-hidden rounded-2xl liquid-glass-elevated p-4 pl-5 space-y-2.5 border-[#C89B2B]/45 dark:border-emerald-400/35">
          {/* Sol Dikey Zümrüt-Altın Işık Şeridi (FitMind AI.png) */}
          <span
            aria-hidden="true"
            className="absolute left-1.5 top-3 bottom-3 w-1 rounded-full bg-gradient-to-b from-[#34D399] via-[#E2C15A] to-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.75)]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {/* Mini Nefes Alan 3B Enerji Küresi (Energy.mp4) */}
              <span
                aria-hidden="true"
                className="lexa-energy-orb w-5 h-5 shrink-0 inline-block"
              />
              <span className="text-xs font-extrabold tracking-tight text-[#0B4F32] dark:text-[#F6D773]">
                Lexa AI • Bağlamsal Cümle Analizi
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-brand/10 dark:bg-emerald-400/15 border border-emerald-brand/20 dark:border-emerald-400/30 text-[10px] font-bold text-[#0B4F32] dark:text-emerald-200 shrink-0">
              {lexaLive
                ? lexaCached
                  ? "Canlı Lexa • Önbellek"
                  : "Canlı Lexa AI ✓"
                : data.hasCuratedLexa
                ? "Hazır Vitrin Analizi"
                : "Cümle İçi Nüans"}
            </span>
          </div>

          {lexaLoading ? (
            <div className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-[#0B4F32] dark:text-emerald-200">
              <Loader2 className="w-4 h-4 animate-spin text-[#C89B2B] dark:text-[#F6D773] shrink-0" />
              <span>Lexa AI bu cümledeki bağlam nüansını çözümlüyor...</span>
            </div>
          ) : lexaLive ? (
            <div className="space-y-2">
              <p className="text-xs sm:text-[13px] text-[#1D3128] dark:text-[#EAF5EF] leading-relaxed font-semibold">
                {lexaLive.contextMeaningTr}
              </p>
              <p className="text-xs text-[#374C42] dark:text-[#CBE3D6] leading-relaxed">
                {lexaLive.idiomaticNuanceTr}
              </p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B4F32]/[0.07] dark:bg-white/[0.08] border border-[#C89B2B]/35 text-[11px] font-bold text-[#0B4F32] dark:text-[#F6D773]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Gramer Rolü: {lexaLive.grammarRoleTr}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-[13px] text-[#1D3128] dark:text-[#EAF5EF] leading-relaxed font-medium">
              {data.lexaContextTr}
            </p>
          )}

          {lexaNotice && (
            <div className="rounded-xl bg-amber-500/12 dark:bg-amber-400/15 border border-[#C89B2B]/45 px-3 py-2 text-[11.5px] text-amber-950 dark:text-[#FEF08A] space-y-1.5">
              <div className="flex items-start gap-2">
                {lexaNotice.locked && (
                  <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#9A6B10] dark:text-[#F6D773]" />
                )}
                <p className="leading-snug font-medium">{lexaNotice.message}</p>
              </div>
              {lexaNotice.locked && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    setActiveScreen(isGuest ? 1 : 13);
                  }}
                  className="text-[11px] font-extrabold underline text-[#0B4F32] dark:text-[#F6D773] hover:opacity-80 cursor-pointer"
                >
                  {isGuest
                    ? "Giriş Yap / Ücretsiz Hesap Aç →"
                    : "Shopier Kredi Paketlerini İncele →"}
                </button>
              )}
            </div>
          )}

          {!lexaLive && !lexaLoading && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => void runLiveLexaAnalysis()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-pill border border-[#C89B2B]/50 text-[11px] font-extrabold text-[#0B4F32] dark:text-[#F6D773] hover:border-[#C89B2B] hover:scale-[1.01] transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C89B2B] dark:text-[#F6D773]" />
                <span>Lexa AI ile Bu Cümleyi Analiz Et</span>
              </button>
            </div>
          )}
        </div>

        {/* Örnek Cümleler (EN + TR + Sesli Dinleme) */}
        <div className="space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4A5550] dark:text-[#B4D0C2]">
            Örnek Cümleler
          </p>
          <div className="space-y-2">
            {(lexaLive && lexaLive.examples.length > 0
              ? lexaLive.examples
              : data.examples
            ).map((ex, i) => (
              <div
                key={i}
                className="rounded-xl liquid-pill px-3.5 py-2.5 flex items-start justify-between gap-2.5 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold text-[#13221B] dark:text-[#FFFDF7] leading-snug">
                    {ex.en}
                  </p>
                  <p className="text-[#4A5550] dark:text-[#B4D0C2] leading-snug">
                    {ex.tr}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSpeakExample(ex.en, i)}
                  disabled={speakingKey === `ex-${i}`}
                  title="Örnek cümleyi stüdyo nöral sesle dinle"
                  aria-label="Örnek cümleyi dinle"
                  className="p-1.5 rounded-lg bg-emerald-brand/10 dark:bg-white/10 text-[#0B4F32] dark:text-[#E2C15A] hover:scale-105 transition shrink-0 disabled:opacity-70"
                >
                  {speakingKey === `ex-${i}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* En Altta Tek Satır Dış Sözlük Linkleri (Oxford • Cambridge • Tureng) */}
        <div className="pt-2 border-t border-[#C89B2B]/25 flex items-center justify-between gap-2 text-[11.5px]">
          <span className="text-[#4A5550] dark:text-[#B4D0C2] font-semibold shrink-0">
            Dış Sözlükler:
          </span>
          <div className="flex items-center gap-2.5 sm:gap-3 font-extrabold text-[#0B4F32] dark:text-[#F4D573] whitespace-nowrap">
            <a
              href={data.oxfordUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Oxford</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="opacity-45">•</span>
            <a
              href={data.cambridgeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Cambridge</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="opacity-45">•</span>
            <a
              href={data.turengUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Tureng</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {standaloneShowcase && (
          <p className="text-[11px] text-center text-[#4A5550] dark:text-[#B4D0C2]">
            Kitap Okuyucu&apos;da herhangi bir kelimeye dokunduğunuzda ses anında durur, arka sayfa buzlu cam gibi bulanıklaşır ve bu kart alttan kayarak açılır; kapattığınızda okuma kaldığı yerden devam eder.
          </p>
        )}
      </div>

      {/* =====================================================================
          5. SABİT ALT BAR: KAYDET (ÖĞRENİLİYOR) & BİLİNEN (YEŞİL)
         ===================================================================== */}
      <div className="relative z-20 shrink-0 px-6 py-3.5 border-t border-[#C89B2B]/30 bg-gradient-to-r from-[#FAF6EB]/95 via-[#FFFDF8]/95 to-[#EEF7F2]/95 dark:from-[#093221]/95 dark:via-[#0B3B27]/95 dark:to-[#072B1C]/95 backdrop-blur-xl">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setWordStatus(data.cleanWord, "learning")}
            className={`min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-extrabold border transition ${
              currentStatus === "learning"
                ? "bg-gradient-to-r from-[#C89B2B] via-[#DFAF37] to-[#B7881D] text-white border-[#FDE68A] shadow-[0_8px_20px_-4px_rgba(200,155,43,0.55),inset_0_1px_0_rgba(255,255,255,0.5)]"
                : "bg-gradient-to-b from-[#FEF5D6] to-[#FBE9AC] text-[#6E4905] border-[#C89B2B]/55 hover:brightness-105 dark:from-[#E2C15A]/25 dark:to-[#9A6B10]/25 dark:text-[#FEF08A] dark:border-[#E2C15A]/50"
            }`}
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {currentStatus === "learning" ? "Kaydedildi ✓" : "Kaydet (Öğreniliyor)"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setWordStatus(data.cleanWord, "known")}
            className={`min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-extrabold border transition ${
              currentStatus === "known"
                ? "bg-gradient-to-r from-[#059669] via-[#10B981] to-[#0B4F32] text-white border-emerald-300 shadow-[0_8px_20px_-4px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.5)]"
                : "bg-gradient-to-b from-[#E6FAEF] to-[#CFF4E1] text-[#084C30] border-emerald-500/45 hover:brightness-105 dark:from-emerald-500/25 dark:to-emerald-900/40 dark:text-emerald-200 dark:border-emerald-400/50"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {currentStatus === "known" ? "Bilinen (Yeşil ✓)" : "Bilinen (Yeşil)"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// OKUYUCU ÜSTÜNE ALTTAN KAYAN GERÇEK BUZLU CAM MODAL
// ============================================================================
export function BreezeDictionaryModal() {
  const { activeDictionaryCard, isDictionaryModalOpen, closeWordDictionary } = useLingo();

  useEffect(() => {
    if (!isDictionaryModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeWordDictionary();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDictionaryModalOpen, closeWordDictionary]);

  return (
    <AnimatePresence>
      {isDictionaryModalOpen && activeDictionaryCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeDictionaryCard.displayWord} sözlük kartı`}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-5"
        >
          {/* Arkadaki Kitap Sayfasını Gerçek Buzlu Cam Gibi Bulanıklaştıran Katman */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeWordDictionary}
            className="fixed inset-0 bg-[#0A2619]/40 dark:bg-[#020E08]/70 backdrop-blur-[10px]"
          />

          {/* Alttan Yay (Spring) Fiziğiyle Kayan Breeze Cam Levhası */}
          <motion.div
            initial={{ opacity: 0, y: 84, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 74, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="relative z-10 w-full max-w-[530px]"
          >
            <BreezeCardView
              data={activeDictionaryCard}
              onClose={closeWordDictionary}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
