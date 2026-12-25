"use client";

/**
 * Cihazdaki en doğal İngilizce tarayıcı sesini deterministik öncelik sırasıyla seçer.
 * Yalnızca kullanıcının kendi yüklediği metinler (0 TL Free kuralı) veya
 * Nöral TTS geçici olarak çevrimdışı kaldığında yedek olarak kullanılır.
 */

const PREFERRED_VOICE_PATTERNS = [
  /microsoft\s+andrew.*natural/i,
  /microsoft\s+ava.*natural/i,
  /microsoft\s+aria.*natural/i,
  /microsoft\s+sonia.*natural/i,
  /microsoft\s+jenny.*natural/i,
  /microsoft\s+guy.*natural/i,
  /google\s+us\s+english/i,
  /google\s+uk\s+english/i,
  /samantha/i,
  /daniel/i,
  /karen/i,
  /moira/i,
  /natural/i,
  /neural/i,
];

export function pickBestEnglishBrowserVoice(
  preferredAccent: "us" | "uk" = "us"
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  if (englishVoices.length === 0) return null;

  const accentPrefix = preferredAccent === "uk" ? "en-gb" : "en-us";

  // 1. Öncelik: Tercih edilen aksanda doğal/stüdyo sınıfı sesler
  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const matchAccent = englishVoices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(accentPrefix) && pattern.test(v.name)
    );
    if (matchAccent) return matchAccent;
  }

  // 2. Öncelik: Herhangi bir İngilizce doğal/stüdyo sınıfı ses
  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const matchAny = englishVoices.find((v) => pattern.test(v.name));
    if (matchAny) return matchAny;
  }

  // 3. Öncelik: Aksana uyan ilk İngilizce ses
  const accentMatch = englishVoices.find((v) =>
    v.lang.toLowerCase().startsWith(accentPrefix)
  );
  if (accentMatch) return accentMatch;

  return englishVoices[0];
}

export function speakWithBestBrowserVoice(
  text: string,
  rate = 1.0,
  preferredAccent: "us" | "uk" = "us"
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickBestEnglishBrowserVoice(preferredAccent);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = preferredAccent === "uk" ? "en-GB" : "en-US";
    }
    utter.rate = Math.min(2.0, Math.max(0.7, rate));
    window.speechSynthesis.speak(utter);
  } catch {
    // Sessiz yedek
  }
}
