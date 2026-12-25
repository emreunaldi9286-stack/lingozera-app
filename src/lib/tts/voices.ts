export type NarratorVoiceId = "andrew-us" | "ava-us" | "sonia-uk" | "aria-us";

export interface NarratorVoiceOption {
  id: NarratorVoiceId;
  edgeVoiceName: string;
  name: string;
  shortLabel: string;
  accentLabel: string;
  genderLabel: string;
  descriptionTr: string;
  flag: string;
}

export const DEFAULT_NARRATOR_VOICE_ID: NarratorVoiceId = "andrew-us";

export const NARRATOR_VOICES: NarratorVoiceOption[] = [
  {
    id: "andrew-us",
    edgeVoiceName: "en-US-AndrewNeural",
    name: "Andrew",
    shortLabel: "Andrew • US",
    accentLabel: "US Erkek",
    genderLabel: "Erkek",
    descriptionTr: "Sıcak, derin ve akıcı hikâye anlatıcısı (Varsayılan)",
    flag: "🇺🇸",
  },
  {
    id: "ava-us",
    edgeVoiceName: "en-US-AvaNeural",
    name: "Ava",
    shortLabel: "Ava • US",
    accentLabel: "US Kadın",
    genderLabel: "Kadın",
    descriptionTr: "Duru, doğal ve modern stüdyo telaffuzu",
    flag: "🇺🇸",
  },
  {
    id: "sonia-uk",
    edgeVoiceName: "en-GB-SoniaNeural",
    name: "Sonia",
    shortLabel: "Sonia • UK",
    accentLabel: "UK Kadın",
    genderLabel: "Kadın",
    descriptionTr: "Zarif ve anlaşılır İngiliz (British) aksanı",
    flag: "🇬🇧",
  },
  {
    id: "aria-us",
    edgeVoiceName: "en-US-AriaNeural",
    name: "Aria",
    shortLabel: "Aria • US",
    accentLabel: "US Kadın",
    genderLabel: "Kadın",
    descriptionTr: "Canlı, ifadeli ve vurgu gücü yüksek anlatım",
    flag: "🇺🇸",
  },
];

export function resolveNarratorVoice(id?: string | null): NarratorVoiceOption {
  const found = NARRATOR_VOICES.find((v) => v.id === id);
  return found || NARRATOR_VOICES[0];
}
