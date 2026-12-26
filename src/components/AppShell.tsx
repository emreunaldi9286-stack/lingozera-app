"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookMarked,
  BookOpen,
  Coins,
  GraduationCap,
  Headphones,
  Home,
  Library,
  LogIn,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Sparkles,
  Sun,
  UserCheck,
  Wand2,
  X,
} from "lucide-react";
import { LingozeraCrest } from "./LingozeraCrest";
import { ScreenId, useLingo } from "@/context/LingoContext";

const DESKTOP_NAV: {
  id: ScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 1, label: "Karşılama & Giriş", icon: LogIn },
  { id: 2, label: "Ana Sayfa (Panel)", icon: Home },
  { id: 3, label: "Kitap Stüdyosu (1–4)", icon: Wand2 },
  { id: 7, label: "Kitap Okuyucu", icon: BookOpen },
  { id: 8, label: "Sesli Kitap Modu", icon: Headphones },
  { id: 9, label: "Tıkla-Gör Sözlük", icon: Sparkles },
  { id: 10, label: "Kelime & Phrasal", icon: BookMarked },
  { id: 11, label: "Gramer Akademisi", icon: GraduationCap },
  { id: 12, label: "Kütüphane & Yükle", icon: Library },
  { id: 13, label: "Profil, Kredi & Tema", icon: UserCheck },
];

const MOBILE_TABS: {
  id: ScreenId;
  matchIds: ScreenId[];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 2, matchIds: [1, 2], label: "Panel", icon: Home },
  { id: 3, matchIds: [3, 4, 5, 6], label: "Stüdyo", icon: Wand2 },
  { id: 7, matchIds: [7, 8, 9], label: "Okuyucu", icon: BookOpen },
  { id: 10, matchIds: [10, 11], label: "Akademi", icon: GraduationCap },
  { id: 12, matchIds: [12, 13], label: "Kütüphane", icon: Library },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeScreen,
    setActiveScreen,
    darkMode,
    setDarkMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    userName,
    userLevel,
    credits,
    activeBook,
    isGuest,
    isAdmin,
    authEmail,
    signOut,
    toastNotice,
    dismissToast,
  } = useLingo();

  const isStudioGroup = [3, 4, 5, 6].includes(activeScreen);

  return (
    <div className="min-h-screen flex flex-col md:flex-row lingo-ambient-stage text-ink dark:text-ink-darkText transition-colors duration-300">
      {/* =====================================================================
          MASAÜSTÜ SOL YAN MENÜ: DARALABİLEN SIVI CAM KABUK
          Referanslar: Imagens de movimento.mp4 + Black and light purple app icons.jpg
         ===================================================================== */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 86 : 276 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="hidden md:flex shrink-0 flex-col justify-between sticky top-0 h-screen z-30 p-3.5 overflow-y-auto overflow-x-hidden liquid-glass border-y-0 border-l-0 rounded-none"
      >
        <div className="space-y-4">
          {/* Üst Arma & Daralt/Genişlet Düğmesi */}
          <div
            className={`flex items-center ${
              sidebarCollapsed ? "flex-col gap-2.5" : "justify-between gap-2"
            }`}
          >
            <button
              onClick={() => setActiveScreen(2)}
              title="Ana Sayfaya Dön"
              className={`flex items-center rounded-2xl p-1.5 hover:bg-emerald-brand/8 dark:hover:bg-white/5 transition ${
                sidebarCollapsed ? "justify-center" : "flex-1 min-w-0"
              }`}
            >
              <LingozeraCrest
                size={36}
                withWordmark={!sidebarCollapsed}
                compact
              />
            </button>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? "Yan Menüyü Genişlet" : "Yan Menüyü Daralt"}
              className="p-2 rounded-xl liquid-pill text-emerald-brand dark:text-gold-bright hover:scale-105 transition shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* İnce Kristal Ayırıcı */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/35 to-transparent" />

          {/* Ekran Sekmeleri */}
          <nav className="space-y-1.5">
            {DESKTOP_NAV.map((item) => {
              const Icon = item.icon;
              const displayLabel =
                item.id === 13 && isAdmin ? "Profil, Kredi & Admin" : item.label;
              const isActive =
                item.id === activeScreen ||
                (item.id === 3 && isStudioGroup);

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  title={sidebarCollapsed ? displayLabel : undefined}
                  className={`relative w-full flex items-center ${
                    sidebarCollapsed ? "justify-center px-2 py-3" : "gap-3 px-3.5 py-2.5"
                  } rounded-2xl text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-white dark:text-gold-bright font-bold"
                      : "text-[#3D4B44] dark:text-[#B8D3C5] hover:text-ink dark:hover:text-white hover:bg-emerald-brand/6 dark:hover:bg-white/5"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="desktopActiveGlassTab"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#0B4F32] via-[#0E643F] to-[#0A462C] dark:from-[#165E3F]/90 dark:via-[#114B32]/90 dark:to-[#0C3825]/90 border border-gold/55 shadow-[0_8px_22px_-6px_rgba(11,79,50,0.45),inset_0_1.5px_0_rgba(255,255,255,0.38)]"
                    >
                      {/* Sol dikey neon ışık çizgisi */}
                      <span className="absolute left-1 top-2.5 bottom-2.5 w-1 rounded-full bg-gradient-to-b from-gold-bright via-emerald-300 to-gold-bright shadow-[0_0_10px_#FACC15]" />
                    </motion.div>
                  )}

                  <Icon
                    className={`relative z-10 w-[18px] h-[18px] shrink-0 ${
                      isActive ? "text-gold-bright" : ""
                    }`}
                  />
                  {!sidebarCollapsed && (
                    <span className="relative z-10 truncate">{displayLabel}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sol Alt Kullanıcı + Shopier Kredi Cam Kartı (Dar & Geniş Uyumlu) */}
        <div className="mt-4 space-y-2">
          {sidebarCollapsed ? (
            <>
              <button
                onClick={() => setActiveScreen(13)}
                title={`Shopier Bakiye: ${credits} Kredi — Paketleri Gör`}
                className="w-full py-2.5 px-1.5 rounded-2xl liquid-glass-elevated flex flex-col items-center justify-center gap-1 hover:scale-[1.03] transition"
              >
                <Coins className="w-4 h-4 text-gold dark:text-gold-bright" />
                <span className="text-[11px] font-extrabold text-emerald-brand dark:text-gold-bright">
                  {credits}
                </span>
              </button>
              {!isGuest && (
                <button
                  onClick={() => void signOut()}
                  title="Çıkış Yap"
                  className="w-full py-2 px-1.5 rounded-2xl liquid-pill flex items-center justify-center text-rose-700 dark:text-rose-300 hover:border-rose-400 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <div className="rounded-2xl liquid-glass-elevated p-3.5 space-y-2.5">
              {/* Aktif Hesap / Misafir Bilgisi */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-gold/20">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink dark:text-white truncate">
                    {isGuest ? "Misafir Ziyaretçi" : userName}
                  </p>
                  <p className="text-[10px] text-[#4A5550] dark:text-[#B4D0C2] truncate">
                    {isGuest ? "Kayıtsız önizleme" : authEmail}
                  </p>
                </div>
                {isGuest ? (
                  <button
                    onClick={() => setActiveScreen(1)}
                    className="px-2 py-1 rounded-lg bg-emerald-brand/12 dark:bg-gold/20 text-[10px] font-extrabold text-emerald-brand dark:text-gold-bright shrink-0 hover:underline"
                  >
                    Giriş
                  </button>
                ) : (
                  <button
                    onClick={() => void signOut()}
                    title="Çıkış Yap"
                    className="p-1.5 rounded-lg liquid-pill text-rose-700 dark:text-rose-300 hover:border-rose-400 transition shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4A5550] dark:text-[#B4D0C2]">
                  Shopier Bakiye
                </span>
                <span className="crystal-badge inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-honey/90 dark:bg-gold/20 text-amber-950 dark:text-gold-bright text-xs font-extrabold border border-gold/45">
                  <Coins className="w-3.5 h-3.5 text-amber-700 dark:text-gold-bright" />
                  {credits} Kredi
                </span>
              </div>
              <button
                onClick={() => setActiveScreen(13)}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#0F6A43] text-white dark:from-gold-bright dark:to-[#F3D579] dark:text-emerald-deep text-xs font-extrabold shadow-sm hover:opacity-95 transition"
              >
                Kredi & Paketleri Gör
              </button>
            </div>
          )}
        </div>
      </motion.aside>

      {/* =====================================================================
          SAĞ ANA SAHNE & ÜST SIVI CAM BAR
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 pb-28 md:pb-10">
        <header className="sticky top-0 z-30 liquid-glass border-t-0 border-x-0 rounded-none px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setActiveScreen(2)}
              className="md:hidden flex items-center shrink-0"
            >
              <LingozeraCrest size={32} withWordmark compact />
            </button>

            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              {isAdmin && (
                <span className="crystal-badge px-3 py-1 rounded-full bg-emerald-brand/12 dark:bg-emerald-accent/18 border border-emerald-brand/25 dark:border-emerald-400/30 text-emerald-brand dark:text-emerald-200 text-xs font-extrabold shrink-0">
                  Ekran {activeScreen} / 13
                </span>
              )}
              {activeScreen !== 7 && (
                <button
                  onClick={() => setActiveScreen(7)}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-pill text-xs font-semibold text-[#3B4942] dark:text-[#CBE3D6] hover:text-emerald-brand dark:hover:text-gold-bright transition truncate max-w-xs"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-brand dark:text-gold-bright shrink-0" />
                  <span className="truncate">Aktif Kitap: {activeBook.title}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Diyagonal Cam Yansımalı Seviye Rozeti (Neon blue doctor png.png) */}
            <button
              onClick={() => setActiveScreen(1)}
              title="Seviye Kalibrasyonunu Değiştir"
              className="crystal-badge min-h-[38px] px-3 py-1.5 rounded-xl liquid-pill text-xs font-extrabold text-emerald-brand dark:text-gold-bright hover:scale-[1.02] transition"
            >
              Seviye: {userLevel}
            </button>

            {/* Shopier Kredi Kapsülü */}
            <button
              onClick={() => setActiveScreen(13)}
              className="crystal-badge min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#FEF5D4] to-[#FBE6A2] dark:from-gold/25 dark:to-gold/15 border border-gold/55 text-xs font-extrabold text-amber-950 dark:text-gold-bright shadow-sm hover:scale-[1.02] transition"
            >
              <Coins className="w-3.5 h-3.5 text-amber-700 dark:text-gold-bright" />
              <span>{credits} Kredi</span>
            </button>

            {/* Tek Tık Sıvı Cam Tema Değiştirici (İnci Krem <-> Gece Zümrüdü) */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              title={
                darkMode
                  ? "İnci & Sıcak Krem Aydınlık Moda Geç"
                  : "Derin Gece Zümrüdü Koyu Moda Geç"
              }
              aria-label="Tema Değiştir"
              className="min-h-[38px] min-w-[38px] p-2 rounded-xl liquid-pill text-emerald-brand dark:text-gold-bright hover:scale-105 transition flex items-center justify-center"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-gold-bright" />
              ) : (
                <Moon className="w-4 h-4 text-emerald-brand" />
              )}
            </button>

            {/* Hızlı Oturum / Çıkış Düğmesi */}
            {isGuest ? (
              <button
                onClick={() => setActiveScreen(1)}
                className="hidden sm:inline-flex min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0B4F32] to-[#0F6A43] text-white dark:from-gold-bright dark:to-[#F3D579] dark:text-emerald-deep text-xs font-extrabold items-center gap-1.5 shadow-sm hover:opacity-95 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Giriş Yap</span>
              </button>
            ) : (
              <button
                onClick={() => void signOut()}
                title={`Çıkış Yap (${authEmail || userName})`}
                aria-label="Çıkış Yap"
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl liquid-pill text-xs font-extrabold text-rose-700 dark:text-rose-300 hover:border-rose-400 transition inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Çıkış</span>
              </button>
            )}
          </div>
        </header>

        {/* Global Yüzer Sıvı Cam Türkçe Bildirim (Toast) */}
        <AnimatePresence>
          {toastNotice && (
            <motion.div
              key={toastNotice.id}
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="fixed top-[68px] right-4 left-4 sm:left-auto sm:max-w-md z-50"
            >
              <div
                className={`rounded-2xl liquid-glass-elevated px-4 py-3 flex items-center justify-between gap-3 border shadow-xl text-xs font-bold ${
                  toastNotice.tone === "success"
                    ? "border-emerald-500/55 text-emerald-950 dark:text-emerald-100"
                    : toastNotice.tone === "warning"
                    ? "border-amber-400/65 text-amber-950 dark:text-amber-100"
                    : "border-gold/45 text-ink dark:text-white"
                }`}
              >
                <span className="leading-snug">{toastNotice.message}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {toastNotice.actionLabel && toastNotice.actionScreen && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveScreen(toastNotice.actionScreen!);
                        dismissToast();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#0B4F32] text-[#FEF08A] dark:bg-gold-bright dark:text-[#072A1B] text-[11px] font-extrabold cursor-pointer"
                    >
                      {toastNotice.actionLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={dismissToast}
                    aria-label="Bildirimi kapat"
                    className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sayfa Gövdesi */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-10">
          {children}
        </main>
      </div>

      {/* =====================================================================
          MOBİL YÜZER KAPSÜL ALT MENÜ + SAĞDA HIZLI "+" ÜRETİM KÜRESİ
          Referanslar: Music Player App Design + Aurora Music (55025dc1...)
         ===================================================================== */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none flex items-center gap-2.5">
        {/* Ana Yüzer Buzlu Cam Navigasyon Kapsülü */}
        <nav
          aria-label="Mobil Ana Menü"
          className="pointer-events-auto flex-1 rounded-full liquid-glass-elevated px-1.5 py-1.5 flex items-center justify-between"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.matchIds.includes(activeScreen);
            return (
              <button
                key={tab.id}
                onClick={() => setActiveScreen(tab.id)}
                className={`relative min-h-[44px] flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 ${
                  active
                    ? "px-3.5 py-2 text-white dark:text-emerald-deep font-extrabold"
                    : "px-2.5 py-2 text-[#4A5550] dark:text-[#B4D0C2] hover:text-ink dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="mobileFloatingActiveCapsule"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0B4F32] to-[#116E45] dark:from-[#E2C15A] dark:to-[#F6DB7B] shadow-[0_6px_18px_-4px_rgba(11,79,50,0.5)]"
                  >
                    {/* Aurora Music üst yatay ışık çizgisi */}
                    <span className="absolute top-0.5 left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full bg-white/85" />
                  </motion.div>
                )}
                <Icon className="relative z-10 w-[18px] h-[18px] shrink-0" />
                {active && (
                  <span className="relative z-10 text-[11px] tracking-tight whitespace-nowrap">
                    {tab.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sağda Ayrı Yüzer "+" Hızlı Stüdyo Küresi */}
        <button
          onClick={() => setActiveScreen(3)}
          title="Yeni Kişisel Hikâye Üret (Kitap Stüdyosu)"
          aria-label="Yeni Kişisel Hikâye Üret"
          className="pointer-events-auto glow-cta-capsule shrink-0"
        >
          <span className="glow-cta-inner w-12 h-12 flex items-center justify-center rounded-full">
            <Plus className="w-5 h-5 text-gold-bright" strokeWidth={2.6} />
          </span>
        </button>
      </div>
    </div>
  );
}
