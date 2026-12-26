"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  EyeOff,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { SCREEN_DIRECTORY, ScreenId, useLingo } from "@/context/LingoContext";

export function VitrinExplorer() {
  const { activeScreen, setActiveScreen, isAdmin } = useLingo();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Canlı ürün görünümü: Geliştirici/Vitrin gezgini yalnızca doğrulanmış Admin hesabında DOM'da yer alır
  if (!isAdmin) {
    return null;
  }

  const goPrev = () => {
    const prev = activeScreen > 1 ? ((activeScreen - 1) as ScreenId) : 13;
    setActiveScreen(prev);
  };

  const goNext = () => {
    const next = activeScreen < 13 ? ((activeScreen + 1) as ScreenId) : 1;
    setActiveScreen(next);
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        title="Vitrin Gezginini Göster"
        className="fixed bottom-[86px] md:bottom-5 right-3.5 z-50 flex items-center gap-1.5 rounded-full liquid-glass-elevated px-3.5 py-2 text-xs font-extrabold text-emerald-brand dark:text-gold-bright hover:scale-105 transition"
      >
        <Compass className="w-3.5 h-3.5 text-gold dark:text-gold-bright" />
        <span>{activeScreen}/13</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-[86px] md:bottom-5 right-3.5 md:right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="mb-2.5 w-[315px] sm:w-[344px] max-h-[70vh] overflow-y-auto rounded-2xl liquid-glass-elevated p-3.5"
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gold/25">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-emerald-brand/12 dark:bg-gold/20 text-emerald-brand dark:text-gold-bright">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-ink dark:text-ink-darkText">
                    Vitrin Gezgini (13 Ekran)
                  </p>
                  <p className="text-[10px] text-[#4A5550] dark:text-[#B4D0C2]">
                    Zero-Burn • 0 TL Canlı Prototip Geçişi
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setIsMinimized(true);
                  }}
                  title="Köşeye Küçült"
                  className="p-1.5 rounded-lg text-[#4A5550] hover:bg-emerald-brand/10 dark:text-[#B4D0C2] dark:hover:bg-white/10"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  title="Kapat"
                  className="p-1.5 rounded-lg text-[#4A5550] hover:bg-emerald-brand/10 dark:text-[#B4D0C2] dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              {SCREEN_DIRECTORY.map((item) => {
                const active = item.id === activeScreen;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveScreen(item.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition ${
                      active
                        ? "bg-emerald-brand text-white dark:bg-gold/25 dark:text-gold-bright font-bold border border-gold/45 shadow-sm"
                        : "text-ink dark:text-ink-darkText hover:bg-emerald-brand/8 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="truncate">{item.shortTitle}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                        active
                          ? "bg-white/20 text-white dark:bg-gold/30 dark:text-gold-bright"
                          : "bg-emerald-brand/8 dark:bg-black/25 text-[#4A5550] dark:text-[#B4D0C2]"
                      }`}
                    >
                      {item.group}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kompakt Yüzer Sıvı Cam Hızlı Geçiş Kapsülü */}
      <div className="flex items-center gap-1 rounded-full liquid-glass-elevated px-2 py-1.5 text-ink dark:text-white">
        <button
          onClick={goPrev}
          title="Önceki Ekran"
          className="p-1.5 rounded-full hover:bg-emerald-brand/10 dark:hover:bg-white/15 transition"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsOpen((o) => !o)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-emerald-brand/10 dark:hover:bg-white/10 transition text-xs font-extrabold text-emerald-brand dark:text-gold-bright"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold dark:text-gold-bright shrink-0" />
          <span className="whitespace-nowrap">
            Vitrin Gezgini ({activeScreen}/13)
          </span>
        </button>

        <button
          onClick={goNext}
          title="Sonraki Ekran"
          className="p-1.5 rounded-full hover:bg-emerald-brand/10 dark:hover:bg-white/15 transition"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsMinimized(true)}
          title="Gizle / Küçült"
          className="p-1.5 rounded-full hover:bg-emerald-brand/10 dark:hover:bg-white/15 text-[#4A5550] dark:text-[#B4D0C2] transition"
        >
          <EyeOff className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
