"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlignJustify,
  AudioWaveform,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Focus,
  Gauge,
  Headphones,
  Image as ImageIcon,
  Info,
  Link2,
  Loader2,
  Mic,
  Minus,
  Pause,
  PauseCircle,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  ChunkHighlightStyle,
  PomodoroPhase,
  ReaderLineSpacing,
  useLingo,
} from "@/context/LingoContext";
import { BreezeCardView } from "@/components/BreezeDictionaryCard";
import { LingozeraCrest } from "@/components/LingozeraCrest";
import { lookupWordDetails } from "@/data/booksAndDictionary";
import {
  NARRATOR_VOICES,
  resolveNarratorVoice,
  type NarratorVoiceId,
} from "@/lib/tts/voices";
import type { AudioEngineMode } from "@/hooks/useNeuralAudioPlayer";

// ============================================================================
// 5 RENKLİ DEĞİŞTİRİLEBİLİR CAM FOSFOR TANIMLARI (Free tools... Mücevher Cam)
// ============================================================================
const HIGHLIGHT_OPTIONS: {
  id: ChunkHighlightStyle;
  label: string;
  shortLabel: string;
  swatchClass: string;
  chunkClass: string;
}[] = [
  {
    id: "honey",
    label: "Sıcak Bal Altını",
    shortLabel: "Bal",
    swatchClass:
      "bg-gradient-to-br from-[#FEF08A] via-[#FACC15] to-[#C89B2B] border-[#FDE68A] shadow-[0_0_12px_rgba(250,204,21,0.55)]",
    chunkClass: "chunk-glass-honey",
  },
  {
    id: "emerald",
    label: "Zümrüt Kristali",
    shortLabel: "Zümrüt",
    swatchClass:
      "bg-gradient-to-br from-[#6EE7B7] via-[#10B981] to-[#047857] border-[#A7F3D0] shadow-[0_0_12px_rgba(16,185,129,0.55)]",
    chunkClass: "chunk-glass-emerald",
  },
  {
    id: "sapphire",
    label: "Buz Safiri",
    shortLabel: "Safir",
    swatchClass:
      "bg-gradient-to-br from-[#BAE6FD] via-[#38BDF8] to-[#0284C7] border-[#E0F2FE] shadow-[0_0_12px_rgba(56,189,248,0.55)]",
    chunkClass: "chunk-glass-sapphire",
  },
  {
    id: "rose",
    label: "Gül Kuvars",
    shortLabel: "Gül",
    swatchClass:
      "bg-gradient-to-br from-[#FBCFE8] via-[#F472B6] to-[#BE185D] border-[#FCE7F3] shadow-[0_0_12px_rgba(244,114,182,0.55)]",
    chunkClass: "chunk-glass-rose",
  },
  {
    id: "laser",
    label: "Minimal Alt Lazer Çizgisi",
    shortLabel: "Lazer",
    swatchClass:
      "bg-gradient-to-br from-[#0B3B26] to-[#072418] border-[#E2C15A] shadow-[0_0_12px_rgba(226,193,90,0.45)]",
    chunkClass: "chunk-glass-laser",
  },
];

// Sıvı Cam Anahtar (Pomodoro Popover "Kitapla Eşitle" için)
function MiniLiquidSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-all duration-300 border ${
        checked
          ? "bg-gradient-to-r from-[#0B4F32] via-[#107A4D] to-[#10B981] border-gold/70 shadow-[0_4px_14px_-2px_rgba(16,185,129,0.55)]"
          : "bg-[#E9E2D2]/90 dark:bg-[#062216]/90 border-[#C89B2B]/35 shadow-inner"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`h-5 w-5 rounded-full ${
          checked
            ? "ml-auto bg-gradient-to-b from-white to-[#FDE68A] shadow"
            : "mr-auto bg-gradient-to-b from-white to-[#ECE6D8] dark:from-[#1B5C3F] dark:to-[#103C28] shadow"
        }`}
      />
    </button>
  );
}

// ============================================================================
// HİKÂYE SAHNE İLLÜSTRASYONU (Gerçek AI / Storage Görseli + Boş Kalmama Garantisi)
// ============================================================================
function inferImageKind(url?: string | null): "real_ai" | "svg_fallback" | "inline_fallback" {
  if (!url) return "inline_fallback";
  const lower = url.toLowerCase();
  if (
    lower.startsWith("data:image/svg+xml") ||
    /\.svg(?:[?#]|$)/i.test(lower)
  ) {
    return "svg_fallback";
  }
  return "real_ai";
}

function StoryIllustration({
  theme,
  imageUrl,
  caption,
  artStyle,
  pageNumber,
  compact,
  adminStatusText,
}: {
  theme: string;
  imageUrl?: string | null;
  caption: string;
  artStyle?: string;
  pageNumber?: number;
  compact: boolean;
  adminStatusText?: string | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showLiveImage = Boolean(imageUrl && !imgFailed);
  const imageKind = inferImageKind(imageUrl);
  const isGlacierScene =
    theme === "glacier_beast" ||
    /(glacier|glacies|ice|frozen|snow|buz|kar|fırtına|storm)/i.test(caption);
  const isAirshipScene = /(airship|flying|sky|cloud|hava gemisi|gökyüzü|bulut)/i.test(caption);

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className={`relative overflow-hidden rounded-2xl border border-[#C89B2B]/40 bg-gradient-to-br from-[#072A1B] via-[#0E5135] to-[#133A4B] text-white shadow-[0_14px_34px_-10px_rgba(7,42,27,0.45)] ${
        compact ? "p-3" : "p-4 sm:p-5"
      }`}
    >
      {/* Üst kristal ışık çizgisi */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-8 h-px bg-gradient-to-r from-transparent via-[#FDE68A]/75 to-transparent"
      />
      {showLiveImage ? (
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-[#052316] transition-all duration-300 ${
            compact ? "h-28 sm:h-32" : "aspect-[16/9] max-h-[340px]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl!}
            alt={caption}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="block w-full h-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-[#062218] via-[#0E4A34] to-[#123A4E] transition-all duration-300 ${
            compact ? "h-24 sm:h-28" : "h-44 sm:h-56"
          }`}
        >
          <svg
            viewBox="0 0 640 240"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full block"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="515" cy="54" r="24" fill="#FDE68A" fillOpacity="0.9" />
            <circle cx="515" cy="54" r="56" fill="#FDE68A" fillOpacity="0.18" />
            <circle cx="110" cy="42" r="2" fill="#FEF08A" fillOpacity="0.7" />
            <circle cx="240" cy="30" r="1.8" fill="#FEF08A" fillOpacity="0.6" />
            <circle cx="385" cy="48" r="2.2" fill="#FEF08A" fillOpacity="0.65" />
            {isAirshipScene && (
              <g transform="translate(230, 48)">
                <ellipse cx="64" cy="22" rx="56" ry="18" fill="#072118" stroke="#FDE68A" strokeWidth="1.5" />
                <rect x="44" y="44" width="40" height="10" rx="4" fill="#04150E" stroke="#FDE68A" strokeWidth="1.2" />
                <circle cx="56" cy="49" r="2" fill="#FDE68A" />
                <circle cx="64" cy="49" r="2" fill="#FDE68A" />
                <circle cx="72" cy="49" r="2" fill="#FDE68A" />
              </g>
            )}
            <path
              d="M0 195 L105 92 L205 162 L325 68 L445 160 L545 96 L640 168 V240 H0 Z"
              fill="#0B4F32"
              fillOpacity="0.82"
            />
            <path
              d="M0 220 L145 128 L275 190 L405 112 L525 186 L640 132 V240 H0 Z"
              fill="#052316"
              fillOpacity="0.92"
            />
            {isGlacierScene ? (
              <>
                <path
                  d="M40 84 Q200 28 360 76 T600 58"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeOpacity="0.7"
                  strokeLinecap="round"
                />
                <polygon points="325,68 355,162 445,160" fill="#7DD3FC" fillOpacity="0.18" />
              </>
            ) : (
              <>
                <path
                  d="M90 104 C180 78, 280 124, 385 90 C445 72, 515 92, 575 74"
                  stroke="#A7F3D0"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M140 132 C230 112, 325 148, 430 120"
                  stroke="#FDE68A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            )}
          </svg>
          {!compact && (
            <div className="absolute bottom-2.5 left-3 right-3 rounded-xl bg-[#041810]/70 backdrop-blur-md border border-[#FDE68A]/25 px-3 py-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#F8F5EC] truncate">
                {caption}
              </span>
              <span className="text-[10px] font-extrabold text-[#F6D773] shrink-0 uppercase">
                {artStyle || `Sayfa ${pageNumber ?? 1}`}
              </span>
            </div>
          )}
        </div>
      )}
      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-emerald-100/90">
        <span className="truncate">{caption}</span>
        <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[#F6D773] font-bold shrink-0">
          {imageKind === "real_ai" && showLiveImage
            ? "AI Sahne Görseli"
            : "Comprehensible Visual"}
        </span>
      </div>
      {adminStatusText && (
        <div className="mt-2 rounded-xl bg-black/30 border border-[#FDE68A]/35 px-3 py-1.5 flex items-center gap-2 text-[11px] text-[#FEF08A]">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#F6D773]" />
          <span className="leading-snug font-medium">
            <strong className="font-extrabold">Admin Görsel Durumu:</strong>{" "}
            {adminStatusText}
          </span>
        </div>
      )}
    </motion.div>
  );
}

// ============================================================================
// SIVI CAM ANLATICI SEÇİCİSİ & SES MOTORU DURUM ROZETİ (Motor 2)
// ============================================================================
function AudioModeBadge({ mode }: { mode: AudioEngineMode }) {
  if (mode === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 dark:bg-amber-400/20 border border-[#C89B2B]/50 text-[10.5px] font-extrabold text-[#7A5107] dark:text-[#FEF08A]">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span>Ses Hazırlanıyor...</span>
      </span>
    );
  }
  if (mode === "browser") {
    return (
      <span
        title="Bu metin 0 TL maliyet kuralı gereği cihazdaki en doğal İngilizce tarayıcı sesiyle okunur."
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/12 dark:bg-amber-400/15 border border-[#C89B2B]/40 text-[10.5px] font-extrabold text-[#7A5107] dark:text-[#F6D773]"
      >
        <Volume2 className="w-3 h-3" />
        <span>Tarayıcı Sesi</span>
      </span>
    );
  }
  return (
    <span
      title="0 TL Stüdyo Kalitesinde Nöral Seslendirme + Milisaniyelik Öbek Zamanlaması aktif"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/12 dark:bg-emerald-400/18 border border-emerald-600/35 dark:border-emerald-400/40 text-[10.5px] font-extrabold text-[#0B4F32] dark:text-emerald-200"
    >
      <AudioWaveform className="w-3 h-3 text-emerald-600 dark:text-emerald-300" />
      <span>Stüdyo Nöral Ses</span>
    </span>
  );
}

function NarratorVoiceSelector({
  voiceId,
  onSelect,
  disabled = false,
  openDirection = "up",
}: {
  voiceId: NarratorVoiceId;
  onSelect: (id: NarratorVoiceId) => void;
  disabled?: boolean;
  openDirection?: "up" | "down";
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const current = resolveNarratorVoice(voiceId);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  if (disabled) {
    return null;
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={`Anlatıcı Sesi: ${current.name} (${current.accentLabel})`}
        className="min-h-[38px] px-3 py-1.5 rounded-full liquid-pill text-[11px] font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 hover:border-[#C89B2B] transition"
      >
        <Mic className="w-3.5 h-3.5 text-[#0B4F32] dark:text-[#F6D773]" />
        <span>{current.flag}</span>
        <span>{current.name}</span>
        <span className="hidden sm:inline text-[10px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
          • {current.accentLabel}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-[#4A5550] dark:text-[#B4D0C2] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: openDirection === "up" ? 8 : -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: openDirection === "up" ? 6 : -6, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className={`absolute ${
              openDirection === "up" ? "bottom-full mb-2.5 right-0" : "top-full mt-2.5 right-0"
            } w-64 sm:w-72 rounded-[22px] liquid-glass-elevated p-3 space-y-2 z-50`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#0B4F32] dark:text-[#F6D773]">
                Stüdyo Anlatıcı Seçimi (0 TL)
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-0.5 rounded-md text-[#4A5550] dark:text-[#B4D0C2]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {NARRATOR_VOICES.map((v) => {
                const selected = v.id === voiceId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onSelect(v.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2 border transition flex items-start justify-between gap-2 ${
                      selected
                        ? "bg-gradient-to-r from-[#0B4F32]/15 to-[#10B981]/15 dark:from-[#E2C15A]/20 dark:to-emerald-500/15 border-[#C89B2B] shadow-sm"
                        : "liquid-pill border-transparent hover:border-[#C89B2B]/45"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#13221B] dark:text-[#FFFDF7]">
                        <span>{v.flag}</span>
                        <span>{v.name}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#0B4F32]/10 dark:bg-white/10 text-[#0B4F32] dark:text-[#F6D773]">
                          {v.accentLabel}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#4A5550] dark:text-[#B4D0C2] mt-0.5 leading-snug">
                        {v.descriptionTr}
                      </p>
                    </div>
                    {selected && (
                      <Check className="w-4 h-4 text-[#0B4F32] dark:text-[#F6D773] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// EKRAN 7: FERAH "ZEN AKADEMİK KİTAP" OKUYUCU & 5 RENKLİ CAM FOSFOR
// ============================================================================
export function Screen7InteractiveReader() {
  const {
    isAdmin,
    activeBook,
    currentPageIndex,
    setCurrentPageIndex,
    currentSentenceIndex,
    setCurrentSentenceIndex,
    currentChunkIndex,
    setCurrentChunkIndex,
    isPlayingAudio,
    setIsPlayingAudio,
    playbackSpeed,
    setPlaybackSpeed,
    isMuted,
    setIsMuted,
    autoPageTurn,
    setAutoPageTurn,
    loopSentence,
    setLoopSentence,
    autoPauseSentence,
    setAutoPauseSentence,
    chunkHighlightStyle,
    setChunkHighlightStyle,
    readerFontSize,
    setReaderFontSize,
    readerLineSpacing,
    setReaderLineSpacing,
    readerFocusMode,
    setReaderFocusMode,
    openWordDictionary,
    wordStatuses,
    readerFont,
    // Motor 2: Gerçek <audio> & Nöral Anlatıcı
    narratorVoice,
    setNarratorVoice,
    audioEngineMode,
    jumpToSentenceAndChunk,
    // Entegre Akıllı Pomodoro
    pomodoroSeconds,
    pomodoroRunning,
    pomodoroPhase,
    pomodoroWorkMinutes,
    pomodoroShortBreakMinutes,
    pomodoroLongBreakMinutes,
    pomodoroCyclesBeforeLongBreak,
    pomodoroSyncWithBook,
    bookRemainingMinutes,
    bookSuggestedBreakMinutes,
    togglePomodoro,
    resetPomodoro,
    setPomodoroPhase,
    updatePomodoroSettings,
    applyPomodoroPreset,
    togglePomodoroSyncWithBook,
    setActiveScreen,
  } = useLingo();

  const [subtitleMode, setSubtitleMode] = useState<"both" | "en_only" | "hidden">("both");
  const [trUnblurred, setTrUnblurred] = useState<boolean>(false);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [visualState, setVisualState] = useState<"expanded" | "compact" | "hidden">("expanded");
  const [pomoPopoverOpen, setPomoPopoverOpen] = useState<boolean>(false);
  const [highlightPopoverOpen, setHighlightPopoverOpen] = useState<boolean>(false);

  const pomoRef = useRef<HTMLDivElement | null>(null);
  const highlightRef = useRef<HTMLDivElement | null>(null);

  const page = activeBook.pages[currentPageIndex] || activeBook.pages[0];
  const activeSentence = page.sentences[currentSentenceIndex] || page.sentences[0];
  const activeHighlightOption =
    HIGHLIGHT_OPTIONS.find((h) => h.id === chunkHighlightStyle) || HIGHLIGHT_OPTIONS[0];

  // Dışarı tıklayınca üst bar açılır cam pencerelerini kapat
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (pomoRef.current && !pomoRef.current.contains(e.target as Node)) {
        setPomoPopoverOpen(false);
      }
      if (highlightRef.current && !highlightRef.current.contains(e.target as Node)) {
        setHighlightPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const goPrevPage = () => {
    if (currentPageIndex > 0) {
      setSlideDir(-1);
      setCurrentPageIndex(currentPageIndex - 1);
      setCurrentSentenceIndex(0);
      setCurrentChunkIndex(0);
    }
  };

  const goNextPage = () => {
    if (currentPageIndex < activeBook.pages.length - 1) {
      setSlideDir(1);
      setCurrentPageIndex(currentPageIndex + 1);
      setCurrentSentenceIndex(0);
      setCurrentChunkIndex(0);
    }
  };

  // Klavye Sağ / Sol Ok Desteği (input içindeyken tetiklenmez)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        goNextPage();
      } else if (e.key === "ArrowLeft") {
        goPrevPage();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPageIndex, activeBook.pages.length]);

  useEffect(() => {
    setTrUnblurred(false);
  }, [currentPageIndex, currentSentenceIndex]);

  const goPrevSentence = () => {
    if (currentSentenceIndex > 0) {
      jumpToSentenceAndChunk(currentSentenceIndex - 1, 0);
    } else if (currentPageIndex > 0) {
      const prevP = activeBook.pages[currentPageIndex - 1];
      setSlideDir(-1);
      setCurrentPageIndex(currentPageIndex - 1);
      setCurrentSentenceIndex(Math.max(0, prevP.sentences.length - 1));
      setCurrentChunkIndex(0);
    }
  };

  const goNextSentence = () => {
    if (currentSentenceIndex < page.sentences.length - 1) {
      jumpToSentenceAndChunk(currentSentenceIndex + 1, 0);
    } else if (currentPageIndex < activeBook.pages.length - 1) {
      setSlideDir(1);
      setCurrentPageIndex(currentPageIndex + 1);
      setCurrentSentenceIndex(0);
      setCurrentChunkIndex(0);
    }
  };

  const cycleLineSpacing = () => {
    const order: ReaderLineSpacing[] = ["compact", "relaxed", "zen"];
    const next = order[(order.indexOf(readerLineSpacing) + 1) % order.length];
    setReaderLineSpacing(next);
  };

  const cycleVisualState = () => {
    const order: ("expanded" | "compact" | "hidden")[] = ["expanded", "compact", "hidden"];
    const next = order[(order.indexOf(visualState) + 1) % order.length];
    setVisualState(next);
  };

  const lineHeightValue =
    readerLineSpacing === "compact" ? 1.72 : readerLineSpacing === "relaxed" ? 2.02 : 2.3;
  const lineSpacingLabel =
    readerLineSpacing === "compact" ? "Normal" : readerLineSpacing === "relaxed" ? "Rahat" : "Zen";

  const visualStateLabel =
    visualState === "expanded" ? "Görsel: Tam" : visualState === "compact" ? "Görsel: Küçük" : "Görsel: Gizli";

  const pomoMin = String(Math.floor(pomodoroSeconds / 60)).padStart(2, "0");
  const pomoSec = String(pomodoroSeconds % 60).padStart(2, "0");

  const readerFontFamily =
    readerFont === "Literata"
      ? '"Literata", Georgia, serif'
      : readerFont === "Lora"
      ? '"Lora", Georgia, serif'
      : readerFont === "Playfair Display"
      ? '"Playfair Display", Georgia, serif'
      : '"Plus Jakarta Sans", sans-serif';

  // Cümleleri ferah paragraf nefes bloklarına böl (2 cümlelik akademik paragraf ritmi)
  const sentenceParagraphs = useMemo(() => {
    const groups: { sentence: (typeof page.sentences)[number]; index: number }[][] = [];
    page.sentences.forEach((sentence, index) => {
      const pIdx = Math.floor(index / 2);
      if (!groups[pIdx]) groups[pIdx] = [];
      groups[pIdx].push({ sentence, index });
    });
    return groups;
  }, [page.sentences]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* =====================================================================
          1. TEK İNCE YÜZER BUZLU CAM ÜST ŞERİT (Zen Okuyucu Araç Çubuğu)
         ===================================================================== */}
      <div className="relative z-30 rounded-[22px] liquid-glass-elevated px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Sol: Minimal Kitap Künyesi */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="crystal-badge px-2.5 py-1 rounded-xl bg-gradient-to-br from-[#0B4F32] to-[#116D44] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B] text-[11px] font-extrabold shrink-0">
            {activeBook.level}
          </span>
          <div className="min-w-0">
            <h1 className="font-serif font-bold text-sm sm:text-base text-[#13221B] dark:text-[#FAF7F0] truncate max-w-[165px] sm:max-w-[230px]">
              {activeBook.title}
            </h1>
            <p className="text-[10.5px] font-semibold text-[#4A5550] dark:text-[#B4D0C2] truncate">
              Sayfa {currentPageIndex + 1}/{activeBook.pages.length} • Klavye ←/→
            </p>
          </div>
        </div>

        {/* Sağ: Kompakt Zen Okuma Araçları (A-/A+, Satır Aralığı, Odak, Görsel, 5 Fosfor, Pomodoro, Ses Modu) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Anlık Yazı Boyutu (A- / A+) */}
          <div className="inline-flex items-center rounded-xl liquid-pill p-0.5">
            <button
              type="button"
              onClick={() => setReaderFontSize(readerFontSize - 1)}
              title="Yazı Boyutunu Küçült"
              className="px-2 py-1 rounded-lg text-[11px] font-extrabold text-[#13221B] dark:text-[#FAF7F0] hover:bg-emerald-brand/10 dark:hover:bg-white/10 transition"
            >
              A-
            </button>
            <span className="px-1 text-[10px] font-bold text-[#9A6B10] dark:text-[#E2C15A] tabular-nums">
              {readerFontSize}
            </span>
            <button
              type="button"
              onClick={() => setReaderFontSize(readerFontSize + 1)}
              title="Yazı Boyutunu Büyüt"
              className="px-2 py-1 rounded-lg text-[11px] font-extrabold text-[#13221B] dark:text-[#FAF7F0] hover:bg-emerald-brand/10 dark:hover:bg-white/10 transition"
            >
              A+
            </button>
          </div>

          {/* Satır Aralığı */}
          <button
            type="button"
            onClick={cycleLineSpacing}
            title="Satır Aralığını Değiştir (Normal / Rahat / Zen)"
            className="min-h-[34px] px-2.5 py-1 rounded-xl liquid-pill text-[11px] font-bold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1 hover:border-gold transition"
          >
            <AlignJustify className="w-3.5 h-3.5 text-[#0B4F32] dark:text-[#E2C15A]" />
            <span className="hidden sm:inline">{lineSpacingLabel}</span>
          </button>

          {/* Odak Modu (Chat ui ux.jpg — aktif cümle net, diğerleri sakinleşir) */}
          <button
            type="button"
            onClick={() => setReaderFocusMode(!readerFocusMode)}
            title="Odak Modu: Yalnızca aktif cümleyi netleştirir, diğer satırları sakinleştirir"
            className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 border transition ${
              readerFocusMode
                ? "bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white border-[#E2C15A]/70 shadow-[0_6px_16px_-4px_rgba(16,185,129,0.5)] dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B]"
                : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
            }`}
          >
            <Focus className="w-3.5 h-3.5" />
            <span>Odak</span>
          </button>

          {/* Hikâye Görselini Tek Tıkla Küçült / Gizle */}
          {activeBook.visualMode !== "Sadece Yazı" && (
            <button
              type="button"
              onClick={cycleVisualState}
              title="Hikâye görselini küçült veya gizle"
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition ${
                visualState === "hidden"
                  ? "bg-amber-500/15 border-[#C89B2B]/50 text-[#7A5107] dark:text-[#F6D773]"
                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#0B4F32] dark:text-[#E2C15A]" />
              <span className="hidden md:inline">{visualStateLabel}</span>
            </button>
          )}

          {/* 5 Renkli Mücevher Cam Fosfor Seçicisi (Açılır Mücevher Kutu Menüsü) */}
          <div ref={highlightRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setHighlightPopoverOpen((v) => !v);
                setPomoPopoverOpen(false);
              }}
              title={`Aktif Fosfor: ${activeHighlightOption.label}`}
              className="min-h-[34px] px-2.5 py-1 rounded-xl liquid-pill text-[11px] font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 hover:border-gold transition"
            >
              <span
                className={`w-3.5 h-3.5 rounded-[5px] border flex items-center justify-center ${activeHighlightOption.swatchClass}`}
              >
                {activeHighlightOption.id === "laser" && (
                  <span className="w-2.5 h-[2px] rounded-full bg-gradient-to-r from-[#34D399] to-[#FDE047]" />
                )}
              </span>
              <span className="hidden sm:inline">Fosfor</span>
            </button>

            <AnimatePresence>
              {highlightPopoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2.5 w-72 sm:w-80 rounded-[22px] liquid-glass-elevated p-3.5 space-y-2.5 z-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B4F32] dark:text-[#F6D773]">
                      5 Renkli Cam Fosfor Seçicisi
                    </span>
                    <button
                      type="button"
                      onClick={() => setHighlightPopoverOpen(false)}
                      className="p-1 rounded-lg text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 5 Mücevher Cam Kare (Free tools that built You a $100K business.jpg) */}
                  <div className="grid grid-cols-5 gap-2">
                    {HIGHLIGHT_OPTIONS.map((opt) => {
                      const selected = opt.id === chunkHighlightStyle;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setChunkHighlightStyle(opt.id);
                          }}
                          title={opt.label}
                          className={`group flex flex-col items-center gap-1.5 p-1.5 rounded-2xl border transition ${
                            selected
                              ? "bg-[#0B4F32]/10 dark:bg-white/15 border-[#C89B2B] shadow-sm"
                              : "border-transparent hover:bg-[#0B4F32]/5 dark:hover:bg-white/5"
                          }`}
                        >
                          <div
                            className={`jewel-glass-box w-9 h-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${opt.swatchClass}`}
                          >
                            {opt.id === "laser" ? (
                              <span className="w-5 h-[3px] rounded-full bg-gradient-to-r from-[#34D399] via-[#FDE047] to-[#10B981] shadow-[0_0_8px_#FDE047]" />
                            ) : selected ? (
                              <Check className="w-4 h-4 text-[#072A1B] drop-shadow" strokeWidth={3} />
                            ) : null}
                          </div>
                          <span className="text-[10px] font-bold text-[#13221B] dark:text-[#EAF5EF] leading-none">
                            {opt.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2] bg-[#0B4F32]/[0.05] dark:bg-white/[0.06] rounded-xl px-2.5 py-1.5 font-medium">
                    Seçili: <strong className="text-[#0B4F32] dark:text-[#F6D773]">{activeHighlightOption.label}</strong>
                    {activeHighlightOption.id === "laser"
                      ? " — Arka plan boyanmaz, aktif öbeğin altında ışık çizgisi kayar."
                      : " — Yarı saydam sıvı cam kapsül öbekten öbeğe kayar."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Entegre Akıllı Pomodoro Canlı Sayaç Kapsülü + Açılır Cam Panel */}
          <div ref={pomoRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setPomoPopoverOpen((v) => !v);
                setHighlightPopoverOpen(false);
              }}
              title="Akıllı Pomodoro & Kitapla Eşitle Ayarları"
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 border transition ${
                pomodoroRunning
                  ? "bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] text-[#5C3B04] border-[#C89B2B] shadow-[0_0_16px_-2px_rgba(250,204,21,0.55)] dark:from-[#E2C15A]/30 dark:to-[#C89B2B]/20 dark:text-[#FEF08A]"
                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-[#C89B2B] dark:text-[#F6D773]" />
                {pomodoroRunning && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                )}
              </span>
              <span className="font-mono tabular-nums">
                {pomoMin}:{pomoSec}
              </span>
              {pomodoroSyncWithBook && (
                <Link2 className="w-3 h-3 text-emerald-600 dark:text-emerald-300" />
              )}
            </button>

            <AnimatePresence>
              {pomoPopoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2.5 w-[310px] sm:w-[340px] rounded-[24px] liquid-glass-elevated p-4 space-y-3.5 z-50"
                >
                  {/* Başlık & Kapat */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#C89B2B] dark:text-[#F6D773]" />
                      <span className="text-xs font-extrabold text-[#13221B] dark:text-white">
                        Akıllı Pomodoro Stüdyosu
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPomoPopoverOpen(false)}
                      className="p-1 rounded-lg text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Aşama Sekmeleri */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-full liquid-input">
                    {(
                      [
                        { id: "work", label: "Odak" },
                        { id: "short_break", label: "Kısa Mola" },
                        { id: "long_break", label: "Uzun Mola" },
                      ] as { id: PomodoroPhase; label: string }[]
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPomodoroPhase(t.id)}
                        className={`py-1 rounded-full text-[11px] font-extrabold transition ${
                          pomodoroPhase === t.id
                            ? "bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B]"
                            : "text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Büyük Sayaç + Başlat/Sıfırla */}
                  <div className="flex items-center justify-between gap-2 rounded-2xl liquid-pill px-3.5 py-2.5">
                    <span className="font-mono text-2xl font-extrabold text-[#0B4F32] dark:text-[#FFF8E4] tabular-nums">
                      {pomoMin}:{pomoSec}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={togglePomodoro}
                        className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#10B981] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B] text-xs font-extrabold inline-flex items-center gap-1 shadow-sm"
                      >
                        {pomodoroRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Duraklat</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Başlat</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={resetPomodoro}
                        title="Sıfırla"
                        className="p-1.5 rounded-full liquid-input text-[#13221B] dark:text-[#FAF7F0]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Kitapla Eşitle Anahtarı */}
                  <div className="rounded-2xl bg-emerald-600/10 dark:bg-emerald-400/15 border border-emerald-600/25 dark:border-emerald-400/30 p-3 flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0B4F32] dark:text-emerald-200 flex items-center gap-1">
                        <Link2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Kitapla Eşitle</span>
                      </p>
                      <p className="text-[10.5px] text-[#4A5550] dark:text-[#B4D0C2] leading-snug mt-0.5">
                        Kalan <strong>{bookRemainingMinutes} dk</strong> +{" "}
                        <strong>{bookSuggestedBreakMinutes} dk</strong> mola otomatik kurulur.
                      </p>
                    </div>
                    <MiniLiquidSwitch
                      checked={pomodoroSyncWithBook}
                      onChange={togglePomodoroSyncWithBook}
                      label="Pomodoroyu aktif kitabın kalan süresine eşitle"
                    />
                  </div>

                  {/* Hazır Kapsüller */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { w: 25, s: 5, l: 15, label: "25 / 5" },
                      { w: 50, s: 10, l: 20, label: "50 / 10" },
                      { w: 15, s: 3, l: 12, label: "15 / 3" },
                    ].map((p) => {
                      const active =
                        !pomodoroSyncWithBook &&
                        pomodoroWorkMinutes === p.w &&
                        pomodoroShortBreakMinutes === p.s;
                      return (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => applyPomodoroPreset(p.w, p.s, p.l)}
                          className={`py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                            active
                              ? "bg-[#0B4F32] text-white border-[#E2C15A] dark:bg-[#E2C15A]/25 dark:text-[#F6D773]"
                              : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
                          }`}
                        >
                          {p.label} dk
                        </button>
                      );
                    })}
                  </div>

                  {/* Serbest Süre İnce Ayarları (Çalışma, Kısa, Uzun, Döngü) */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-xl liquid-pill p-2 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#4A5550] dark:text-[#B4D0C2]">Çalışma</span>
                        <span className="text-[#0B4F32] dark:text-[#F6D773]">{pomodoroWorkMinutes} dk</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ workMinutes: pomodoroWorkMinutes - 5 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="range"
                          min={5}
                          max={90}
                          value={pomodoroWorkMinutes}
                          onChange={(e) => updatePomodoroSettings({ workMinutes: Number(e.target.value) })}
                          className="flex-1 w-full accent-[#0B4F32] dark:accent-[#E2C15A]"
                        />
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ workMinutes: pomodoroWorkMinutes + 5 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl liquid-pill p-2 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#4A5550] dark:text-[#B4D0C2]">Kısa Mola</span>
                        <span className="text-[#9A6B10] dark:text-[#F6D773]">{pomodoroShortBreakMinutes} dk</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ shortBreakMinutes: pomodoroShortBreakMinutes - 1 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="range"
                          min={3}
                          max={20}
                          value={pomodoroShortBreakMinutes}
                          onChange={(e) => updatePomodoroSettings({ shortBreakMinutes: Number(e.target.value) })}
                          className="flex-1 w-full accent-[#0B4F32] dark:accent-[#E2C15A]"
                        />
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ shortBreakMinutes: pomodoroShortBreakMinutes + 1 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl liquid-pill p-2 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#4A5550] dark:text-[#B4D0C2]">Uzun Mola</span>
                        <span className="text-[#9A6B10] dark:text-[#F6D773]">{pomodoroLongBreakMinutes} dk</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ longBreakMinutes: pomodoroLongBreakMinutes - 5 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="range"
                          min={10}
                          max={45}
                          value={pomodoroLongBreakMinutes}
                          onChange={(e) => updatePomodoroSettings({ longBreakMinutes: Number(e.target.value) })}
                          className="flex-1 w-full accent-[#0B4F32] dark:accent-[#E2C15A]"
                        />
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ longBreakMinutes: pomodoroLongBreakMinutes + 5 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl liquid-pill p-2 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#4A5550] dark:text-[#B4D0C2]">Uzun Döngü</span>
                        <span className="text-[#0B4F32] dark:text-[#F6D773]">{pomodoroCyclesBeforeLongBreak} tur</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ cyclesBeforeLongBreak: pomodoroCyclesBeforeLongBreak - 1 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="range"
                          min={2}
                          max={6}
                          value={pomodoroCyclesBeforeLongBreak}
                          onChange={(e) => updatePomodoroSettings({ cyclesBeforeLongBreak: Number(e.target.value) })}
                          className="flex-1 w-full accent-[#0B4F32] dark:accent-[#E2C15A]"
                        />
                        <button
                          type="button"
                          onClick={() => updatePomodoroSettings({ cyclesBeforeLongBreak: pomodoroCyclesBeforeLongBreak + 1 })}
                          className="w-6 h-6 rounded-md liquid-input flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sadece Ses Moduna Tek Tık Geçiş (Ekran 8) */}
          <button
            type="button"
            onClick={() => setActiveScreen(8)}
            title="Sadece Sesli Kitap Modu (Dinleme Kası)"
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-gradient-to-r from-[#0B4F32]/15 to-[#10B981]/15 dark:from-emerald-400/20 dark:to-[#E2C15A]/15 text-[#0B4F32] dark:text-emerald-200 border border-[#0B4F32]/25 dark:border-emerald-400/35 text-[11px] font-extrabold inline-flex items-center gap-1 hover:bg-[#0B4F32] hover:text-white dark:hover:bg-[#E2C15A] dark:hover:text-[#072A1B] transition"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Ses Modu</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          2. FERAH "ZEN AKADEMİK KİTAP" SAYFASI
          Geniş kenar boşlukları, rahat paragraf nefesi, 5 renkli cam fosfor
         ===================================================================== */}
      <div className="relative overflow-hidden rounded-[28px] liquid-glass-elevated px-6 py-7 sm:px-12 sm:py-10 md:px-16 md:py-12">
        {/* Üst ince altın kristal kenar parıltısı */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#E2C15A]/75 to-transparent"
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${activeBook.id}-page-${currentPageIndex}`}
            initial={{ opacity: 0, x: slideDir * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: slideDir * -36 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7 max-w-[66ch] mx-auto"
          >
            {/* Bölüm Üst Başlığı + Aktif Fosfor & Ses Motoru Göstergesi */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C89B2B]/25">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#9A6B10] dark:text-[#E2C15A]">
                  {page.chapterHeading}
                </span>
                <AudioModeBadge mode={audioEngineMode} />
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full border ${activeHighlightOption.swatchClass}`}
                  />
                  <span>{activeHighlightOption.label}</span>
                </span>
                <span className="opacity-40">•</span>
                <span>Kelimeye Tıkla → Breeze</span>
              </div>
            </div>

            {/* Hikâye Görseli (Tek Tıkla Küçültülebilir / Gizlenebilir — Boş Kalmama Garantili) */}
            {(() => {
              const resolvedPageImageUrl =
                page.illustrationUrl ||
                (currentPageIndex === 0 ? activeBook.coverImageUrl : null);
              const isRichVisualBook =
                activeBook.visualMode === "Bol Görselli Stüdyo";
              const shouldShowIllustrationBox =
                activeBook.visualMode !== "Sadece Yazı" &&
                visualState !== "hidden" &&
                (Boolean(resolvedPageImageUrl) ||
                  isRichVisualBook ||
                  currentPageIndex === 0 ||
                  !activeBook.coverImageUrl);

              let adminStatusText: string | null = null;
              if (isAdmin && activeBook.visualMode !== "Sadece Yazı") {
                if (activeBook.adminImageStatusTr) {
                  adminStatusText = activeBook.adminImageStatusTr;
                } else {
                  const kind = inferImageKind(
                    resolvedPageImageUrl || activeBook.coverImageUrl
                  );
                  if (kind === "real_ai") {
                    adminStatusText =
                      "Gerçek AI görseller Cloudflare Workers AI (FLUX) ile üretildi.";
                  } else if (kind === "svg_fallback") {
                    adminStatusText =
                      "Cloudflare FLUX erişilemedi, 0 TL stilize sahne yedeği kullanıldı.";
                  } else {
                    adminStatusText =
                      "Bu vitrin kitabında 0 TL stilize sahne çizimi kullanılıyor.";
                  }
                }
              }

              return (
                <AnimatePresence initial={false}>
                  {shouldShowIllustrationBox && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <StoryIllustration
                        theme={page.illustrationTheme}
                        imageUrl={resolvedPageImageUrl}
                        caption={page.illustrationCaption}
                        artStyle={activeBook.artStyle}
                        pageNumber={page.pageNumber}
                        compact={visualState === "compact"}
                        adminStatusText={adminStatusText}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              );
            })()}

            {/* Zen Kitap Metni: Ferah Paragraflar + Odak Modu + 5 Renkli Cam Fosfor */}
            <div
              style={{
                fontFamily: readerFontFamily,
                fontSize: `${readerFontSize}px`,
                lineHeight: lineHeightValue,
              }}
              className="text-[#13221B] dark:text-[#F6F2E9] space-y-6 tracking-[0.005em]"
            >
              {sentenceParagraphs.map((paragraph, pIdx) => (
                <p key={pIdx} className="leading-[inherit]">
                  {paragraph.map(({ sentence: sent, index: sIdx }) => {
                    const isActiveSentence = sIdx === currentSentenceIndex;
                    const dimmedByFocus = readerFocusMode && !isActiveSentence;

                    return (
                      <span
                        key={sent.id}
                        className={`inline transition-opacity duration-300 ${
                          dimmedByFocus
                            ? "opacity-30 hover:opacity-75"
                            : "opacity-100"
                        }`}
                      >
                        {sent.chunks.map((chunk, cIdx) => {
                          const isHighlightedChunk =
                            isActiveSentence && cIdx === currentChunkIndex;
                          const tokens = chunk.split(" ");

                          const chunkStyleClass = isHighlightedChunk
                            ? `chunk-glass-base ${activeHighlightOption.chunkClass}`
                            : isActiveSentence && chunkHighlightStyle !== "laser"
                            ? "rounded-lg px-0.5 bg-[#0B4F32]/[0.04] dark:bg-white/[0.04] transition-colors duration-200"
                            : "transition-colors duration-200";

                          return (
                            <span
                              key={`${sent.id}-c-${cIdx}`}
                              onClick={() => {
                                jumpToSentenceAndChunk(sIdx, cIdx);
                              }}
                              className={`inline ${chunkStyleClass}`}
                            >
                              {tokens.map((tok, tIdx) => {
                                const clean = tok
                                  .replace(/[^a-zA-Z'-]/g, "")
                                  .toLowerCase();
                                const status = wordStatuses[clean];
                                return (
                                  <React.Fragment key={tIdx}>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentSentenceIndex(sIdx);
                                        setCurrentChunkIndex(cIdx);
                                        openWordDictionary(tok, sent.en, sent.tr);
                                      }}
                                      className={`inline rounded-md px-[2px] transition-colors hover:bg-[#0B4F32]/15 dark:hover:bg-[#E2C15A]/25 cursor-pointer ${
                                        status === "learning"
                                          ? "underline decoration-[#C89B2B] dark:decoration-[#F6D773] decoration-2 underline-offset-[5px]"
                                          : status === "known"
                                          ? "hover:text-emerald-700 dark:hover:text-emerald-300"
                                          : ""
                                      }`}
                                    >
                                      {tok}
                                    </button>
                                    {tIdx < tokens.length - 1 ? " " : ""}
                                  </React.Fragment>
                                );
                              })}
                            </span>
                          );
                        })}
                        {" "}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Sayfa Altı Zarif Sayfa Çevirme Çubuğu */}
        <div className="mt-9 pt-5 border-t border-[#C89B2B]/22 max-w-[66ch] mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrevPage}
            disabled={currentPageIndex === 0}
            className="min-h-[42px] px-4 py-2 rounded-full liquid-pill text-xs font-extrabold text-[#13221B] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 disabled:opacity-35 hover:scale-[1.02] transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Önceki (←)</span>
          </button>

          <div className="flex items-center gap-1.5">
            {activeBook.pages.map((p, idx) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => {
                  setSlideDir(idx >= currentPageIndex ? 1 : -1);
                  setCurrentPageIndex(idx);
                  setCurrentSentenceIndex(0);
                  setCurrentChunkIndex(0);
                }}
                aria-label={`Sayfa ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === currentPageIndex
                    ? "w-7 bg-gradient-to-r from-[#0B4F32] to-[#10B981] dark:from-[#E2C15A] dark:to-[#34D399]"
                    : "w-2 bg-[#0B4F32]/20 dark:bg-white/25 hover:bg-[#C89B2B]/60"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNextPage}
            disabled={currentPageIndex === activeBook.pages.length - 1}
            className="min-h-[42px] px-4 py-2 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B] text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-35 shadow-sm hover:scale-[1.02] transition"
          >
            <span>Sonraki (→)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =====================================================================
          3. KİTAP ALTI ÇİFT ALTYAZI ŞERİDİ (EN Net + Üstüne Gelince Açılan Bulanık TR)
         ===================================================================== */}
      <div className="rounded-[24px] liquid-glass p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0B4F32] dark:text-[#F6D773] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Çift Altyazı Şeridi • Cümle {currentSentenceIndex + 1} / {page.sentences.length}
            </span>
          </span>

          <div className="inline-flex items-center gap-1 p-1 rounded-full liquid-input">
            {[
              { id: "both", label: "EN + Bulanık TR" },
              { id: "en_only", label: "Sadece EN" },
              { id: "hidden", label: "Gizle" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSubtitleMode(m.id as "both" | "en_only" | "hidden")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition ${
                  subtitleMode === m.id
                    ? "bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B] shadow-sm"
                    : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {subtitleMode === "hidden" ? (
          <p className="text-xs text-center text-[#4A5550] dark:text-[#B4D0C2] py-2 inline-flex w-full items-center justify-center gap-1.5 font-medium">
            <EyeOff className="w-3.5 h-3.5" />
            <span>Altyazılar saf İngilizce odağı için gizlendi.</span>
          </p>
        ) : (
          <div className="space-y-2.5 text-center">
            <p className="text-sm sm:text-base font-bold text-[#13221B] dark:text-[#FFFDF7] leading-relaxed">
              {activeSentence.en}
            </p>
            {subtitleMode === "both" && (
              <div
                onClick={() => setTrUnblurred((u) => !u)}
                onMouseEnter={() => setTrUnblurred(true)}
                onMouseLeave={() => setTrUnblurred(false)}
                className="cursor-pointer rounded-2xl liquid-input px-4 py-2.5 transition hover:border-[#C89B2B]/55"
                title="Türkçe çeviriyi net görmek için üzerine gelin veya dokunun"
              >
                <p
                  className={`text-xs sm:text-sm transition-all duration-200 select-none ${
                    trUnblurred
                      ? "blur-0 text-[#0B4F32] dark:text-[#F6D773] font-semibold"
                      : "blur-[5px] text-[#4A5550] dark:text-[#B4D0C2]"
                  }`}
                >
                  {activeSentence.tr}
                </p>
                {!trUnblurred && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#9A6B10] dark:text-[#E2C15A] mt-1">
                    <Eye className="w-3 h-3" />
                    Türkçe anlam için üzerine gelin veya dokunun
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =====================================================================
          4. YÜZER SIVI CAM SES & CÜMLE KONTROL BARI (TAŞMASIZ 2 KATMANLI DÜZEN)
          Referanslar: Neon overlays for edits.jpg (Cam Oynat Küresi)
                       Black and light purple app icons.jpg (Işıklı hız/ses barı)
         ===================================================================== */}
      <div className="relative z-20 rounded-[26px] liquid-glass-elevated p-4 sm:p-5 space-y-3.5">
        {/* 1. Satır: Merkez Sıvı Cam Oynat Küresi + Cümle Gezinme + Tekrarla + Auto-Pause */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={goPrevSentence}
            title="Önceki Cümle"
            aria-label="Önceki Cümle"
            className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* İçi Sıvı Zümrüt-Altın Işık Dolu 3B Cam Küre Play/Pause Butonu */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            whileHover={{ scale: 1.06 }}
            onClick={() => setIsPlayingAudio(!isPlayingAudio)}
            aria-label={isPlayingAudio ? "Okumayı Duraklat" : "Öbek Vurgulu Okumayı Başlat"}
            title={isPlayingAudio ? "Duraklat" : "Öbek Vurgulu Oku"}
            className="liquid-play-orb w-14 h-14 flex items-center justify-center text-white shrink-0"
          >
            <span className="relative z-10 flex items-center justify-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]">
              {isPlayingAudio && audioEngineMode === "loading" ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isPlayingAudio ? (
                <Pause className="w-6 h-6 fill-white" />
              ) : (
                <Play className="w-6 h-6 ml-0.5 fill-white" />
              )}
            </span>
          </motion.button>

          <button
            type="button"
            onClick={goNextSentence}
            title="Sonraki Cümle"
            aria-label="Sonraki Cümle"
            className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setLoopSentence(!loopSentence)}
            title="Mevcut Cümleyi Tekrarla (Loop)"
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border transition ${
              loopSentence
                ? "bg-gradient-to-r from-[#059669] to-[#10B981] text-white border-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.5)]"
                : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>Tekrarla</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoPauseSentence(!autoPauseSentence)}
            title="Her cümle sonunda sindirmeniz için otomatik duraklatır"
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border transition ${
              autoPauseSentence
                ? "bg-gradient-to-r from-[#C89B2B] to-[#E2C15A] text-[#1A1302] border-[#FEF08A] shadow-[0_0_16px_rgba(226,193,90,0.5)]"
                : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
            }`}
          >
            <PauseCircle className="w-3.5 h-3.5" />
            <span>Auto-Pause</span>
          </button>
        </div>

        {/* İnce Kristal Ayırıcı */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C89B2B]/30 to-transparent" />

        {/* 2. Satır: Işıklı Hız (0.75x–2.0x) & Ses + Manuel/Otomatik Geçiş */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? "Sesi Aç" : "Sessize Al"}
              aria-label={isMuted ? "Sesi Aç" : "Sessize Al"}
              className={`min-w-[38px] min-h-[38px] rounded-full border flex items-center justify-center transition ${
                isMuted
                  ? "bg-rose-600/90 border-rose-300 text-white shadow-[0_0_16px_rgba(225,29,72,0.45)]"
                  : "liquid-pill text-[#0B4F32] dark:text-[#F6D773] hover:scale-105"
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <div className="inline-flex items-center gap-1 p-1 rounded-full liquid-input">
              {[0.75, 1, 1.25, 1.5, 2].map((spd) => {
                const active = playbackSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition ${
                      active
                        ? "bg-gradient-to-r from-[#0B4F32] via-[#10784B] to-[#10B981] text-white dark:from-[#E2C15A] dark:to-[#F6DB7B] dark:text-[#072A1B] shadow-[0_0_14px_rgba(16,185,129,0.45)]"
                        : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <NarratorVoiceSelector
              voiceId={narratorVoice}
              onSelect={setNarratorVoice}
              disabled={activeBook.id.startsWith("upload-")}
              openDirection="up"
            />
            <button
              type="button"
              onClick={() => setAutoPageTurn(!autoPageTurn)}
              title="Sayfa bitince otomatik çevirsin mi yoksa manuel mi beklensin?"
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[11.5px] font-extrabold inline-flex items-center gap-1.5 border transition ${
                autoPageTurn
                  ? "bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white border-[#E2C15A]/60 dark:from-emerald-500/30 dark:to-emerald-700/30 dark:text-emerald-200"
                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
              }`}
            >
              <span>Sayfa Geçişi: {autoPageTurn ? "Otomatik" : "Manuel"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 8: SADECE SESLİ KİTAP MODU (DİNLEME KASI — TAM EKRAN BUZLU CAM)
// Referanslar: Aesthetic music app cover.jpg & Iphone6 music app design.jpg
// ============================================================================
const WAVEFORM_HEIGHTS = [
  24, 38, 52, 30, 66, 82, 46, 74, 92, 58, 42, 78, 96, 64, 48, 86,
  72, 36, 62, 88, 98, 54, 44, 76, 84, 52, 68, 94, 60, 40, 74, 88,
  56, 46, 80, 92, 62, 38, 70, 84, 50, 42, 64, 54, 34, 46, 28, 22,
];

export function Screen8AudioOnlyMode() {
  const {
    activeBook,
    currentPageIndex,
    setCurrentPageIndex,
    currentSentenceIndex,
    setCurrentSentenceIndex,
    currentChunkIndex,
    setCurrentChunkIndex,
    isPlayingAudio,
    setIsPlayingAudio,
    playbackSpeed,
    setPlaybackSpeed,
    isMuted,
    setIsMuted,
    loopSentence,
    setLoopSentence,
    autoPauseSentence,
    setAutoPauseSentence,
    levelListeningHours,
    setActiveScreen,
    // Motor 2: Gerçek <audio> zamanı, canlı ses enerjisi & anlatıcı seçici
    narratorVoice,
    setNarratorVoice,
    audioEngineMode,
    audioCurrentMs,
    audioDurationMs,
    audioEnergyLevel,
    audioEnergyBins,
    seekAudioToMs,
    seekAudioBySeconds,
    jumpToSentenceAndChunk,
  } = useLingo();

  const [showSpeedTray, setShowSpeedTray] = useState<boolean>(false);

  // Kitaptaki tüm cümleleri düzleştir (Önceki/Sonraki cümle geçişi ve yedek mod için)
  const flattenedTimeline = useMemo(() => {
    const entries: { pageIdx: number; sentenceIdx: number }[] = [];
    activeBook.pages.forEach((p, pIdx) => {
      p.sentences.forEach((_, sIdx) => {
        entries.push({ pageIdx: pIdx, sentenceIdx: sIdx });
      });
    });
    return entries;
  }, [activeBook.pages]);

  const totalSlots = Math.max(1, flattenedTimeline.length);
  const currentFlatIndex = Math.max(
    0,
    flattenedTimeline.findIndex(
      (item) =>
        item.pageIdx === currentPageIndex &&
        item.sentenceIdx === currentSentenceIndex
    )
  );

  const page = activeBook.pages[currentPageIndex] || activeBook.pages[0];
  const activeSentence = page.sentences[currentSentenceIndex] || page.sentences[0];
  const chunkFraction =
    activeSentence && activeSentence.chunks.length > 0
      ? currentChunkIndex / activeSentence.chunks.length
      : 0;

  const hasRealAudioDuration =
    audioEngineMode !== "browser" && audioDurationMs > 0;

  const overallProgress = hasRealAudioDuration
    ? Math.min(1, Math.max(0, audioCurrentMs / audioDurationMs))
    : Math.min(
        1,
        Math.max(0.05, (currentFlatIndex + chunkFraction + 0.5) / totalSlots)
      );
  const playedBarsCount = Math.max(
    isPlayingAudio || audioCurrentMs > 0 ? 1 : 0,
    Math.round(overallProgress * WAVEFORM_HEIGHTS.length)
  );

  const totalAudioSec = hasRealAudioDuration
    ? Math.max(1, Math.round(audioDurationMs / 1000))
    : Math.max(15, activeBook.estimatedMinutes * 60);
  const elapsedSec = hasRealAudioDuration
    ? Math.min(totalAudioSec, Math.round(audioCurrentMs / 1000))
    : Math.round(totalAudioSec * overallProgress);
  const remainingSec = Math.max(0, totalAudioSec - elapsedSec);

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const jumpTimelineBy = (delta: number) => {
    const nextIdx = Math.min(
      flattenedTimeline.length - 1,
      Math.max(0, currentFlatIndex + delta)
    );
    const target = flattenedTimeline[nextIdx];
    if (target) {
      if (target.pageIdx === currentPageIndex) {
        jumpToSentenceAndChunk(target.sentenceIdx, 0);
      } else {
        setCurrentPageIndex(target.pageIdx);
        setCurrentSentenceIndex(target.sentenceIdx);
        setCurrentChunkIndex(0);
      }
    }
  };

  const seekByBarIndex = (barIdx: number) => {
    const ratio = barIdx / Math.max(1, WAVEFORM_HEIGHTS.length - 1);
    if (hasRealAudioDuration) {
      seekAudioToMs(Math.round(ratio * audioDurationMs));
      return;
    }
    const targetFlat = Math.min(
      flattenedTimeline.length - 1,
      Math.max(0, Math.round(ratio * (flattenedTimeline.length - 1)))
    );
    const target = flattenedTimeline[targetFlat];
    if (target) {
      setCurrentPageIndex(target.pageIdx);
      setCurrentSentenceIndex(target.sentenceIdx);
      setCurrentChunkIndex(0);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      {/* =====================================================================
          TAM EKRAN BUZLU CAM SES OYNATICISI (Aesthetic music app cover.jpg)
          Metin ve sahne görseli tamamen gizli — Kapak renkleri arka cama yayılır
         ===================================================================== */}
      <div className="relative overflow-hidden rounded-[34px] liquid-glass-elevated border-[1.5px] border-[#C89B2B]/45 dark:border-white/25 p-5 sm:p-8 shadow-[0_30px_70px_-16px_rgba(7,42,27,0.32)] dark:shadow-[0_32px_80px_-14px_rgba(0,0,0,0.75)]">
        {/* Kitap Kapağının Zümrüt-Altın Atmosferik Işık Yayılımı (Arka Buzlu Cam) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full bg-[#10B981]/25 dark:bg-[#10B981]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-[#E2C15A]/30 dark:bg-[#E2C15A]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-80 h-64 rounded-full bg-[#0B4F32]/20 dark:bg-[#059669]/30 blur-3xl"
        />
        {/* Üst & Alt İnce Kristal Kenar Parıltısı */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-white/95 dark:via-white/60 to-transparent"
        />

        <div className="relative z-10 space-y-6">
          {/* Üst Bar: Okuyucuya Dön + Ses Motoru Rozeti & Anlatıcı Seçici */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveScreen(7)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-full liquid-pill text-xs font-extrabold text-[#0B4F32] dark:text-[#FAF7F0] inline-flex items-center gap-1.5 hover:scale-[1.03] transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0B4F32] dark:text-[#F6D773]" />
              <span>Metinli Okuyucu</span>
            </button>

            <div className="flex items-center gap-2">
              <AudioModeBadge mode={audioEngineMode} />
              <NarratorVoiceSelector
                voiceId={narratorVoice}
                onSelect={setNarratorVoice}
                disabled={activeBook.id.startsWith("upload-")}
                openDirection="down"
              />
            </div>
          </div>

          {/* Orta: Minimal Atmosferik Ses Arması & Kitap Künyesi (Metin & Sahne Görseli YOK) */}
          <div className="flex flex-col items-center text-center pt-2 space-y-4">
            {/* Soyut Akustik Zümrüt-Altın Aura Madalyonu (Canlı Ses Enerjisine Duyarlı) */}
            <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center">
              {/* Dış nefes alan akustik halka */}
              <motion.div
                animate={
                  isPlayingAudio
                    ? {
                        scale: 1.02 + audioEnergyLevel * 0.24,
                        opacity: 0.45 + audioEnergyLevel * 0.48,
                      }
                    : { scale: 1, opacity: 0.35 }
                }
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#10B981]/35 via-[#E2C15A]/30 to-[#34D399]/30 blur-xl"
              />
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full liquid-glass-elevated border-[1.5px] border-[#C89B2B]/60 dark:border-[#E2C15A]/55 flex flex-col items-center justify-center shadow-[0_20px_44px_-10px_rgba(11,79,50,0.38)]">
                <div className="absolute inset-2.5 rounded-full border border-dashed border-[#C89B2B]/40 dark:border-[#E2C15A]/35" />
                <LingozeraCrest size={48} />
                <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-[#0B4F32]/10 dark:bg-white/10 text-[10px] font-extrabold tracking-widest uppercase text-[#0B4F32] dark:text-[#F6D773]">
                  {activeBook.level} Audio
                </span>
              </div>
            </div>

            <div className="space-y-1 max-w-sm">
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-[#FFFDF7] tracking-tight">
                {activeBook.title}
              </h1>
              <p className="text-xs font-semibold text-[#4A5550] dark:text-[#B8D5C7]">
                {page.chapterHeading} • Cümle {currentSentenceIndex + 1} / {page.sentences.length}
              </p>
              <p className="text-[11px] text-[#56655E] dark:text-[#9BBDB0] pt-0.5">
                Metin ve görseller gizli — yalnızca ses öbeklerine odaklanın.
              </p>
            </div>
          </div>

          {/* =================================================================
              ETKİLEŞİMLİ CANLI SES DALGASI (WAVEFORM — Iphone6 music app design.jpg)
              Dinlenen kısım sıcak altın/zümrüt parlar, kalan kısım buzlu cam bekler
             ================================================================= */}
          <div className="space-y-2.5 pt-1">
            <div
              role="slider"
              aria-label="Sesli kitap ilerleme dalgası"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(overallProgress * 100)}
              className="rounded-[22px] liquid-input px-3 sm:px-4 py-5 flex items-center justify-between gap-[3px] sm:gap-[4px] h-28"
            >
              {WAVEFORM_HEIGHTS.map((h, idx) => {
                const isPlayed = idx < playedBarsCount;
                const isHead = idx === playedBarsCount - 1;
                const binVal =
                  audioEnergyBins.length > 0
                    ? audioEnergyBins[idx % audioEnergyBins.length] || 0
                    : 0;
                const liveBarHeight = isPlayingAudio
                  ? audioEnergyBins.length > 0
                    ? Math.min(
                        100,
                        Math.max(
                          18,
                          Math.round(h * 0.45 + binVal * 68 + audioEnergyLevel * 18)
                        )
                      )
                    : h
                  : Math.max(20, Math.round(h * 0.72));

                const targetSec = Math.round(
                  (idx / Math.max(1, WAVEFORM_HEIGHTS.length - 1)) * totalAudioSec
                );

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => seekByBarIndex(idx)}
                    title={`${fmtTime(targetSec)} saniyesine atla`}
                    className="group flex-1 h-full flex items-center justify-center focus:outline-none"
                  >
                    <span
                      className={`w-full max-w-[5px] rounded-full transition-all duration-100 ${
                        isPlayed
                          ? "bg-gradient-to-t from-[#C89B2B] via-[#FACC15] to-[#10B981] shadow-[0_0_10px_rgba(250,204,21,0.55)]"
                          : "bg-[#0B4F32]/35 dark:bg-emerald-100/35 group-hover:bg-[#C89B2B]/65"
                      } ${
                        isPlayingAudio && isPlayed && audioEnergyBins.length === 0
                          ? "animate-wave-bar"
                          : ""
                      } ${isHead ? "scale-y-110 ring-1 ring-[#FFF8DC]/80" : ""}`}
                      style={{
                        height: `${liveBarHeight}%`,
                        animationDelay: `${(idx % 9) * 0.1}s`,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-1 text-[11px] font-bold tabular-nums text-[#4A5550] dark:text-[#B4D0C2]">
              <span className="text-[#0B4F32] dark:text-[#F6D773]">{fmtTime(elapsedSec)}</span>
              <span className="text-[10.5px] font-semibold opacity-85">
                Dalga üzerine dokunarak konum seçin
              </span>
              <span>-{fmtTime(remainingSec)}</span>
            </div>
          </div>

          {/* =================================================================
              ANA TAŞIMA KONTROLLERİ: 15sn Geri • Önceki • Cam Oynat Küresi • Sonraki • 15sn İleri
             ================================================================= */}
          <div className="flex items-center justify-center gap-3 sm:gap-5 pt-1">
            {/* 15 sn Geri (Gerçek Ses Süresinde) */}
            <button
              type="button"
              onClick={() => seekAudioBySeconds(-15)}
              title="15 saniye geri sar"
              className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex flex-col items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-[9px] font-extrabold leading-none mt-0.5">15</span>
            </button>

            {/* Önceki Cümle */}
            <button
              type="button"
              onClick={() => jumpTimelineBy(-1)}
              title="Önceki Cümle"
              aria-label="Önceki Cümle"
              className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            {/* Merkez Büyük Sıvı Cam Oynat/Duraklat Küresi */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.06 }}
              onClick={() => setIsPlayingAudio(!isPlayingAudio)}
              aria-label={isPlayingAudio ? "Dinlemeyi Duraklat" : "Dinlemeyi Başlat"}
              className="liquid-play-orb w-[74px] h-[74px] flex items-center justify-center text-white shrink-0"
            >
              <span className="relative z-10 flex items-center justify-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                {isPlayingAudio && audioEngineMode === "loading" ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : isPlayingAudio ? (
                  <Pause className="w-8 h-8 fill-white" />
                ) : (
                  <Play className="w-8 h-8 ml-1 fill-white" />
                )}
              </span>
            </motion.button>

            {/* Sonraki Cümle */}
            <button
              type="button"
              onClick={() => jumpTimelineBy(1)}
              title="Sonraki Cümle"
              aria-label="Sonraki Cümle"
              className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            {/* 15 sn İleri (Gerçek Ses Süresinde) */}
            <button
              type="button"
              onClick={() => seekAudioBySeconds(15)}
              title="15 saniye ileri sar"
              className="min-w-[44px] min-h-[44px] rounded-full liquid-pill flex flex-col items-center justify-center text-[#13221B] dark:text-[#FAF7F0] hover:scale-105 transition"
            >
              <RotateCw className="w-4 h-4" />
              <span className="text-[9px] font-extrabold leading-none mt-0.5">15</span>
            </button>
          </div>

          {/* Hız Seçici Satırı (0.75x – 2.0x) */}
          <AnimatePresence initial={false}>
            {showSpeedTray && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition ${
                        playbackSpeed === spd
                          ? "bg-gradient-to-r from-[#0B4F32] to-[#10B981] text-white dark:from-[#E2C15A] dark:to-[#F3D77D] dark:text-[#072A1B] shadow-md"
                          : "liquid-pill text-[#13221B] dark:text-[#FAF7F0]"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* =================================================================
              4'LÜ YARDIMCI KONTROL BUZLU CAM ALT KAPSÜLÜ (Aesthetic music app cover.jpg)
             ================================================================= */}
          <div className="rounded-full liquid-pill p-1.5 grid grid-cols-4 gap-1">
            {/* 1. Hız Seçici */}
            <button
              type="button"
              onClick={() => setShowSpeedTray((v) => !v)}
              className={`min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold transition ${
                showSpeedTray
                  ? "bg-[#0B4F32] text-white dark:bg-[#E2C15A] dark:text-[#072A1B] shadow-sm"
                  : "text-[#13221B] dark:text-[#FAF7F0] hover:bg-[#0B4F32]/10 dark:hover:bg-white/10"
              }`}
            >
              <Gauge className="w-4 h-4" />
              <span>{playbackSpeed}x Hız</span>
            </button>

            {/* 2. Cümle Tekrar (Loop) */}
            <button
              type="button"
              onClick={() => setLoopSentence(!loopSentence)}
              className={`min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold transition ${
                loopSentence
                  ? "bg-gradient-to-r from-[#059669] to-[#10B981] text-white shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                  : "text-[#13221B] dark:text-[#FAF7F0] hover:bg-[#0B4F32]/10 dark:hover:bg-white/10"
              }`}
            >
              <Repeat className="w-4 h-4" />
              <span>Tekrarla</span>
            </button>

            {/* 3. Auto-Pause */}
            <button
              type="button"
              onClick={() => setAutoPauseSentence(!autoPauseSentence)}
              className={`min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold transition ${
                autoPauseSentence
                  ? "bg-gradient-to-r from-[#C89B2B] to-[#E2C15A] text-[#1A1302] shadow-[0_0_16px_rgba(226,193,90,0.45)]"
                  : "text-[#13221B] dark:text-[#FAF7F0] hover:bg-[#0B4F32]/10 dark:hover:bg-white/10"
              }`}
            >
              <PauseCircle className="w-4 h-4" />
              <span>Auto-Pause</span>
            </button>

            {/* 4. Ses / Sessiz */}
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className={`min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold transition ${
                isMuted
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-[#13221B] dark:text-[#FAF7F0] hover:bg-[#0B4F32]/10 dark:hover:bg-white/10"
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isMuted ? "Sessiz" : "Ses Açık"}</span>
            </button>
          </div>

          {/* Alt 300 Saatlik Seviye Dinleme Kayıt Şeridi */}
          <div className="pt-2 border-t border-[#C89B2B]/25 flex items-center justify-between text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2]">
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-[#0B4F32] dark:text-[#F6D773]" />
              <span>300 Saatlik Seviye Dinleme Barı</span>
            </span>
            <span className="text-[#0B4F32] dark:text-[#F6D773] tabular-nums">
              {levelListeningHours} / 300 Saat
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EKRAN 9: ORİJİNAL "BREEZE" MÜCEVHER CAM SÖZLÜK & LEXA AI VİTRİN SAHNESİ
// Referanslar: 1797404616503.png & 1797404616503.jpg
// ============================================================================
const SHOWCASE_SAMPLE_WORDS = [
  {
    word: "breeze",
    en: "The cool breeze blowing through the window felt refreshing.",
    tr: "Pencereden esen serin meltem ferahlatıcı hissettirdi.",
  },
  {
    word: "unbelievable",
    en: "Long ago, there was an unbelievable planet called Glacies.",
    tr: "Uzun zaman önce, Glacies adında inanılmaz bir gezegen vardı.",
  },
  {
    word: "unfamiliar",
    en: "When you come across an unfamiliar word, you can figure out its meaning.",
    tr: "Tanıdık olmayan bir kelimeye rastladığında anlamını bağlamdan çözebilirsin.",
  },
  {
    word: "buckle",
    en: "Kaelen had to buckle up as the helicopter shook violently.",
    tr: "Helikopter şiddetle sarsılırken Kaelen emniyet kemerini bağlamak zorundaydı.",
  },
  {
    word: "chicken",
    en: "He did not chicken out even though the storm was getting worse.",
    tr: "Fırtına kötüleşmesine rağmen korkup vazgeçmedi.",
  },
  {
    word: "serene",
    en: "She opened an ancient notebook and felt serene and inspired.",
    tr: "Eski bir defteri açtı ve kendini dingin ve ilham almış hissetti.",
  },
];

export function Screen9DictionaryShowcase() {
  const { activeDictionaryCard, setActiveScreen } = useLingo();
  const [selectedSample, setSelectedSample] = useState(SHOWCASE_SAMPLE_WORDS[0]);

  const cardData = lookupWordDetails(
    selectedSample.word,
    selectedSample.en,
    selectedSample.tr
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Üst Başlık */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full liquid-pill text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9A6B10] dark:text-[#F6D773]">
          <Sparkles className="w-3.5 h-3.5" />
          Lingozera Akademi • Orijinal &ldquo;Breeze&rdquo; Mücevher Cam Sözlük
        </span>
        <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#13221B] dark:text-white">
          Tıkla-Gör Sözlük & Lexa AI Kartı
        </h1>
        <p className="text-xs sm:text-sm text-[#4A5550] dark:text-[#B4D0C2] max-w-xl mx-auto">
          Örnek kelimeler arasında geçiş yaparak morfoloji mücevher kutularını ve Lexa AI bağlam analizini inceleyin; ya da Kitap Okuyucu&apos;da doğrudan hikâye içinden tıklayın.
        </p>
      </div>

      {/* Hızlı Örnek Kelime Seçici Kapsülleri */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {SHOWCASE_SAMPLE_WORDS.map((item) => {
          const active = selectedSample.word === item.word;
          return (
            <button
              key={item.word}
              type="button"
              onClick={() => setSelectedSample(item)}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-extrabold border transition ${
                active
                  ? "bg-gradient-to-r from-[#0B4F32] to-[#116D44] text-white border-[#E2C15A] shadow-[0_6px_18px_-4px_rgba(11,79,50,0.45)] dark:from-[#E2C15A] dark:to-[#F6DB7B] dark:text-[#072A1B]"
                  : "liquid-pill text-[#13221B] dark:text-[#FAF7F0] hover:border-[#C89B2B]"
              }`}
            >
              {item.word.charAt(0).toUpperCase() + item.word.slice(1)}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveScreen(7)}
          className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-emerald-600/10 dark:bg-emerald-400/15 border border-emerald-600/30 text-[#0B4F32] dark:text-emerald-200 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-[#0B4F32] hover:text-white transition"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Okuyucuda Canlı Dene</span>
        </button>
      </div>

      {/* 1797404616503.jpg Astronomik Küre & Derin Buzlu Cam Sahnesi */}
      <div className="relative overflow-hidden rounded-[34px] py-6 px-3 sm:p-8 border border-[#C89B2B]/30 bg-gradient-to-br from-[#F4EFE2] via-[#EFECE2] to-[#E4F0EA] dark:from-[#062417] dark:via-[#08301F] dark:to-[#041A10] shadow-inner">
        {/* Arka plandaki astronomik altın küre çizgileri (kart camından kırılımla görünür) */}
        <svg
          viewBox="0 0 700 680"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55 dark:opacity-70"
        >
          <g stroke="#C89B2B" strokeOpacity="0.32" strokeWidth="1.2">
            <circle cx="620" cy="95" r="150" />
            <ellipse cx="620" cy="95" rx="75" ry="150" />
            <line x1="430" y1="95" x2="700" y2="95" />
            <line x1="620" y1="0" x2="620" y2="290" />
            <circle cx="620" cy="95" r="195" strokeDasharray="5 7" strokeOpacity="0.22" />
          </g>
          <g stroke="#C89B2B" strokeOpacity="0.30" strokeWidth="1.2">
            <circle cx="70" cy="600" r="140" />
            <ellipse cx="70" cy="600" rx="68" ry="140" />
            <line x1="0" y1="600" x2="250" y2="600" />
            <line x1="70" y1="430" x2="70" y2="680" />
          </g>
        </svg>

        {/* Havada Asılı Breeze Mücevher Cam Kartı */}
        <motion.div
          key={selectedSample.word}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative z-10"
        >
          <BreezeCardView
            data={cardData || activeDictionaryCard!}
            standaloneShowcase
          />
        </motion.div>
      </div>
    </div>
  );
}
