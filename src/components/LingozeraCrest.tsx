"use client";

import React from "react";

interface LingozeraCrestProps {
  size?: number;
  withWordmark?: boolean;
  withLaurels?: boolean;
  compact?: boolean;
  className?: string;
}

export function LingozeraCrest({
  size = 44,
  withWordmark = false,
  withLaurels = false,
  compact = false,
  className = "",
}: LingozeraCrestProps) {
  return (
    <div
      className={`inline-flex ${
        compact ? "flex-row items-center gap-2.5" : "flex-col items-center"
      } select-none ${className}`}
    >
      <div className="relative inline-flex items-center justify-center">
        {withLaurels && (
          <>
            {/* Merkezden Dışa Yayılan Altın-Zümrüt Kraliyet Işık Halesi (lv_0_20261215133919.jpg) */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-75"
              style={{
                background:
                  "radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(16,185,129,0.22) 48%, rgba(16,185,129,0) 76%)",
              }}
              aria-hidden="true"
            />
            <svg
              width={size * 2.55}
              height={size * 1.55}
              viewBox="0 0 280 172"
              fill="none"
              className="pointer-events-none relative z-10"
              aria-hidden="true"
            >
              {/* Çevreleyen İnce Kraliyet Altın Yay Çemberi */}
              <path
                d="M84 156 A 88 88 0 0 1 84 16"
                stroke="#D4A736"
                strokeOpacity="0.38"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <path
                d="M196 156 A 88 88 0 0 0 196 16"
                stroke="#D4A736"
                strokeOpacity="0.38"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* Sol ve Sağ Yıldız Mühürleri (✦) */}
              <path
                d="M18 86 L21.5 82.5 L25 74 L28.5 82.5 L37 86 L28.5 89.5 L25 98 L21.5 89.5 Z"
                fill="#EAB308"
                fillOpacity="0.85"
              />
              <path
                d="M243 86 L251.5 82.5 L255 74 L258.5 82.5 L262 86 L258.5 89.5 L255 98 L251.5 89.5 Z"
                fill="#EAB308"
                fillOpacity="0.85"
              />

              {/* Sol Altın Defne Çelengi Gövdesi */}
              <path
                d="M84 150 C48 124 38 76 64 24"
                stroke="#C89B2B"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              {[
                { x: 70, y: 138, r: -38 },
                { x: 58, y: 120, r: -28 },
                { x: 50, y: 100, r: -16 },
                { x: 48, y: 78, r: -2 },
                { x: 51, y: 57, r: 14 },
                { x: 58, y: 38, r: 28 },
              ].map((leaf, idx) => (
                <g
                  key={`l-${idx}`}
                  transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.r})`}
                >
                  <path
                    d="M-2 0 C-9 -6 -16 -5 -19 0 C-15 4 -8 4 -2 0 Z"
                    fill="#E2B746"
                    stroke="#B5851A"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M1 -1 C7 -8 14 -8 17 -3 C13 1 7 2 1 -1 Z"
                    fill="#C89B2B"
                  />
                  <circle cx="0" cy="-5" r="1.5" fill="#FDE047" />
                </g>
              ))}

              {/* Sağ Altın Defne Çelengi Gövdesi */}
              <path
                d="M196 150 C232 124 242 76 216 24"
                stroke="#C89B2B"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              {[
                { x: 210, y: 138, r: 38 },
                { x: 222, y: 120, r: 28 },
                { x: 230, y: 100, r: 16 },
                { x: 232, y: 78, r: 2 },
                { x: 229, y: 57, r: -14 },
                { x: 222, y: 38, r: -28 },
              ].map((leaf, idx) => (
                <g
                  key={`r-${idx}`}
                  transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.r})`}
                >
                  <path
                    d="M2 0 C9 -6 16 -5 19 0 C15 4 8 4 2 0 Z"
                    fill="#E2B746"
                    stroke="#B5851A"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M-1 -1 C-7 -8 -14 -8 -17 -3 C-13 1 -7 2 -1 -1 Z"
                    fill="#C89B2B"
                  />
                  <circle cx="0" cy="-5" r="1.5" fill="#FDE047" />
                </g>
              ))}
            </svg>
          </>
        )}

        {/* Orijinal İkiye Bölünmüş Zümrüt/Altın Lingozera Kalkan Arması (lv_0_20261215134429.jpg) */}
        <svg
          width={size}
          height={Math.round(size * 1.15)}
          viewBox="0 0 120 140"
          fill="none"
          className={`${
            withLaurels ? "absolute z-20" : ""
          } drop-shadow-[0_8px_20px_rgba(11,79,50,0.28)]`}
          aria-label="Lingozera Akademi Arması"
        >
          <defs>
            <linearGradient id="lingoEmeraldHalf" x1="17" y1="12" x2="60" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D5C39" />
              <stop offset="100%" stopColor="#052E1C" />
            </linearGradient>
            <linearGradient id="lingoGoldHalf" x1="60" y1="12" x2="103" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D99B16" />
            </linearGradient>
          </defs>

          {/* Dış Kristal Beyaz Kalkan Çerçevesi */}
          <path
            d="M60 5 L109 21.5 V66 C109 98.5 86.5 123 60 135 C33.5 123 11 98.5 11 66 V21.5 L60 5 Z"
            fill="#FFFFFF"
            stroke="#C89B2B"
            strokeWidth="2.4"
          />
          {/* Sol Derin Zümrüt Yarı */}
          <path
            d="M60 11.5 L17.5 25.5 V66 C17.5 94.5 36.8 116.5 60 128 V11.5 Z"
            fill="url(#lingoEmeraldHalf)"
          />
          {/* Sağ Kraliyet Altını Yarı */}
          <path
            d="M60 11.5 L102.5 25.5 V66 C102.5 94.5 83.2 116.5 60 128 V11.5 Z"
            fill="url(#lingoGoldHalf)"
          />
          {/* İnce İç Kontur Işığı */}
          <path
            d="M60 16 L97 28.5 V65 C97 90 80 110.5 60 121.5 C40 110.5 23 90 23 65 V28.5 L60 16 Z"
            stroke="#FEF3C7"
            strokeOpacity="0.72"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Sol Zümrüt Üzerinde 4 Köşeli Yıldız */}
          <path
            d="M35 36 L37.4 42.2 L43.6 44.5 L37.4 46.8 L35 53 L32.6 46.8 L26.4 44.5 L32.6 42.2 Z"
            fill="#FDE047"
          />
          {/* Tepe Dünya Küresi */}
          <circle
            cx="60"
            cy="43.5"
            r="14.8"
            fill="#073B24"
            stroke="#FDE047"
            strokeWidth="2.2"
          />
          <ellipse
            cx="60"
            cy="43.5"
            rx="7.2"
            ry="14.8"
            stroke="#FDE047"
            strokeWidth="1.6"
          />
          <line
            x1="45.5"
            y1="43.5"
            x2="74.5"
            y2="43.5"
            stroke="#FDE047"
            strokeWidth="1.6"
          />
          <path
            d="M48 36.5 Q60 39.5 72 36.5"
            stroke="#FDE047"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M48 50.5 Q60 47.5 72 50.5"
            stroke="#FDE047"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Kitap Sırtından Filizlenen Altın Yaprak */}
          <path
            d="M60 64 C60 48.5 72 38.5 83.5 37.5 C82.5 49.5 73.5 60.5 60 64 Z"
            fill="#FACC15"
            stroke="#073B24"
            strokeWidth="2.2"
          />
          <path
            d="M60 64 Q70 50 79.5 40.5"
            stroke="#073B24"
            strokeWidth="1.8"
            fill="none"
          />
          {/* Açık Kitap Alt Gölge Tabanı */}
          <path
            d="M30.5 67.5 L60 75.5 L89.5 67.5 V103.5 L60 111.5 L30.5 103.5 Z"
            fill="#073B24"
          />
          {/* Açık Kitap Sol Beyaz Sayfa */}
          <path
            d="M34 62.5 C44 62.5 53 65.5 60 71.5 V103.5 C53 97.5 44 95.5 34 95.5 V62.5 Z"
            fill="#FFFFFF"
            stroke="#073B24"
            strokeWidth="2"
          />
          {/* Açık Kitap Sağ Beyaz Sayfa */}
          <path
            d="M86 62.5 C76 62.5 67 65.5 60 71.5 V103.5 C67 97.5 76 95.5 86 95.5 V62.5 Z"
            fill="#FFFFFF"
            stroke="#073B24"
            strokeWidth="2"
          />
          {/* Altın Çift Sayfa Kurdelesi */}
          <path
            d="M31 99 C43 99 53 102 60 108 C67 102 77 99 89 99"
            stroke="#FDE047"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
          />
          {/* Sağ Sayfada Altın Bilgi Alevi */}
          <path
            d="M73.5 72.5 C73.5 72.5 80.5 78.5 78.5 85.8 C77.5 89 75 91 72.8 91 C69.6 91 67.5 88.5 68 85 C68.4 82 71 79.8 71 76.8 C69 78.8 67 81.2 67 84.5 C65.4 81.8 66.5 76 73.5 72.5 Z"
            fill="#EAB308"
          />
        </svg>
      </div>

      {withWordmark && (
        <div
          className={`flex flex-col ${
            compact ? "items-start text-left" : "items-center text-center mt-2"
          }`}
        >
          <span
            className={`font-serif font-bold tracking-[0.09em] text-ink dark:text-ink-darkText leading-none ${
              compact ? "text-base" : "text-2xl"
            }`}
          >
            LINGOZERA
          </span>
          <span
            className={`font-sans font-bold tracking-[0.3em] text-[#9A6B10] dark:text-gold-bright uppercase ${
              compact ? "text-[10px] mt-0.5" : "text-xs mt-1"
            }`}
          >
            AKADEMİ
          </span>
        </div>
      )}
    </div>
  );
}
