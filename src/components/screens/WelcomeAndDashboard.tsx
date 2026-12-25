"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  User,
  UserPlus,
  Wand2,
} from "lucide-react";
import { LingozeraCrest } from "@/components/LingozeraCrest";
import {
  ALL_CEFR_LEVELS,
  PomodoroPhase,
  useLingo,
} from "@/context/LingoContext";
import { CefrSubLevel } from "@/data/grammarData";

// ============================================================================
// YARDIMCI: SIFIRDAN HEDEFE YAĞ GİBİ SAYARAK YÜKSELEN SAYAÇ (Живой график.mp4)
// ============================================================================
function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 850,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState<number>(0);

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();
    const startVal = 0;
    const delta = value - startVal;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Yumuşak cubic-out eğrisi
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + delta * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  const formatted =
    decimals > 0
      ? display.toLocaleString("tr-TR", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(display).toLocaleString("tr-TR");

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// ============================================================================
// YARDIMCI: SIVI CAM ANAHTAR (SWITCH — crafted by Needle.jpg)
// ============================================================================
function LiquidGlassSwitch({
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
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-all duration-300 border ${
        checked
          ? "bg-gradient-to-r from-[#0B4F32] via-[#107A4D] to-[#10B981] border-gold/65 shadow-[0_6px_18px_-4px_rgba(16,185,129,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.45)]"
          : "bg-[#E9E2D2]/90 dark:bg-[#062216]/90 border-[#C89B2B]/35 shadow-[inset_0_2px_5px_rgba(0,0,0,0.16)]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`h-6 w-6 rounded-full flex items-center justify-center ${
          checked
            ? "ml-auto bg-gradient-to-b from-white via-[#FFFBEB] to-[#FDE68A] shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
            : "mr-auto bg-gradient-to-b from-white to-[#F1ECE1] dark:from-[#1B5C3F] dark:to-[#103C28] shadow-[0_2px_6px_rgba(0,0,0,0.25)]"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            checked
              ? "bg-emerald-600 shadow-[0_0_6px_#10B981]"
              : "bg-[#9A9488] dark:bg-emerald-300/40"
          }`}
        />
      </motion.span>
    </button>
  );
}

// ============================================================================
// YARDIMCI: KRALİYET ASTRONOMİK KÜRE & ALTIN KÖŞEBENT ARKA PLANI
// Referanslar: lv_0_20261215134429.jpg & lv_0_20261215133919.jpg
// ============================================================================
function RoyalCelestialPattern() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-55 dark:opacity-70"
      viewBox="0 0 800 340"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* Merkez Elmas & Çember Hatları (lv_0_20261215133919.jpg) */}
      <circle
        cx="400"
        cy="155"
        r="142"
        stroke="#C89B2B"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <circle
        cx="400"
        cy="155"
        r="195"
        stroke="#C89B2B"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <path
        d="M400 -20 L610 155 L400 330 L190 155 Z"
        stroke="#C89B2B"
        strokeOpacity="0.16"
        strokeWidth="1"
      />

      {/* Sağ Üst Astronomik Küre Meridyenleri (lv_0_20261215134429.jpg) */}
      <g stroke="#C89B2B" strokeOpacity="0.26" strokeWidth="1">
        <circle cx="755" cy="24" r="95" />
        <ellipse cx="755" cy="24" rx="48" ry="95" />
        <line x1="635" y1="24" x2="795" y2="24" />
        <line x1="755" y1="0" x2="755" y2="145" />
      </g>

      {/* Sol Alt Astronomik Küre Meridyenleri */}
      <g stroke="#C89B2B" strokeOpacity="0.26" strokeWidth="1">
        <circle cx="48" cy="316" r="92" />
        <ellipse cx="48" cy="316" rx="45" ry="92" />
        <line x1="0" y1="316" x2="165" y2="316" />
        <line x1="48" y1="198" x2="48" y2="340" />
      </g>

      {/* Takımyıldız Çizgileri ve Parıltılar */}
      <g stroke="#C89B2B" strokeOpacity="0.32" strokeWidth="1">
        <path d="M88 76 L132 90 L118 126 L76 112 Z" />
        <path d="M676 232 L702 264 L668 286 M702 264 L734 274" />
      </g>
      {[
        { x: 88, y: 76, r: 2.5 },
        { x: 132, y: 90, r: 2.5 },
        { x: 118, y: 126, r: 2.2 },
        { x: 676, y: 232, r: 2.5 },
        { x: 702, y: 264, r: 3 },
        { x: 560, y: 58, r: 2.4 },
        { x: 232, y: 64, r: 2 },
      ].map((pt, idx) => (
        <circle key={idx} cx={pt.x} cy={pt.y} r={pt.r} fill="#D4A736" fillOpacity="0.65" />
      ))}
    </svg>
  );
}

// Çift Çizgili Mimari Altın Köşebentler (lv_0_20261215134429.jpg)
function GoldenArchitecturalCorners() {
  return (
    <>
      {/* Sol Üst */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 w-8 h-8 border-t-2 border-l-2 border-[#C89B2B]/80 dark:border-gold-bright/80 rounded-tl-md" />
      <div className="pointer-events-none absolute top-5 left-5 w-5 h-5 border-t border-l border-[#C89B2B]/45 dark:border-gold-bright/45 rounded-tl-sm" />
      {/* Sağ Üst */}
      <div className="pointer-events-none absolute top-3.5 right-3.5 w-8 h-8 border-t-2 border-r-2 border-[#C89B2B]/80 dark:border-gold-bright/80 rounded-tr-md" />
      <div className="pointer-events-none absolute top-5 right-5 w-5 h-5 border-t border-r border-[#C89B2B]/45 dark:border-gold-bright/45 rounded-tr-sm" />
      {/* Sol Alt */}
      <div className="pointer-events-none absolute bottom-3.5 left-3.5 w-8 h-8 border-b-2 border-l-2 border-[#C89B2B]/80 dark:border-gold-bright/80 rounded-bl-md" />
      <div className="pointer-events-none absolute bottom-5 left-5 w-5 h-5 border-b border-l border-[#C89B2B]/45 dark:border-gold-bright/45 rounded-bl-sm" />
      {/* Sağ Alt */}
      <div className="pointer-events-none absolute bottom-3.5 right-3.5 w-8 h-8 border-b-2 border-r-2 border-[#C89B2B]/80 dark:border-gold-bright/80 rounded-br-md" />
      <div className="pointer-events-none absolute bottom-5 right-5 w-5 h-5 border-b border-r border-[#C89B2B]/45 dark:border-gold-bright/45 rounded-br-sm" />
    </>
  );
}

const LEVEL_META: Record<
  CefrSubLevel,
  { desc: string; rankLabel: string; targetLabel: string }
> = {
  A1: {
    desc: "Temel başlangıç • Basit geniş zaman ve günlük somut cümleler",
    rankLabel: "Oxford Rank 1 – 500",
    targetLabel: "Kısa ve bol görselli temel hikâyeler",
  },
  "A1+": {
    desc: "Erken temel geçiş • Şimdiki zaman, miktar ve temel bağlaçlar",
    rankLabel: "Oxford Rank 350 – 750",
    targetLabel: "Yumuşak geçişli günlük yaşam öyküleri",
  },
  A2: {
    desc: "Temel iletişim • Geçmiş olaylar, gelecek planları ve diyaloglar",
    rankLabel: "Oxford Rank 501 – 1.000",
    targetLabel: "Akıcı olay örgülü başlangıç kitapları",
  },
  "A2+": {
    desc: "Akıcılığa hazırlık • Hikâye arka planı (Past Continuous) ve karşılaştırmalar",
    rankLabel: "Oxford Rank 850 – 1.450",
    targetLabel: "İlk Phrasal Verb destekli macera öyküleri",
  },
  B1: {
    desc: "Günlük bağımsız akıcılık • Ana zamanlar ve sebep-sonuç kurgusu",
    rankLabel: "Oxford Rank 1.001 – 2.000",
    targetLabel: "Doğal konuşma öbekleriyle orta seviye kurgu",
  },
  "B1+": {
    desc: "Güçlü orta seviye • Zengin Phrasal Verb'ler ve derinleşen olay örgüsü",
    rankLabel: "Oxford Rank 2.001 – 3.000",
    targetLabel: "300 saatlik kulak doygunluğu ana stüdyosu",
  },
  B2: {
    desc: "Akademik geçiş • Soyut fikirler, psikoloji ve doğal deyimsel nüanslar",
    rankLabel: "Oxford Rank 3.001 – 4.000",
    targetLabel: "Derinlikli kurgu ve düşünce metinleri",
  },
  "B2+": {
    desc: "İleri orta ustalık • Gelişmiş bağlaçlar, pasifler ve akademik ton",
    rankLabel: "Oxford Rank 4.001 – 5.000",
    targetLabel: "Üst düzey makale ve sinematik roman bölümleri",
  },
  C1: {
    desc: "Akademik uzmanlık • Edebi devrik yapılar (Inversion) ve ince vurgu",
    rankLabel: "Rank 5.001 – 6.500",
    targetLabel: "Akademik ve edebi tam derinlikli kitaplar",
  },
  "C1+": {
    desc: "Yüksek entelektüel akış • Söylem işaretleyicileri ve retorik incelik",
    rankLabel: "Rank 6.501 – 8.000",
    targetLabel: "Uzmanlık düzeyi felsefe, bilim ve edebiyat",
  },
  C2: {
    desc: "Ana dili zarafeti • Yoğun isimleştirme, edebi ritim ve tam üslup özgürlüğü",
    rankLabel: "Rank 8.000+ Tam Ustalık",
    targetLabel: "Sınırsız edebi üslup ve kültür nüansları",
  },
};

// ============================================================================
// EKRAN 1: KARŞILAMA & GİRİŞ (FERRARİ SIVI CAM & KRALİYET ARMASI SAHNESİ)
// Referanslar: lv_0_20261215134429.jpg, lv_0_20261215133919.jpg, Form Design.png,
//              Подтверждение почты — анимация кода и конверта.mp4
// ============================================================================
export function Screen1Welcome() {
  const {
    userLevel,
    setUserLevel,
    userName,
    setUserName,
    setActiveScreen,
    isGuest,
    authEmail,
    authLoading,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    enterGuestMode,
  } = useLingo();

  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [displayNameInput, setDisplayNameInput] = useState(
    userName === "Misafir" ? "" : userName
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmEmailNotice, setConfirmEmailNotice] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setConfirmEmailNotice(null);
    setSubmitting(true);

    try {
      if (authTab === "login") {
        const res = await signInWithEmail(email, password);
        if (!res.ok) {
          setErrorMessage(res.errorTr || "Giriş yapılamadı.");
        }
      } else {
        const res = await signUpWithEmail(
          email,
          password,
          displayNameInput,
          userLevel
        );
        if (!res.ok) {
          setErrorMessage(res.errorTr || "Hesap oluşturulamadı.");
        } else if (res.needsEmailConfirmation) {
          setConfirmEmailNotice(
            res.messageTr ||
              "E-postana doğrulama bağlantısı gönderildi, onaylayınca giriş yapabilirsin."
          );
          setAuthTab("login");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 1. KRALİYET KALKAN ARMASI & ASTRONOMİK IŞIK HALESİ SAHNESİ */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl liquid-glass-elevated px-6 py-8 sm:px-10 sm:py-10 text-center"
      >
        {/* Merkezden Dışa Yayılan Altın-Zümrüt Işık Halesi (lv_0_20261215133919.jpg) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 64% 58% at 50% 34%, rgba(212, 167, 54, 0.22) 0%, rgba(16, 185, 129, 0.12) 46%, rgba(16, 185, 129, 0) 78%)",
          }}
          aria-hidden="true"
        />

        <RoyalCelestialPattern />
        <GoldenArchitecturalCorners />

        <div className="relative z-10 flex flex-col items-center">
          <span className="crystal-badge inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full liquid-pill text-[11px] font-extrabold tracking-[0.18em] uppercase text-emerald-brand dark:text-gold-bright mb-3">
            <Sparkles className="w-3.5 h-3.5 text-gold dark:text-gold-bright" />
            Kişiselleştirilmiş İngilizce Hikâye Stüdyosu
          </span>

          <LingozeraCrest size={88} withLaurels />

          <h1 className="font-serif font-extrabold text-3xl sm:text-4xl tracking-[0.12em] mt-2 text-[#0B4F32] dark:text-white drop-shadow-sm">
            LINGOZERA
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C89B2B]" />
            <p className="text-xs sm:text-sm font-extrabold tracking-[0.36em] text-[#9A6B10] dark:text-gold-bright uppercase">
              AKADEMİ
            </p>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C89B2B]" />
          </div>

          <p className="mt-4 max-w-lg text-xs sm:text-sm text-[#394841] dark:text-[#CBE3D6] leading-relaxed">
            Bildiğiniz kelimelere, öğrenmek istediğiniz hedef yapılara ve{" "}
            <strong className="text-[#0B4F32] dark:text-gold-bright font-bold">
              hariç tuttuğunuz gramer konularına
            </strong>{" "}
            göre sıfırdan dokunan sesli, görselli ve öbek vurgulu hikâye platformu.
          </p>
        </div>
      </motion.section>

      {/* 2. SEVİYE VE ARA SEVİYE KALİBRASYON CAM KARTI (A1–C2 + A1+..C1+) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.06 }}
        className="rounded-3xl liquid-glass p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#9A6B10] dark:text-gold-bright">
              Adım 01 • Hassas Seviye Kalibrasyonu
            </span>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-ink dark:text-white mt-0.5">
              Mevcut İngilizce Seviyenizi Seçin
            </h2>
          </div>

          <span className="crystal-badge px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#116E45] text-white dark:from-gold-bright dark:to-[#F5D778] dark:text-emerald-deep text-xs font-extrabold shadow-sm">
            Seçili Seviye: {userLevel}
          </span>
        </div>

        {/* 11 Seviye Sıvı Cam Seçim Izgarası */}
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
          {ALL_CEFR_LEVELS.map((lvl) => {
            const active = lvl === userLevel;
            const isSub = lvl.includes("+");
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setUserLevel(lvl)}
                className={`relative min-h-[54px] py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold transition-all flex flex-col items-center justify-center overflow-hidden ${
                  active
                    ? "text-white dark:text-emerald-deep scale-[1.02]"
                    : isSub
                    ? "liquid-pill text-[#0B4F32] dark:text-emerald-200 hover:border-gold"
                    : "liquid-input text-ink dark:text-white hover:border-emerald-brand/45 dark:hover:border-gold/55"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="welcomeActiveCefrGlass"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="crystal-badge absolute inset-0 rounded-2xl bg-gradient-to-br from-[#0B4F32] via-[#0F6942] to-[#083B24] dark:from-[#E2C15A] dark:via-[#F3D77D] dark:to-[#C89B2B] border border-gold/70 shadow-[0_10px_22px_-6px_rgba(11,79,50,0.48)]"
                  />
                )}
                <span className="relative z-10 text-sm tracking-tight">{lvl}</span>
                <span
                  className={`relative z-10 text-[9px] font-semibold mt-0.5 ${
                    active
                      ? "text-amber-200 dark:text-emerald-950/85"
                      : "text-[#58655E] dark:text-[#A9C7B7]"
                  }`}
                >
                  {isSub ? "Ara Seviye" : "Ana Seviye"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Seçili Seviyenin Canlı Kalibrasyon Özeti */}
        <div className="rounded-2xl liquid-pill p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-brand/12 dark:bg-gold/20 text-emerald-brand dark:text-gold-bright shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-ink dark:text-white">
                {userLevel} Kalibrasyonu: {LEVEL_META[userLevel].desc}
              </p>
              <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2] mt-0.5">
                Önerilen Üretim: {LEVEL_META[userLevel].targetLabel}
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 px-3 py-1 rounded-xl bg-emerald-brand/10 dark:bg-emerald-400/15 border border-emerald-brand/20 dark:border-emerald-300/25 text-[11px] font-extrabold text-emerald-brand dark:text-emerald-200">
            {LEVEL_META[userLevel].rankLabel}
          </span>
        </div>
      </motion.section>

      {/* 3. ÜST SPOT IŞIKLI BUZLU CAM GERÇEK SUPABASE GİRİŞ / KAYIT KARTI */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
        className="relative overflow-hidden rounded-3xl liquid-glass-elevated p-5 sm:p-8 space-y-5"
      >
        {/* Tepe Spot Işığı & Kristal Kırılım Çizgisi */}
        <div
          className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-[82%] h-36"
          style={{
            background:
              "radial-gradient(ellipse 60% 75% at 50% 0%, rgba(226, 193, 90, 0.36) 0%, rgba(16, 185, 129, 0.16) 48%, rgba(16, 185, 129, 0) 80%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-44 h-[2.5px] rounded-full bg-gradient-to-r from-transparent via-[#FACC15] to-transparent shadow-[0_0_16px_#FACC15]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -inset-12 rotate-12 opacity-30 dark:opacity-25"
          style={{
            background:
              "linear-gradient(90deg, transparent 36%, rgba(255,255,255,0.45) 50%, transparent 64%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 text-center space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-brand dark:text-emerald-300">
            Adım 02 • Akademi Hesabı (Supabase Güvenli Oturum)
          </span>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-ink dark:text-white">
            {!isGuest
              ? `Hoş Geldin, ${userName}`
              : authTab === "login"
              ? "Hesabına Giriş Yap"
              : "Yeni Lingozera Hesabı Oluştur"}
          </h2>
          <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
            Okuma ilerlemen, 300 saatlik dinleme barın, kelime hafızan ve kişisel yüklemelerin bulutta kalıcı olarak saklanır.
          </p>
        </div>

        {/* ZATEN OTURUM AÇIKSA */}
        {!authLoading && !isGuest ? (
          <div className="relative z-10 space-y-4">
            <div className="rounded-2xl bg-emerald-500/12 dark:bg-emerald-400/15 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B4F32] to-[#10B981] text-[#FEF08A] flex items-center justify-center font-serif font-extrabold text-lg shrink-0">
                  {userName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#0B4F32] dark:text-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Aktif Oturum Açık</span>
                  </p>
                  <p className="text-sm font-bold text-ink dark:text-white">
                    {userName} ({authEmail})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void signOut()}
                className="liquid-pill min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5 hover:border-rose-400 transition self-start sm:self-center"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Çıkış Yap</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveScreen(2)}
              className="glow-cta-capsule w-full"
            >
              <span className="glow-cta-inner w-full min-h-[48px] py-3 px-6 flex items-center justify-center gap-2 text-sm font-extrabold">
                <span>Ana Sayfaya Devam Et ({userLevel})</span>
                <ArrowRight className="w-4 h-4 text-gold-bright" />
              </span>
            </button>
          </div>
        ) : (
          /* GİRİŞ YAP / YENİ HESAP OLUŞTUR GERÇEK FORMU */
          <form onSubmit={handleAuthSubmit} className="relative z-10 space-y-4">
            {/* Kayar Cam Sekme: Giriş Yap ↔ Yeni Hesap Oluştur */}
            <div className="p-1.5 rounded-2xl bg-[#EAE3D4]/85 dark:bg-[#052115]/88 border border-gold/30 grid grid-cols-2 gap-1 max-w-md mx-auto">
              {[
                { id: "login" as const, label: "Giriş Yap", icon: Mail },
                { id: "signup" as const, label: "Yeni Hesap Oluştur", icon: UserPlus },
              ].map((t) => {
                const Icon = t.icon;
                const active = authTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setAuthTab(t.id);
                      setErrorMessage(null);
                      setConfirmEmailNotice(null);
                    }}
                    className={`relative z-10 min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? "text-white dark:text-[#072A1B]"
                        : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="welcomeAuthModePill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#117349] dark:from-[#E2C15A] dark:to-[#F6DB7B] border border-gold/60 shadow-sm"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* E-posta Doğrulama Bilgilendirme Kutusu */}
            <AnimatePresence>
              {confirmEmailNotice && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="rounded-2xl bg-emerald-500/14 dark:bg-emerald-400/18 border border-emerald-500/45 p-4 flex items-start gap-3 text-xs text-emerald-950 dark:text-emerald-100"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-extrabold">Hesabın Oluşturuldu — E-posta Onayı Bekleniyor</p>
                    <p>{confirmEmailNotice}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Anlaşılır Türkçe Hata Mesajı Kutusu */}
            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="rounded-2xl bg-rose-500/12 dark:bg-rose-500/20 border border-rose-500/45 p-3.5 flex items-start gap-2.5 text-xs font-bold text-rose-900 dark:text-rose-200"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form Alanları */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {authTab === "signup" && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] mb-1.5 ml-1">
                    Hitap Edilecek Adınız
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-[#5A6660] dark:text-gold-bright/80 absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={displayNameInput}
                      onChange={(e) => {
                        setDisplayNameInput(e.target.value);
                        setUserName(e.target.value || "Misafir");
                      }}
                      placeholder="Örn. Emre"
                      className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl liquid-input text-sm font-semibold text-ink dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] mb-1.5 ml-1">
                  E-posta Adresiniz
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-[#5A6660] dark:text-gold-bright/80 absolute left-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@lingozera.com"
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl liquid-input text-sm font-semibold text-ink dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A5550] dark:text-[#B4D0C2] mb-1.5 ml-1">
                  Şifreniz {authTab === "signup" ? "(En az 6 karakter)" : ""}
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#5A6660] dark:text-gold-bright/80 absolute left-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={
                      authTab === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full min-h-[48px] pl-10 pr-11 py-2.5 rounded-2xl liquid-input text-sm font-semibold text-ink dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                    className="absolute right-3 p-1 rounded-lg text-[#5A6660] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Ana Gönder + Misafir Modu Aksiyon Çubuğu */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="glow-cta-capsule flex-1 disabled:opacity-65 cursor-pointer"
              >
                <span className="glow-cta-inner w-full min-h-[48px] py-3 px-6 flex items-center justify-center gap-2 text-sm font-extrabold">
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold-bright" />
                      <span>
                        {authTab === "login"
                          ? "Giriş Yapılıyor..."
                          : "Hesap Oluşturuluyor..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {authTab === "login"
                          ? "Giriş Yap ve Devam Et"
                          : `Ücretsiz Hesap Oluştur (${userLevel})`}
                      </span>
                      <ArrowRight className="w-4 h-4 text-gold-bright" />
                    </>
                  )}
                </span>
              </button>
            </div>

            <div className="flex items-center py-0.5">
              <div className="flex-grow h-px bg-gradient-to-r from-transparent via-[#C89B2B]/40 to-transparent" />
              <span className="px-3 text-[11px] font-semibold text-[#54615B] dark:text-[#A9C7B7]">
                veya şifresiz göz at
              </span>
              <div className="flex-grow h-px bg-gradient-to-r from-transparent via-[#C89B2B]/40 to-transparent" />
            </div>

            <button
              type="button"
              onClick={enterGuestMode}
              className="w-full min-h-[46px] py-2.5 px-4 rounded-full liquid-pill text-xs sm:text-sm font-extrabold text-[#0B4F32] dark:text-gold-bright hover:border-gold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Misafir Olarak Ücretsiz Vitrini İncele</span>
            </button>
          </form>
        )}

        <p className="relative z-10 text-[11px] text-center text-[#4A5550] dark:text-[#B4D0C2] flex items-center justify-center gap-1.5 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Ücretsiz vitrin kitapları, Oxford 3000–5000 kelime takibi ve 50 konuluk Gramer Akademisi{" "}
            <strong className="text-ink dark:text-white">0 TL</strong> ile her zaman açıktır.
          </span>
        </p>
      </motion.section>
    </div>
  );
}

// ============================================================================
// YARDIMCI: 24 IŞIKLI KAPSÜL DİLİMLİ AKILLI POMODORO KADRANI
// Referans: Progress bar concepts.png (#4 Kesikli Saat/Odak Kadranı)
// ============================================================================
function SegmentedPomodoroDial({
  progressRatio,
  timeText,
  phase,
  currentCycle,
  totalCycles,
  running,
}: {
  progressRatio: number;
  timeText: string;
  phase: PomodoroPhase;
  currentCycle: number;
  totalCycles: number;
  running: boolean;
}) {
  const totalSegments = 24;
  const clamped = Math.min(1, Math.max(0, progressRatio));
  const litSegments = Math.max(
    running ? 1 : 0,
    Math.round(clamped * totalSegments)
  );

  // 270 derece açık tabanlı at nalı yay: 135° -> 405°
  const startAngle = 135;
  const sweepAngle = 270;
  const cx = 105;
  const cy = 105;
  const radius = 80;

  const phaseLabel =
    phase === "work"
      ? "DERİN ODAK"
      : phase === "short_break"
      ? "KISA MOLA"
      : "UZUN MOLA";

  const isBreak = phase !== "work";

  return (
    <div className="relative w-[210px] h-[200px] flex items-center justify-center select-none mx-auto">
      {/* Arka Plan Yumuşak Odak Halesi */}
      <div
        className={`pointer-events-none absolute w-36 h-36 rounded-full blur-2xl transition-opacity duration-500 ${
          running ? "opacity-90" : "opacity-45"
        }`}
        style={{
          background: isBreak
            ? "radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(250,204,21,0) 72%)"
            : "radial-gradient(circle, rgba(16,185,129,0.34) 0%, rgba(200,155,43,0.14) 55%, rgba(16,185,129,0) 75%)",
        }}
        aria-hidden="true"
      />

      <svg viewBox="0 0 210 210" className="w-[210px] h-[210px] overflow-visible">
        <defs>
          <linearGradient id="pomoCapsuleActive" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isBreak ? "#F59E0B" : "#10B981"} />
            <stop offset="100%" stopColor={isBreak ? "#FDE047" : "#E2C15A"} />
          </linearGradient>
        </defs>

        {Array.from({ length: totalSegments }).map((_, idx) => {
          const angleDeg =
            startAngle + (idx / (totalSegments - 1)) * sweepAngle;
          const rad = (angleDeg * Math.PI) / 180;
          const x = cx + radius * Math.cos(rad);
          const y = cy + radius * Math.sin(rad);
          const active = idx < litSegments;
          const isTip = idx === litSegments - 1;

          return (
            <g
              key={idx}
              transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${(
                angleDeg + 90
              ).toFixed(2)})`}
            >
              <rect
                x={-3.4}
                y={-10}
                width={6.8}
                height={20}
                rx={3.4}
                fill={active ? "url(#pomoCapsuleActive)" : "currentColor"}
                className={
                  active
                    ? ""
                    : "text-[#0B4F32]/14 dark:text-emerald-200/14"
                }
                style={
                  active
                    ? {
                        filter: isTip
                          ? "drop-shadow(0 0 8px rgba(250, 204, 21, 0.85))"
                          : "drop-shadow(0 0 4px rgba(16, 185, 129, 0.42))",
                      }
                    : undefined
                }
              />
            </g>
          );
        })}
      </svg>

      {/* Merkez Dijital Saat & Döngü Noktaları */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-[0.14em] uppercase ${
            isBreak
              ? "bg-amber-500/15 text-amber-800 dark:text-gold-bright border border-gold/40"
              : "bg-emerald-500/15 text-emerald-brand dark:text-emerald-300 border border-emerald-500/30"
          }`}
        >
          {phaseLabel}
        </span>

        <span className="font-mono font-extrabold text-3xl sm:text-[34px] tracking-tight text-ink dark:text-white mt-1.5 tabular-nums">
          {timeText}
        </span>

        {/* Uzun Molaya Kalan Tur Noktaları */}
        <div className="flex items-center gap-1.5 mt-2" title={`Uzun mola döngüsü: ${currentCycle}/${totalCycles}`}>
          {Array.from({ length: totalCycles }).map((_, i) => {
            const done = i < currentCycle;
            return (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  done
                    ? "bg-gradient-to-r from-emerald-500 to-gold-bright shadow-[0_0_6px_#10B981] scale-110"
                    : "bg-[#0B4F32]/20 dark:bg-white/20"
                }`}
              />
            );
          })}
        </div>
        <span className="text-[10px] font-semibold text-[#54615B] dark:text-[#A8C6B7] mt-1">
          Tur {currentCycle} / {totalCycles}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// YARDIMCI: YILDIZ UÇLU (✦) OXFORD 3000–5000 HAKİMİYET KADRANI
// Referans: Progress bar concepts.png (#2 Ucu 4 Köşeli Parlayan Yıldızlı Halka)
// ============================================================================
function StarTippedOxfordDial({ percentage }: { percentage: number }) {
  const clamped = Math.min(100, Math.max(4, percentage));
  const cx = 64;
  const cy = 64;
  const r = 48;
  const startDeg = 135;
  const totalSweep = 270;
  const endDeg = startDeg + (clamped / 100) * totalSweep;

  const polarToCartesian = (angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeArc = (fromDeg: number, toDeg: number) => {
    const start = polarToCartesian(fromDeg);
    const end = polarToCartesian(toDeg);
    const largeArcFlag = toDeg - fromDeg <= 180 ? "0" : "1";
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  };

  const bgPath = describeArc(startDeg, startDeg + totalSweep);
  const activePath = describeArc(startDeg, endDeg);
  const tip = polarToCartesian(endDeg);

  return (
    <div className="relative w-32 h-32 shrink-0 flex items-center justify-center select-none">
      <svg viewBox="0 0 128 128" className="w-32 h-32 overflow-visible">
        <defs>
          <linearGradient id="oxfordStarArc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="60%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#FACC15" />
          </linearGradient>
        </defs>

        {/* Buzlu Cam Arka Kanal */}
        <path
          d={bgPath}
          fill="none"
          stroke="currentColor"
          strokeWidth="9.5"
          strokeLinecap="round"
          className="text-[#0B4F32]/12 dark:text-emerald-200/14"
        />

        {/* Aktif Işıklı Yay */}
        <path
          d={activePath}
          fill="none"
          stroke="url(#oxfordStarArc)"
          strokeWidth="9.5"
          strokeLinecap="round"
          style={{
            filter: "drop-shadow(0 0 8px rgba(16, 185, 129, 0.48))",
          }}
        />

        {/* Yay Ucundaki 4 Köşeli Parlayan Yıldız (✦ — Progress bar concepts.png #2) */}
        <g
          transform={`translate(${tip.x.toFixed(2)}, ${tip.y.toFixed(2)})`}
          style={{ filter: "drop-shadow(0 0 8px rgba(250, 204, 21, 0.95))" }}
        >
          <circle cx="0" cy="0" r="8.5" fill="#0B4F32" stroke="#FDE047" strokeWidth="1.4" />
          <path
            d="M0 -6.2 L1.8 -1.8 L6.2 0 L1.8 1.8 L0 6.2 L-1.8 1.8 L-6.2 0 L-1.8 -1.8 Z"
            fill="#FEF08A"
          />
        </g>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
        <span className="font-mono font-extrabold text-xl text-ink dark:text-white">
          <AnimatedNumber value={percentage} prefix="%" />
        </span>
        <span className="text-[10px] font-bold text-[#526059] dark:text-[#B4D0C2]">
          Oxford 5K
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// YARDIMCI: 3B KİTAP KAPAĞI HEYKELİ (Music & Podcast App Design "Sonora" Derinliği)
// ============================================================================
function Hero3DBookCover({
  title,
  level,
  artStyle,
}: {
  title: string;
  level: string;
  artStyle: string;
}) {
  return (
    <div className="relative shrink-0 group select-none mx-auto sm:mx-0">
      {/* Alt Zümrüt-Altın Yansıma Gölgesi */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl blur-xl opacity-70 group-hover:opacity-95 transition"
        style={{
          background:
            "linear-gradient(135deg, rgba(16,185,129,0.38) 0%, rgba(200,155,43,0.32) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Arka Sayfa Kalınlık Katmanı (3B Kitap Sırtı & Sayfa Yaprakları) */}
      <div
        className="pointer-events-none absolute top-1.5 -right-2 bottom-1.5 w-4 rounded-r-xl bg-gradient-to-r from-[#E6DFCE] via-[#FAF6EC] to-[#D4C9B0] border border-gold/40 shadow-md"
        aria-hidden="true"
      />

      {/* Ön Kapak */}
      <div className="relative w-36 sm:w-40 h-48 sm:h-52 rounded-2xl overflow-hidden border border-gold/65 bg-gradient-to-br from-[#072A1B] via-[#0D5235] to-[#0E394A] text-white p-3.5 flex flex-col justify-between shadow-[0_18px_36px_-10px_rgba(7,42,27,0.65),inset_0_1.5px_1px_rgba(255,255,255,0.35)] transform sm:-rotate-2 group-hover:rotate-0 transition-transform duration-300">
        {/* Kitap Sırtı Oluk Çizgisi */}
        <div className="pointer-events-none absolute inset-y-0 left-2.5 w-[1.5px] bg-white/20" />

        {/* Kapak Üst Seviye Mührü */}
        <div className="relative z-10 flex items-center justify-between pl-1.5">
          <span className="px-2 py-0.5 rounded-md bg-gold-bright text-emerald-deep text-[10px] font-extrabold">
            {level}
          </span>
          <Sparkles className="w-3.5 h-3.5 text-gold-bright" />
        </div>

        {/* Sinematik Buzul & Zümrüt İllüstrasyon Katmanı */}
        <svg
          viewBox="0 0 140 90"
          className="w-full h-20 my-auto"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="104" cy="22" r="13" fill="#FDE68A" fillOpacity="0.88" />
          <circle cx="104" cy="22" r="22" fill="#FDE68A" fillOpacity="0.18" />
          <path
            d="M4 84 L36 38 L66 68 L96 28 L136 78 V88 H4 Z"
            fill="#10B981"
            fillOpacity="0.32"
          />
          <path
            d="M0 88 L46 48 L78 74 L112 42 L140 82 V88 H0 Z"
            fill="#041F14"
            fillOpacity="0.85"
          />
          <path
            d="M24 30 Q65 10 108 34"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Kapak Alt Başlık */}
        <div className="relative z-10 pl-1.5">
          <p className="font-serif font-bold text-sm leading-snug text-white line-clamp-2">
            {title}
          </p>
          <p className="text-[9px] font-semibold text-gold-bright/90 uppercase tracking-wider mt-0.5 truncate">
            {artStyle}
          </p>
        </div>
      </div>
    </div>
  );
}

// 7 Günlük Haftalık Seri ve Flowline Calendar Örnek Aktivite Verisi
interface WeeklyStudyDay {
  code: string;
  fullDay: string;
  dateNum: number;
  minutes: number;
  completed: boolean;
  isToday?: boolean;
  wordsAdded: number;
  summaryTr: string;
  dots: ("reading" | "listening" | "vocab")[];
}

const WEEKLY_FLOWLINE_DAYS: WeeklyStudyDay[] = [
  {
    code: "Pzt",
    fullDay: "Pazartesi",
    dateNum: 21,
    minutes: 28,
    completed: true,
    wordsAdded: 11,
    summaryTr: "28 dk Breeze of the Emerald Library • +11 Oxford Kelimesi",
    dots: ["reading", "listening", "vocab"],
  },
  {
    code: "Sal",
    fullDay: "Salı",
    dateNum: 22,
    minutes: 34,
    completed: true,
    wordsAdded: 14,
    summaryTr: "34 dk Sesli Kitap Dinleme Kası • +14 Phrasal Verb Tekrarı",
    dots: ["listening", "vocab"],
  },
  {
    code: "Çar",
    fullDay: "Çarşamba",
    dateNum: 23,
    minutes: 25,
    completed: true,
    wordsAdded: 8,
    summaryTr: "25 dk Derin Odak Pomodoro • LG-19 Gramer Notu İncelendi",
    dots: ["reading", "listening"],
  },
  {
    code: "Per",
    fullDay: "Perşembe",
    dateNum: 24,
    minutes: 42,
    completed: true,
    wordsAdded: 16,
    summaryTr: "42 dk The Cold Descent (Sayfa 1-2) • +16 Kayıtlı Kelime",
    dots: ["reading", "listening", "vocab"],
  },
  {
    code: "Cum",
    fullDay: "Cuma (Bugün)",
    dateNum: 25,
    minutes: 22,
    completed: true,
    isToday: true,
    wordsAdded: 9,
    summaryTr: "Bugün 22 dk tamamlandı • Günlük 30 dk hedefine sadece 8 dk kaldı!",
    dots: ["reading", "listening", "vocab"],
  },
  {
    code: "Cmt",
    fullDay: "Cumartesi",
    dateNum: 26,
    minutes: 0,
    completed: false,
    wordsAdded: 0,
    summaryTr: "Planlanan: 30 dk Hafta Sonu Kişisel Stüdyo Hikâyesi",
    dots: ["reading"],
  },
  {
    code: "Paz",
    fullDay: "Pazar",
    dateNum: 27,
    minutes: 0,
    completed: false,
    wordsAdded: 0,
    summaryTr: "Planlanan: 25 dk Sadece Sesli Dinleme & Kayıtlı Kelime Tekrarı",
    dots: ["listening"],
  },
];

// ============================================================================
// EKRAN 2: ANA SAYFA / PANEL (FERRARİ SIVI CAM & AKILLI POMODORO STÜDYOSU)
// ============================================================================
export function Screen2Dashboard() {
  const {
    userName,
    userLevel,
    isGuest,
    studyHistory14Days,
    totalMasterWordsCount,
    activeBook,
    currentPageIndex,
    openBookInReader,
    setActiveScreen,
    dailyReadMinutes,
    dailyGoalMinutes,
    levelListeningHours,
    knownWordsCount,
    learningWordsCount,
    pomodoroSeconds,
    pomodoroTotalPhaseSeconds,
    pomodoroRunning,
    pomodoroPhase,
    pomodoroWorkMinutes,
    pomodoroShortBreakMinutes,
    pomodoroLongBreakMinutes,
    pomodoroCyclesBeforeLongBreak,
    pomodoroCompletedCycles,
    pomodoroSyncWithBook,
    bookRemainingMinutes,
    bookSuggestedBreakMinutes,
    togglePomodoro,
    resetPomodoro,
    setPomodoroPhase,
    updatePomodoroSettings,
    applyPomodoroPreset,
    togglePomodoroSyncWithBook,
    grammarRules,
  } = useLingo();

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6); // Bugün (son 7 günün sonu)
  const [showCustomPomoSliders, setShowCustomPomoSliders] = useState<boolean>(true);

  const weeklyDays = useMemo<WeeklyStudyDay[]>(() => {
    const last7 = studyHistory14Days.slice(-7);
    if (last7.length < 7) return WEEKLY_FLOWLINE_DAYS;
    return last7.map((d) => ({
      code: d.weekdayCode,
      fullDay: d.fullDay,
      dateNum: d.dateNum,
      minutes: d.minutes,
      completed: d.minutes > 0,
      isToday: d.isToday,
      wordsAdded: d.words,
      summaryTr:
        d.minutes > 0
          ? `${d.minutes} dk okuma/dinleme • ${d.pomodoros} Pomodoro turu tamamlandı`
          : d.isToday
          ? "Bugün henüz kayıt yok — Pomodoro veya Okuyucuyu başlat!"
          : "Bu gün çalışma kaydı bulunmuyor.",
      dots: [
        ...(d.read ? (["reading"] as const) : []),
        ...(d.listen ? (["listening"] as const) : []),
        ...(d.vocab ? (["vocab"] as const) : []),
      ],
    }));
  }, [studyHistory14Days]);

  const dailyPct = Math.min(
    100,
    Math.round((dailyReadMinutes / Math.max(1, dailyGoalMinutes)) * 100)
  );
  const listeningTargetHours = 300;
  const listeningPct = Math.min(
    100,
    Math.round((levelListeningHours / listeningTargetHours) * 100)
  );
  const oxfordTotal = totalMasterWordsCount || 4901;
  const oxfordPct = Math.min(
    100,
    Math.round((knownWordsCount / oxfordTotal) * 100)
  );

  const pomoMin = String(Math.floor(pomodoroSeconds / 60)).padStart(2, "0");
  const pomoSec = String(pomodoroSeconds % 60).padStart(2, "0");
  const pomoProgressRatio =
    pomodoroTotalPhaseSeconds > 0
      ? pomodoroSeconds / pomodoroTotalPhaseSeconds
      : 1;

  const currentCycleNumber =
    (pomodoroCompletedCycles % pomodoroCyclesBeforeLongBreak) + 1;

  const knownGrammarCount = useMemo(
    () => Object.values(grammarRules).filter((g) => g.known).length,
    [grammarRules]
  );
  const excludedGrammarCount = useMemo(
    () => Object.values(grammarRules).filter((g) => g.excluded).length,
    [grammarRules]
  );

  // Bir üst ara seviyeye yakınlık göstergesi (Pasatiempos para hombres.jpg)
  const nextCefrLevel = useMemo(() => {
    const idx = ALL_CEFR_LEVELS.indexOf(userLevel);
    return idx >= 0 && idx < ALL_CEFR_LEVELS.length - 1
      ? ALL_CEFR_LEVELS[idx + 1]
      : "C2 Ustalık";
  }, [userLevel]);

  const selectedDay = weeklyDays[selectedDayIdx] || weeklyDays[weeklyDays.length - 1];
  const totalCompletedSessions = isGuest
    ? 146 + pomodoroCompletedCycles
    : studyHistory14Days.reduce((acc, d) => acc + d.pomodoros, 0);

  return (
    <div className="space-y-6">
      {/* =====================================================================
          1. ÜST KARŞILAMA, SEVİYE YAKINLIK BARI & CANLI IŞIK AKIŞLI ANA BUTON
             Referanslar: lv_0_20261215133919.jpg, Pasatiempos.jpg,
                          Sometimes you look at a website...mp4 ("Let me glow")
         ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl liquid-glass p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <RoyalCelestialPattern />

        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#9A6B10] dark:text-gold-bright">
              Lingozera Akademi • Kişisel Çalışma Paneli
            </span>
            {isGuest ? (
              <button
                type="button"
                onClick={() => setActiveScreen(1)}
                className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-gold/45 text-[11px] font-extrabold text-[#9A6B10] dark:text-gold-bright hover:underline cursor-pointer"
              >
                Misafir Modu • Kaydetmek İçin Giriş Yap →
              </button>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 dark:bg-emerald-400/15 border border-emerald-500/25 text-[11px] font-extrabold text-emerald-brand dark:text-emerald-300">
                Canlı Bulut Senkronu Açık ✓
              </span>
            )}
          </div>

          <h1 className="font-serif font-extrabold text-2xl sm:text-3xl text-ink dark:text-white">
            Hoş geldin, {userName}
          </h1>

          {/* Pasatiempos para hombres.jpg: Mevcut Seviyeden Bir Üst Ara Seviyeye Yakınlık Çubuğu */}
          <div className="pt-1 max-w-md space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#4A5550] dark:text-[#B4D0C2]">
                Seviye Yolculuğu:{" "}
                <strong className="text-emerald-brand dark:text-gold-bright">
                  {userLevel}
                </strong>{" "}
                →{" "}
                <strong className="text-ink dark:text-white">
                  {nextCefrLevel}
                </strong>
              </span>
              <span className="text-emerald-brand dark:text-emerald-300 font-extrabold">
                <AnimatedNumber value={68} prefix="%" /> Yakınlık
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#0B4F32]/10 dark:bg-black/35 overflow-hidden p-[1px] border border-gold/25">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "68%" }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A]"
              />
            </div>
          </div>
        </div>

        {/* Canlı Kapsül Kenarı Işık Akışlı Ana Çağrı Butonu */}
        <div className="relative z-10 self-start lg:self-center">
          <button
            type="button"
            onClick={() => setActiveScreen(3)}
            className="glow-cta-capsule"
          >
            <span className="glow-cta-inner min-h-[48px] px-5 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-extrabold">
              <Wand2 className="w-4 h-4 text-gold-bright shrink-0" />
              <span>Yeni Kişisel Hikâye Üret</span>
              <ArrowRight className="w-4 h-4 text-emerald-200 shrink-0" />
            </span>
          </button>
        </div>
      </motion.section>

      {/* =====================================================================
          2. TRAVELING LIGHT ÇERÇEVELİ & 3B DERİNLİKLİ "KALDIĞIN KİTABA DEVAM ET"
             Referanslar: Traveling Light.mp4 + Music & Podcast App Design (Sonora)
         ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="traveling-light-frame"
      >
        <div className="traveling-light-surface overflow-hidden p-5 sm:p-7">
          {/* Sonora İpeksi Işık Dalgaları Arka Plan Katmanı */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full opacity-45 dark:opacity-35"
            viewBox="0 0 900 260"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-40 195 C 160 110, 320 250, 520 155 C 690 75, 810 185, 940 115"
              stroke="url(#sonoraWave1)"
              strokeWidth="2.5"
            />
            <path
              d="M-40 225 C 190 145, 350 265, 560 175 C 710 110, 825 205, 940 148"
              stroke="url(#sonoraWave2)"
              strokeWidth="1.6"
            />
            <defs>
              <linearGradient id="sonoraWave1" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
                <stop offset="45%" stopColor="#10B981" stopOpacity="0.65" />
                <stop offset="80%" stopColor="#E2C15A" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#E2C15A" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sonoraWave2" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C89B2B" stopOpacity="0" />
                <stop offset="50%" stopColor="#C89B2B" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Sol: 3B Perspektifli Kitap Kapağı + Kitap Künyesi */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 w-full">
              <Hero3DBookCover
                title={activeBook.title}
                level={activeBook.level}
                artStyle={activeBook.artStyle}
              />

              <div className="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="crystal-badge px-3 py-1 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#0F6C44] text-white dark:from-gold-bright dark:to-[#F3D474] dark:text-emerald-deep text-[11px] font-extrabold tracking-wide">
                    KALDIĞIN YERDEN DEVAM ET
                  </span>
                  <span className="px-2.5 py-1 rounded-full liquid-pill text-xs font-bold text-[#3B4A43] dark:text-[#D5EAE0]">
                    Seviye {activeBook.level} • Sayfa {currentPageIndex + 1}/{activeBook.pages.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-full liquid-pill text-xs font-bold text-[#9A6B10] dark:text-gold-bright">
                    ~{bookRemainingMinutes} dk kaldı
                  </span>
                </div>

                <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-ink dark:text-white leading-tight">
                  {activeBook.title}
                </h2>

                <p className="text-xs sm:text-sm text-[#43514A] dark:text-[#C4DDD0] max-w-xl leading-relaxed">
                  {activeBook.subtitleTr} — Öbek vurgulu seslendirme, Tıkla-Gör{" "}
                  <strong className="text-emerald-brand dark:text-gold-bright">
                    Breeze Sözlük
                  </strong>{" "}
                  ve bulanık Türkçe çift altyazı hazır.
                </p>

                {/* Kitap İlerleme Sıvı Işık Barı */}
                <div className="w-full max-w-md pt-1 mx-auto sm:mx-0">
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#4A5550] dark:text-[#B4D0C2]">
                      Kitap Tamamlanma Oranı
                    </span>
                    <span className="text-emerald-brand dark:text-gold-bright font-extrabold">
                      <AnimatedNumber
                        value={Math.max(12, activeBook.progressPercent)}
                        prefix="%"
                      />
                    </span>
                  </div>
                  <div className="liquid-charge-track">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.max(14, activeBook.progressPercent)}%`,
                      }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                      className="liquid-charge-fill bg-gradient-to-r from-[#0B4F32] via-[#10B981] to-[#E2C15A]"
                    >
                      <span className="liquid-charge-shimmer" />
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sağ: Tek Tık Okuma & Sesli Kitap Aksiyon Kapsülleri */}
            <div className="flex sm:flex-row md:flex-col gap-2.5 w-full md:w-52 shrink-0">
              <button
                type="button"
                onClick={() => openBookInReader(activeBook.id, false)}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#0B4F32] via-[#0F6A43] to-[#0A492E] text-white dark:from-gold-bright dark:via-[#F3D77D] dark:to-[#D8A938] dark:text-emerald-deep font-extrabold text-sm shadow-[0_10px_24px_-6px_rgba(11,79,50,0.45),inset_0_1.5px_0_rgba(255,255,255,0.45)] hover:scale-[1.02] transition inline-flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Okumaya Devam Et</span>
              </button>

              <button
                type="button"
                onClick={() => openBookInReader(activeBook.id, true)}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-2xl liquid-pill font-extrabold text-xs text-emerald-brand dark:text-gold-bright hover:border-gold transition inline-flex items-center justify-center gap-2"
              >
                <Headphones className="w-4 h-4 shrink-0" />
                <span>Sadece Sesli Dinle</span>
                {/* Mini Canlı Ses Dalgası İkonu (Desain grafis.jpg) */}
                <span className="inline-flex items-center gap-0.5 h-3 ml-0.5" aria-hidden="true">
                  <span className="w-0.5 h-2.5 rounded-full bg-emerald-500 dark:bg-gold-bright animate-wave-bar" />
                  <span
                    className="w-0.5 h-3.5 rounded-full bg-emerald-500 dark:bg-gold-bright animate-wave-bar"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <span
                    className="w-0.5 h-2 rounded-full bg-emerald-500 dark:bg-gold-bright animate-wave-bar"
                    style={{ animationDelay: "0.4s" }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          3. SIVI IŞIK DOLGULU İLERLEME BARLARI (Зарядка устройства.mp4)
             Günlük Okuma Hedefi + 300 Saatlik Seviye Dinleme Barı
         ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Günlük Okuma & Dinleme Hedefi */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-3xl liquid-glass p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="crystal-badge w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200/80 dark:from-gold/25 dark:to-amber-500/15 border border-gold/40 text-amber-800 dark:text-gold-bright flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-ink dark:text-white">
                  Günlük Okuma & Dinleme Hedefi
                </h3>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  Her gün düzenli anlaşılır girdi (Comprehensible Input)
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-base sm:text-lg font-extrabold text-emerald-brand dark:text-emerald-300">
                <AnimatedNumber value={dailyReadMinutes} /> / {dailyGoalMinutes} dk
              </span>
              <p className="text-[10px] font-bold text-[#9A6B10] dark:text-gold-bright">
                <AnimatedNumber value={dailyPct} prefix="%" /> Tamamlandı
              </p>
            </div>
          </div>

          <div className="liquid-charge-track">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${dailyPct}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="liquid-charge-fill bg-gradient-to-r from-[#0B4F32] via-[#059669] to-[#34D399]"
            >
              <span className="liquid-charge-shimmer" />
            </motion.div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#4A5550] dark:text-[#B4D0C2]">
            <span>
              Bugünkü hedefe yalnızca{" "}
              <strong className="text-ink dark:text-white">
                {Math.max(0, dailyGoalMinutes - dailyReadMinutes)} dakika
              </strong>{" "}
              kaldı.
            </span>
            <span className="font-bold text-emerald-brand dark:text-emerald-300">
              12 Gün Seri ✓
            </span>
          </div>
        </motion.div>

        {/* 300 Saatlik Seviye Dinleme Hedef Barı */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-3xl liquid-glass p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="crystal-badge w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200/75 dark:from-emerald-500/25 dark:to-emerald-400/10 border border-emerald-500/35 text-emerald-brand dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-ink dark:text-white">
                  300 Saatlik Seviye Dinleme Barı
                </h3>
                <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                  {userLevel} → {nextCefrLevel} Doğal Kulak Doygunluğu
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-base sm:text-lg font-extrabold text-[#9A6B10] dark:text-gold-bright">
                <AnimatedNumber value={levelListeningHours} decimals={1} /> / 300 sa
              </span>
              <p className="text-[10px] font-bold text-emerald-brand dark:text-emerald-300">
                <AnimatedNumber value={listeningPct} prefix="%" /> Kulak Kası
              </p>
            </div>
          </div>

          <div className="liquid-charge-track">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${listeningPct}%` }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              className="liquid-charge-fill bg-gradient-to-r from-[#B8861B] via-[#E2C15A] to-[#10B981]"
            >
              <span className="liquid-charge-shimmer" />
            </motion.div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#4A5550] dark:text-[#B4D0C2]">
            <span>Pomodoro ve Sesli Okuyucu süreleri otomatik eklenir</span>
            <button
              type="button"
              onClick={() => setActiveScreen(8)}
              className="font-extrabold text-emerald-brand dark:text-gold-bright hover:underline shrink-0"
            >
              Sesli Moda Geç →
            </button>
          </div>
        </motion.div>
      </div>

      {/* =====================================================================
          4. TAM ÖZELLEŞTİRİLEBİLİR AKILLI POMODORO STÜDYO KARTI
             Referanslar: Progress bar concepts.png (#4 Kesikli Işıklı Kadran),
                          How to Gamify Your Money & Habits.png, crafted by Needle.jpg
         ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-3xl liquid-glass-elevated p-5 sm:p-7 space-y-5"
      >
        {/* Kart Başlığı & "Kitapla Eşitle" Sıvı Cam Anahtarı */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gold/25">
          <div className="flex items-center gap-3">
            <span className="crystal-badge w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0B4F32] to-[#10B981] text-white flex items-center justify-center shadow-sm shrink-0">
              <Clock className="w-5 h-5 text-gold-bright" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-bold text-lg sm:text-xl text-ink dark:text-white">
                  Akıllı Pomodoro Odak Stüdyosu
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-brand/10 dark:bg-gold/20 text-[10px] font-extrabold text-emerald-brand dark:text-gold-bright">
                  Tam Kontrollü
                </span>
              </div>
              <p className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
                Çalışma, kısa/uzun mola sürelerini özgürce kurun veya aktif kitabınızın kalan süresine eşitleyin.
              </p>
            </div>
          </div>

          {/* KİTAPLA EŞİTLE SIVI CAM ANAHTARI */}
          <div className="flex items-center justify-between sm:justify-end gap-3 rounded-2xl liquid-pill px-4 py-2.5">
            <div className="text-left sm:text-right">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-ink dark:text-white">
                <Link2 className="w-3.5 h-3.5 text-emerald-brand dark:text-gold-bright" />
                <span>Kitapla Eşitle</span>
              </div>
              <p className="text-[10px] font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                {pomodoroSyncWithBook
                  ? `${activeBook.title}: ${bookRemainingMinutes} dk odak / ${bookSuggestedBreakMinutes} dk mola`
                  : `Kalan süreye göre otomatik kur (~${bookRemainingMinutes} dk)`}
              </p>
            </div>
            <LiquidGlassSwitch
              checked={pomodoroSyncWithBook}
              onChange={togglePomodoroSyncWithBook}
              label="Pomodoro süresini aktif kitabın kalan süresine eşitle"
            />
          </div>
        </div>

        {/* Ana Gövde: Sol 24 Kapsül Dilimli Kadran + Sağ Hazır Kapsüller & Serbest Ayarlar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Sol (5 Sütun): Kesikli Işıklı Kadran + Aşama Sekmeleri + Başlat/Sıfırla */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-4">
            {/* Kayar Cam Yastıklı Aşama Seçici (Odak / Kısa Mola / Uzun Mola) */}
            <div className="inline-flex items-center p-1 rounded-full liquid-input">
              {(
                [
                  { id: "work", label: `Odak (${pomodoroWorkMinutes}dk)` },
                  { id: "short_break", label: `Kısa Mola (${pomodoroShortBreakMinutes}dk)` },
                  { id: "long_break", label: `Uzun (${pomodoroLongBreakMinutes}dk)` },
                ] as { id: PomodoroPhase; label: string }[]
              ).map((tab) => {
                const active = pomodoroPhase === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPomodoroPhase(tab.id)}
                    className={`relative px-3 py-1.5 rounded-full text-[11px] font-extrabold transition ${
                      active
                        ? "text-white dark:text-emerald-deep"
                        : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pomoActivePhaseTab"
                        transition={{ type: "spring", stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#10784B] dark:from-gold-bright dark:to-[#F3D77D] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 24 Işıklı Kapsül Dilimli Kadran */}
            <SegmentedPomodoroDial
              progressRatio={pomoProgressRatio}
              timeText={`${pomoMin}:${pomoSec}`}
              phase={pomodoroPhase}
              currentCycle={currentCycleNumber}
              totalCycles={pomodoroCyclesBeforeLongBreak}
              running={pomodoroRunning}
            />

            {/* Başlat / Duraklat & Sıfırla Kontrolleri */}
            <div className="flex items-center gap-2.5 w-full max-w-xs justify-center">
              <button
                type="button"
                onClick={togglePomodoro}
                className="flex-1 min-h-[46px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0B4F32] via-[#0F6C44] to-[#10B981] text-white dark:from-gold-bright dark:via-[#F3D77D] dark:to-[#D8A938] dark:text-emerald-deep font-extrabold text-xs sm:text-sm shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5),inset_0_1.5px_0_rgba(255,255,255,0.5)] hover:scale-[1.02] transition inline-flex items-center justify-center gap-2"
              >
                {pomodoroRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Sayacı Duraklat</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Odak Turunu Başlat</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetPomodoro}
                title="Mevcut Turu Sıfırla"
                aria-label="Mevcut Turu Sıfırla"
                className="min-h-[46px] min-w-[46px] p-2.5 rounded-full liquid-pill text-ink dark:text-gold-bright hover:scale-105 transition flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sağ (7 Sütun): Hazır Kapsüller + Serbest Çalışma/Kısa Mola/Uzun Mola/Döngü Kontrolleri */}
          <div className="lg:col-span-7 space-y-4">
            {/* Kitapla Eşitle Aktif Bilgi Şeridi */}
            <AnimatePresence>
              {pomodoroSyncWithBook && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="rounded-2xl bg-emerald-500/12 dark:bg-emerald-400/15 border border-emerald-500/35 px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-emerald-950 dark:text-emerald-200">
                    <strong>Kitapla Eşitle Açık:</strong>{" "}
                    <em>{activeBook.title}</em> kitabının kalan{" "}
                    <strong>{bookRemainingMinutes} dakikalık</strong> okuma/ses süresine ve{" "}
                    <strong>{bookSuggestedBreakMinutes} dk</strong> dinlenme molasına otomatik kuruldu.
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tek Tık Hazır Pomodoro Kapsülleri */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-ink dark:text-white">
                  Hızlı Odak Modları
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomPomoSliders((s) => !s)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-brand dark:text-gold-bright hover:underline"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{showCustomPomoSliders ? "İnce Ayarları Daralt" : "İnce Ayarları Aç"}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { work: 25, brk: 5, long: 15, title: "25 / 5 dk", sub: "Klasik Akademik" },
                  { work: 50, brk: 10, long: 20, title: "50 / 10 dk", sub: "Derin Odak" },
                  { work: 15, brk: 3, long: 12, title: "15 / 3 dk", sub: "Hızlı Seri" },
                ].map((preset) => {
                  const isSelected =
                    !pomodoroSyncWithBook &&
                    pomodoroWorkMinutes === preset.work &&
                    pomodoroShortBreakMinutes === preset.brk;
                  return (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() =>
                        applyPomodoroPreset(preset.work, preset.brk, preset.long)
                      }
                      className={`min-h-[54px] p-2.5 rounded-2xl text-left transition flex flex-col justify-center ${
                        isSelected
                          ? "bg-gradient-to-br from-[#0B4F32] to-[#116E45] text-white dark:from-gold/30 dark:to-emerald-700/50 dark:text-gold-bright border border-gold/70 shadow-md"
                          : "liquid-pill text-ink dark:text-white hover:border-gold"
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-extrabold">
                        {preset.title}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          isSelected
                            ? "text-emerald-100 dark:text-amber-100"
                            : "text-[#4A5550] dark:text-[#B4D0C2]"
                        }`}
                      >
                        {preset.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Serbest Özelleştirme Kaydırıcıları (Çalışma 5-90, Kısa 3-20, Uzun 10-45, Döngü 2-6) */}
            <AnimatePresence initial={false}>
              {showCustomPomoSliders && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Çalışma Süresi (5–90 dk) */}
                    <div className="rounded-2xl liquid-pill p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink dark:text-white">
                          Çalışma Süresi
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-brand/12 dark:bg-gold/20 text-xs font-extrabold text-emerald-brand dark:text-gold-bright tabular-nums">
                          {pomodoroWorkMinutes} dk
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              workMinutes: pomodoroWorkMinutes - 5,
                            })
                          }
                          aria-label="Çalışma süresini azalt"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min={5}
                          max={90}
                          step={1}
                          value={pomodoroWorkMinutes}
                          onChange={(e) =>
                            updatePomodoroSettings({
                              workMinutes: Number(e.target.value),
                            })
                          }
                          className="flex-1 accent-[#0B4F32] dark:accent-[#E2C15A] cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              workMinutes: pomodoroWorkMinutes + 5,
                            })
                          }
                          aria-label="Çalışma süresini artır"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex justify-between text-[10px] text-[#55625C] dark:text-[#A8C6B7]">
                        <span>5 dk</span>
                        <span>90 dk</span>
                      </div>
                    </div>

                    {/* Kısa Mola (3–20 dk) */}
                    <div className="rounded-2xl liquid-pill p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink dark:text-white">
                          Kısa Mola
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-xs font-extrabold text-[#9A6B10] dark:text-gold-bright tabular-nums">
                          {pomodoroShortBreakMinutes} dk
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              shortBreakMinutes: pomodoroShortBreakMinutes - 1,
                            })
                          }
                          aria-label="Kısa molayı azalt"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min={3}
                          max={20}
                          step={1}
                          value={pomodoroShortBreakMinutes}
                          onChange={(e) =>
                            updatePomodoroSettings({
                              shortBreakMinutes: Number(e.target.value),
                            })
                          }
                          className="flex-1 accent-[#0B4F32] dark:accent-[#E2C15A] cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              shortBreakMinutes: pomodoroShortBreakMinutes + 1,
                            })
                          }
                          aria-label="Kısa molayı artır"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex justify-between text-[10px] text-[#55625C] dark:text-[#A8C6B7]">
                        <span>3 dk</span>
                        <span>20 dk</span>
                      </div>
                    </div>

                    {/* Uzun Mola (10–45 dk) */}
                    <div className="rounded-2xl liquid-pill p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink dark:text-white">
                          Uzun Mola
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-xs font-extrabold text-[#9A6B10] dark:text-gold-bright tabular-nums">
                          {pomodoroLongBreakMinutes} dk
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              longBreakMinutes: pomodoroLongBreakMinutes - 5,
                            })
                          }
                          aria-label="Uzun molayı azalt"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min={10}
                          max={45}
                          step={1}
                          value={pomodoroLongBreakMinutes}
                          onChange={(e) =>
                            updatePomodoroSettings({
                              longBreakMinutes: Number(e.target.value),
                            })
                          }
                          className="flex-1 accent-[#0B4F32] dark:accent-[#E2C15A] cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updatePomodoroSettings({
                              longBreakMinutes: pomodoroLongBreakMinutes + 5,
                            })
                          }
                          aria-label="Uzun molayı artır"
                          className="w-7 h-7 rounded-lg liquid-input flex items-center justify-center text-ink dark:text-white hover:border-gold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex justify-between text-[10px] text-[#55625C] dark:text-[#A8C6B7]">
                        <span>10 dk</span>
                        <span>45 dk</span>
                      </div>
                    </div>

                    {/* Uzun Mola Döngüsü (2–6 Turda Bir) */}
                    <div className="rounded-2xl liquid-pill p-3.5 flex flex-col justify-between space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink dark:text-white">
                          Uzun Mola Döngüsü
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-brand/12 dark:bg-gold/20 text-xs font-extrabold text-emerald-brand dark:text-gold-bright">
                          {pomodoroCyclesBeforeLongBreak} Turda Bir
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1.5 pt-0.5">
                        {[2, 3, 4, 5, 6].map((cycleCount) => {
                          const active =
                            pomodoroCyclesBeforeLongBreak === cycleCount;
                          return (
                            <button
                              key={cycleCount}
                              type="button"
                              onClick={() =>
                                updatePomodoroSettings({
                                  cyclesBeforeLongBreak: cycleCount,
                                })
                              }
                              className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold transition ${
                                active
                                  ? "bg-emerald-brand text-white dark:bg-gold-bright dark:text-emerald-deep shadow-sm"
                                  : "liquid-input text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink"
                              }`}
                            >
                              {cycleCount}x
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-[#55625C] dark:text-[#A8C6B7]">
                        Okuyucu ekranıyla canlı senkronize çalışır
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.section>

      {/* =====================================================================
          5. ALT BENTO İKİLİSİ: YILDIZ UÇLU OXFORD KADRANI +
             7 GÜNLÜK SERİ & FLOWLINE CALENDAR MİNİ TAKVİMİ
             Referanslar: Progress bar concepts.png (#2), Music Player App Design,
                          Flowline Calendar.mp4, Анимированный график продаж.mp4
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sol (5 Sütun): Yıldız Uçlu (✦) Oxford 3000–5000 Kelime Hakimiyet Kadranı */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="lg:col-span-5 relative overflow-hidden rounded-3xl liquid-glass p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          {/* Sağ Üst Köşe Titreşen Zarif Yıldız Parıltıları (Анимированный график продаж.mp4) */}
          <span
            className="pointer-events-none absolute top-4 right-5 text-gold dark:text-gold-bright text-sm opacity-75 animate-pulse"
            aria-hidden="true"
          >
            ✦
          </span>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
                Oxford 3000–5000 Havuzu
              </span>
              <h3 className="font-serif font-bold text-xl text-ink dark:text-white">
                Kelime Hakimiyeti
              </h3>
              <div className="space-y-1.5 pt-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-emerald-500/12 dark:bg-emerald-400/15 border border-emerald-500/25 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>
                    <AnimatedNumber value={knownWordsCount} /> Bilinen (Yeşil)
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-amber-500/14 dark:bg-gold/18 border border-gold/35 text-xs font-bold text-amber-900 dark:text-gold-bright ml-0 sm:ml-0 block w-fit">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>
                    <AnimatedNumber value={learningWordsCount} /> Hikâye İçin Kayıtlı
                  </span>
                </div>
              </div>
            </div>

            <StarTippedOxfordDial percentage={oxfordPct} />
          </div>

          <div className="pt-2 border-t border-gold/20 flex items-center justify-between gap-2">
            <span className="text-xs text-[#4A5550] dark:text-[#B4D0C2]">
              Rank 1–8000 & 224 Phrasal Verb
            </span>
            <button
              type="button"
              onClick={() => setActiveScreen(10)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-pill text-xs font-extrabold text-emerald-brand dark:text-gold-bright hover:border-gold transition"
            >
              <span>Kelime Merkezini Aç</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Sağ (7 Sütun): 7 Günlük Seri Halkaları & Flowline Calendar Etkileşimli Takvim */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.21 }}
          className="lg:col-span-7 rounded-3xl liquid-glass p-5 sm:p-6 flex flex-col justify-between space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="crystal-badge w-9 h-9 rounded-xl bg-emerald-brand/12 dark:bg-gold/20 text-emerald-brand dark:text-gold-bright flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-ink dark:text-white">
                  Haftalık Seri Halkaları & Çalışma Akışı
                </h3>
                <p className="text-[11px] text-[#4A5550] dark:text-[#B4D0C2]">
                  Detay balonunu görmek için günlerin üzerine dokunun (Aralık 2026)
                </p>
              </div>
            </div>

            {/* Flowline Calendar.mp4: Kayarak Artan Toplam Oturum Sayacı */}
            <div className="px-3 py-1.5 rounded-2xl liquid-pill text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#55625C] dark:text-[#A9C7B7] block">
                Toplam Oturum
              </span>
              <motion.span
                key={totalCompletedSessions + selectedDayIdx}
                initial={{ y: 6, opacity: 0.4 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-sm font-extrabold text-emerald-brand dark:text-gold-bright tabular-nums"
              >
                {totalCompletedSessions} Tamamlandı ✓
              </motion.span>
            </div>
          </div>

          {/* 7 Günlük Yükselen Cam Sütunlar + Onaylı Seri Halkaları + Renkli Işık Noktaları */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 pt-1">
            {weeklyDays.map((day, idx) => {
              const isSelected = idx === selectedDayIdx;
              const barHeightPct = day.minutes > 0 ? Math.min(100, Math.round((day.minutes / 45) * 100)) : 16;

              return (
                <button
                  key={day.code}
                  type="button"
                  onMouseEnter={() => setSelectedDayIdx(idx)}
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`relative rounded-2xl p-2 flex flex-col items-center justify-between gap-2 transition min-h-[126px] ${
                    isSelected
                      ? "text-ink dark:text-white"
                      : "text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="flowlineActiveDayGlass"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-2xl liquid-pill border-gold/65"
                    />
                  )}

                  {/* Gün Başlığı & Tarih */}
                  <div className="relative z-10 text-center">
                    <span className="text-[10px] font-extrabold block">
                      {day.code}
                    </span>
                    <span className="text-[10px] opacity-75 tabular-nums">
                      {day.dateNum}
                    </span>
                  </div>

                  {/* Sırayla Yükselen Yarı Saydam Cam Aktivite Sütunu (Анимированный график.mp4) */}
                  <div className="relative z-10 w-3.5 h-10 rounded-full bg-[#0B4F32]/10 dark:bg-black/35 overflow-hidden flex items-end p-[1.5px]">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeightPct}%` }}
                      transition={{ duration: 0.65, delay: idx * 0.06 }}
                      className={`w-full rounded-full ${
                        day.isToday
                          ? "bg-gradient-to-t from-[#0B4F32] via-[#10B981] to-[#FACC15]"
                          : day.completed
                          ? "bg-gradient-to-t from-[#059669] to-[#34D399]"
                          : "bg-[#9CA3AF]/35"
                      }`}
                    />
                  </div>

                  {/* Music Player App Design: 7 Günlük Onaylı Çalışma Serisi Halkası */}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-extrabold border transition ${
                      day.isToday
                        ? "bg-gradient-to-br from-[#0B4F32] to-[#10B981] text-white border-gold shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                        : day.completed
                        ? "bg-emerald-500/15 dark:bg-emerald-400/20 text-emerald-700 dark:text-emerald-200 border-emerald-500/45"
                        : "bg-transparent text-[#6E7A74] dark:text-[#8AA899] border-[#C89B2B]/25 border-dashed"
                    }`}
                  >
                    {day.isToday ? (
                      <span>{day.minutes}d</span>
                    ) : day.completed ? (
                      <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                    ) : (
                      <span>•</span>
                    )}
                  </div>

                  {/* Flowline Calendar.mp4: Gün Altı Renkli Işık Noktaları */}
                  <div className="relative z-10 flex items-center gap-1 h-2">
                    {day.dots.map((dot, dIdx) => (
                      <span
                        key={dIdx}
                        className={`w-1.5 h-1.5 rounded-full ${
                          dot === "reading"
                            ? "bg-emerald-500 shadow-[0_0_5px_#10B981]"
                            : dot === "listening"
                            ? "bg-amber-400 shadow-[0_0_5px_#FACC15]"
                            : "bg-sky-400 shadow-[0_0_5px_#38BDF8]"
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Seçili Günün Buzlu Cam Detay Balonu (Flowline Calendar Tooltip) */}
          <motion.div
            key={selectedDay.code}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl liquid-pill px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
              <span className="font-bold text-ink dark:text-white">
                {selectedDay.fullDay}:
              </span>
              <span className="text-[#43514A] dark:text-[#C4DDD0]">
                {selectedDay.summaryTr}
              </span>
            </div>
            {selectedDay.wordsAdded > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/12 dark:bg-gold/20 font-extrabold text-emerald-brand dark:text-gold-bright text-[11px]">
                +{selectedDay.wordsAdded} Kelime
              </span>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* =====================================================================
          6. SOL DİKEY IŞIK ŞERİTLİ LEXA AI GÜNLÜK KOÇLUK & GRAMER KARTI
             Referans: FitMind AI.png ("AI RECOMMENDATION" Cam Kartı)
         ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24 }}
        className="relative overflow-hidden rounded-3xl liquid-glass-elevated p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        {/* FitMind AI.png: Sol Kenarda Parlayan Dikey Neon Işık Şeridi */}
        <span
          className="pointer-events-none absolute left-2.5 top-4 bottom-4 w-1.5 rounded-full bg-gradient-to-b from-[#FACC15] via-[#10B981] to-[#0B4F32] shadow-[0_0_16px_rgba(16,185,129,0.75)]"
          aria-hidden="true"
        />

        <div className="pl-3.5 space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-brand dark:text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-gold dark:text-gold-bright" />
              Lexa AI Günlük Çalışma Önerisi
            </span>
            <span className="px-2.5 py-0.5 rounded-full liquid-pill text-[11px] font-bold text-[#3D4B44] dark:text-[#CBE3D6]">
              LG 1–50: <strong className="text-emerald-700 dark:text-emerald-300">{knownGrammarCount}/50 Bilinen</strong> •{" "}
              <strong className="text-rose-700 dark:text-rose-300">{excludedGrammarCount} Hariç Tutulan</strong>
            </span>
          </div>

          <h3 className="font-serif font-bold text-lg sm:text-xl text-ink dark:text-white">
            Kayıtlı {learningWordsCount} kelimenizden yeni bir {userLevel} hikâyesi dokumaya hazırsınız
          </h3>
          <p className="text-xs sm:text-sm text-[#43514A] dark:text-[#C4DDD0] leading-relaxed">
            Hikâye üretiminde zorlanmamanız için işaretlediğiniz{" "}
            <strong className="text-rose-700 dark:text-rose-300">
              {excludedGrammarCount} ileri gramer konusu
            </strong>{" "}
            otomatik olarak devre dışı bırakılır; yalnızca bildiğiniz yapılar ve hedef kelimeleriniz kullanılır.
          </p>
        </div>

        <div className="pl-3.5 md:pl-0 flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveScreen(11)}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-2xl liquid-pill text-xs font-extrabold text-emerald-brand dark:text-gold-bright hover:border-gold transition inline-flex items-center justify-center gap-1.5"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Gramer Akademisi</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen(4)}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#0B4F32] to-[#116E45] text-white dark:from-gold-bright dark:to-[#F3D77D] dark:text-emerald-deep text-xs font-extrabold shadow-sm hover:opacity-95 transition inline-flex items-center justify-center gap-1.5"
          >
            <Wand2 className="w-4 h-4" />
            <span>Kelime & Gramer Seç</span>
          </button>
        </div>
      </motion.section>
    </div>
  );
}
