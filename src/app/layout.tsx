import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LingoProvider } from "@/context/LingoContext";

export const metadata: Metadata = {
  title: "Lingozera Akademi — Kişiselleştirilmiş İngilizce Hikâye Stüdyosu",
  description:
    "Bildiğiniz kelimelere, hariç tuttuğunuz gramer konularına ve ilgi alanlarınıza göre üretilen sesli, görselli ve öbek vurgulu Comprehensible Input İngilizce hikâye platformu.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0B4F32",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400..700;1,7..72,400..700&family=Lora:ital,wght@0,400..700;1,400..700&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-gold-honey selection:text-ink">
        <LingoProvider>{children}</LingoProvider>
      </body>
    </html>
  );
}
