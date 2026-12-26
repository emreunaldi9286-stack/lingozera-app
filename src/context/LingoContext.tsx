"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import {
  ALL_CEFR_LEVELS,
  CefrSubLevel,
  GrammarTopic,
  LINGOZERA_GRAMMAR_CURRICULUM,
} from "@/data/grammarData";
import {
  INITIAL_BOOKS,
  lookupWordDetails,
  RawAffixItem,
  RawPhrasalVerbItem,
  RawWordItem,
  REAL_AFFIXES,
  REAL_PHRASAL_VERBS,
  ShowcaseBook,
  WordDictionaryCardData,
  WordLearningStatus,
} from "@/data/booksAndDictionary";
import { createClient } from "@/lib/supabase/client";
import { translateAuthErrorTr } from "@/lib/supabase/authErrors";
import {
  DbAffixRow,
  DbBookRow,
  DbGrammarRow,
  DbPhrasalRow,
  DbUserUploadRow,
  DbWordRow,
  mapDbAffixToItem,
  mapDbBookToShowcase,
  mapDbGrammarToTopic,
  mapDbPhrasalToItem,
  mapDbUploadToShowcase,
  mapDbWordToItem,
  toCefrLevel,
} from "@/lib/supabase/mappers";
import { fetchWordBandTotals } from "@/lib/supabase/wordsQuery";
import {
  useNeuralAudioPlayer,
  type AudioEngineMode,
} from "@/hooks/useNeuralAudioPlayer";
import type { NarratorVoiceId } from "@/lib/tts/voices";
import { playDictionaryAudio } from "@/lib/tts/dictionaryAudio";

export type ScreenId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export const SCREEN_DIRECTORY: { id: ScreenId; shortTitle: string; group: string }[] = [
  { id: 1, shortTitle: "1. Karşılama & Giriş", group: "Giriş" },
  { id: 2, shortTitle: "2. Ana Sayfa (Panel)", group: "Panel" },
  { id: 3, shortTitle: "3. Stüdyo 1/4: Seviye & Süre", group: "Kitap Stüdyosu" },
  { id: 4, shortTitle: "4. Stüdyo 2/4: Kelime & Gramer", group: "Kitap Stüdyosu" },
  { id: 5, shortTitle: "5. Stüdyo 3/4: Konu & Görsel", group: "Kitap Stüdyosu" },
  { id: 6, shortTitle: "6. Stüdyo 4/4: Tahmin & Onay", group: "Kitap Stüdyosu" },
  { id: 7, shortTitle: "7. Etkileşimli Kitap Okuyucu", group: "Okuma & Ses" },
  { id: 8, shortTitle: "8. Sadece Sesli Kitap Modu", group: "Okuma & Ses" },
  { id: 9, shortTitle: "9. Tıkla-Gör Sözlük & Lexa AI", group: "Okuma & Ses" },
  { id: 10, shortTitle: "10. Kelime, Phrasal & Kayıtlar", group: "Akademi" },
  { id: 11, shortTitle: "11. Gramer Akademisi (LG 1-50)", group: "Akademi" },
  { id: 12, shortTitle: "12. Kütüphane & Metin Yükleme", group: "Kütüphane" },
  { id: 13, shortTitle: "13. Profil, Kredi, Tema & Admin", group: "Ayarlar" },
];

export type ReaderFontChoice =
  | "Literata"
  | "Lora"
  | "Merriweather"
  | "Playfair Display"
  | "Plus Jakarta Sans";
export type AccentThemeChoice = "emerald" | "gold" | "sage";
export type PomodoroPhase = "work" | "short_break" | "long_break";
export type ChunkHighlightStyle = "honey" | "emerald" | "sapphire" | "rose" | "laser";
export type ReaderLineSpacing = "compact" | "relaxed" | "zen";

export interface PomodoroSettingsPatch {
  workMinutes?: number;
  shortBreakMinutes?: number;
  longBreakMinutes?: number;
  cyclesBeforeLongBreak?: number;
}

export interface StudioConfig {
  level: CefrSubLevel;
  sliderMode: "pages" | "minutes";
  targetPages: number;
  targetMinutes: number;
  selectedWords: string[];
  selectedPhrasalGroups: string[];
  topicText: string;
  selectedInterests: string[];
  visualMode: "visual" | "text_only";
  artStyle: string;
  visualFrequency: "low" | "rich" | "ai_auto";
  visualQuality: "standard" | "studio_hd" | "ai_auto";
  simulateFreeWall: boolean;
}

export interface GrammarUserRule {
  known: boolean;
  excluded: boolean;
}

export interface StudyHistoryDay {
  isoDate: string;
  day: string;
  short: string;
  weekdayCode: string;
  fullDay: string;
  dateNum: number;
  minutes: number;
  pages: number;
  words: number;
  pomodoros: number;
  read: boolean;
  listen: boolean;
  vocab: boolean;
  isToday?: boolean;
}

export interface ToastNotice {
  id: number;
  tone: "info" | "success" | "warning";
  message: string;
  actionLabel?: string;
  actionScreen?: ScreenId;
}

export interface WordProgressRecord {
  itemType: "word" | "phrasal_verb" | "affix";
  itemId: number;
  key: string;
  status: WordLearningStatus;
  level?: CefrSubLevel;
  wordItem?: RawWordItem;
}

export interface AuthActionResult {
  ok: boolean;
  needsEmailConfirmation?: boolean;
  messageTr?: string;
  errorTr?: string;
}

export interface GenerateBookActionResult {
  ok: boolean;
  code?: string;
  errorTr?: string;
  refunded?: boolean;
  creditBalance?: number;
  bookId?: string;
  adminImageNoteTr?: string | null;
}

interface LingoContextValue {
  // Gerçek Supabase Auth & Oturum
  authUser: User | null;
  authEmail: string | null;
  authLoading: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  dbReady: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName: string,
    level: CefrSubLevel
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  enterGuestMode: () => void;

  // Türkçe Bildirim Toast Katmanı
  toastNotice: ToastNotice | null;
  showToast: (
    message: string,
    tone?: ToastNotice["tone"],
    action?: { label: string; screen: ScreenId }
  ) => void;
  dismissToast: () => void;

  activeScreen: ScreenId;
  setActiveScreen: (s: ScreenId) => void;
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  accentTheme: AccentThemeChoice;
  setAccentTheme: (t: AccentThemeChoice) => void;
  readerFont: ReaderFontChoice;
  setReaderFont: (f: ReaderFontChoice) => void;

  userName: string;
  setUserName: (name: string) => void;
  userLevel: CefrSubLevel;
  setUserLevel: (lvl: CefrSubLevel) => void;
  reminderTime: string;
  setReminderTime: (timeStr: string) => void;

  // Canlı Salt-Okunur Kredi Bakiyesi + Ayrı 0 TL Demo Simülasyonu
  credits: number;
  demoCredits: number;
  addDemoCredits: (amount: number) => void;
  addCredits: (amount: number) => void;
  syncCreditBalance: (balance: number) => void;
  refreshCredits: () => Promise<number | null>;

  // Tam Özelleştirilebilir Akıllı Pomodoro & 300 Saat Dinleme Motoru
  pomodoroSeconds: number;
  pomodoroTotalPhaseSeconds: number;
  pomodoroRunning: boolean;
  pomodoroPhase: PomodoroPhase;
  pomodoroWorkMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  pomodoroCyclesBeforeLongBreak: number;
  pomodoroCompletedCycles: number;
  pomodoroSyncWithBook: boolean;
  bookRemainingMinutes: number;
  bookSuggestedBreakMinutes: number;
  togglePomodoro: () => void;
  resetPomodoro: () => void;
  setPomodoroPhase: (phase: PomodoroPhase) => void;
  updatePomodoroSettings: (patch: PomodoroSettingsPatch) => void;
  applyPomodoroPreset: (workMinutes: number, shortBreakMinutes: number, longBreakMinutes?: number) => void;
  togglePomodoroSyncWithBook: () => void;
  dailyReadMinutes: number;
  dailyGoalMinutes: number;
  setDailyGoalMinutes: (mins: number) => void;
  levelListeningHours: number;
  studyHistory14Days: StudyHistoryDay[];

  // Canlı Supabase Ana Dil Havuzları
  phrasalVerbsMaster: RawPhrasalVerbItem[];
  affixesMaster: RawAffixItem[];
  wordBandTotals: Record<string, number>;
  totalMasterWordsCount: number;
  registerWordMeta: (items: RawWordItem[]) => void;

  // Kelime ve Gramer Hafızası
  wordStatuses: Record<string, WordLearningStatus>;
  userWordProgressById: Record<number, WordProgressRecord>;
  savedWordItems: RawWordItem[];
  setWordStatus: (
    word: string,
    status: WordLearningStatus,
    explicitMeta?: {
      itemType?: "word" | "phrasal_verb" | "affix";
      itemId?: number;
      wordItem?: RawWordItem;
    }
  ) => void;
  knownWordsCount: number;
  learningWordsCount: number;
  knownWordCountByBand: Record<string, number>;
  grammarTopics: GrammarTopic[];
  updateGrammarVideoUrl: (
    code: string,
    url: string
  ) => Promise<{ ok: boolean; errorTr?: string }>;
  grammarVideosEnabled: boolean;
  setGlobalGrammarVideosVisibility: (
    visible: boolean
  ) => Promise<{ ok: boolean; errorTr?: string }>;
  showGrammarVideos: boolean;
  setShowGrammarVideos: (v: boolean) => void;
  grammarRules: Record<string, GrammarUserRule>;
  toggleGrammarKnown: (code: string) => void;
  toggleGrammarExcluded: (code: string) => void;

  // Kitap Stüdyosu (Ekran 3-6)
  studio: StudioConfig;
  updateStudio: (patch: Partial<StudioConfig>) => void;
  calculatedStudioCost: number;
  estimatedAudioMinutes: number;
  generateBookFromStudio: () => Promise<GenerateBookActionResult>;
  startStoryFromSelectedWords: (words: string[]) => void;

  // Kitaplar & Okuyucu (Ekran 7-9, 12)
  books: ShowcaseBook[];
  addCustomUploadedBook: (
    title: string,
    rawText: string,
    sourceLabel: string
  ) => Promise<void>;
  addAdminShowcaseBook: (
    title: string,
    level: CefrSubLevel,
    summarySentence: string
  ) => Promise<{ ok: boolean; errorTr?: string }>;
  activeBook: ShowcaseBook;
  openBookInReader: (bookId: string, audioOnly?: boolean) => void;
  currentPageIndex: number;
  setCurrentPageIndex: (idx: number) => void;
  currentSentenceIndex: number;
  setCurrentSentenceIndex: (idx: number) => void;
  currentChunkIndex: number;
  setCurrentChunkIndex: (idx: number) => void;
  isPlayingAudio: boolean;
  setIsPlayingAudio: (playing: boolean) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (spd: number) => void;
  isMuted: boolean;
  setIsMuted: (m: boolean) => void;
  autoPageTurn: boolean;
  setAutoPageTurn: (v: boolean) => void;
  loopSentence: boolean;
  setLoopSentence: (v: boolean) => void;
  autoPauseSentence: boolean;
  setAutoPauseSentence: (v: boolean) => void;
  chunkHighlightStyle: ChunkHighlightStyle;
  setChunkHighlightStyle: (style: ChunkHighlightStyle) => void;
  readerFontSize: number;
  setReaderFontSize: (size: number) => void;
  readerLineSpacing: ReaderLineSpacing;
  setReaderLineSpacing: (spacing: ReaderLineSpacing) => void;
  readerFocusMode: boolean;
  setReaderFocusMode: (v: boolean) => void;

  // Gerçek Nöral TTS & <audio> Oynatıcı (Motor 2)
  narratorVoice: NarratorVoiceId;
  setNarratorVoice: (voice: NarratorVoiceId) => void;
  audioEngineMode: AudioEngineMode;
  audioCurrentMs: number;
  audioDurationMs: number;
  audioEnergyLevel: number;
  audioEnergyBins: number[];
  seekAudioToMs: (ms: number) => void;
  seekAudioBySeconds: (deltaSec: number) => void;
  jumpToSentenceAndChunk: (sentenceIdx: number, chunkIdx?: number) => void;

  // Tıkla-Gör Sözlük & Lexa AI Kartı (Ekran 9)
  activeDictionaryCard: WordDictionaryCardData | null;
  isDictionaryModalOpen: boolean;
  openWordDictionary: (word: string, sentenceEn: string, sentenceTr: string) => void;
  closeWordDictionary: () => void;
  speakEnglishText: (text: string, rate?: number, directAudioUrl?: string | null) => void;
}

const LingoContext = createContext<LingoContextValue | null>(null);

const clampInt = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(val)));

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const TR_MONTHS_SHORT = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];
const TR_WEEKDAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const TR_WEEKDAYS_FULL = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function build14DaySkeleton(
  sessionsByDate: Map<
    string,
    { minutes: number; pages: number; pomodoros: number }
  >,
  isGuestPreview: boolean
): StudyHistoryDay[] {
  const result: StudyHistoryDay[] = [];
  const today = new Date();
  const demoMins = [18, 32, 24, 15, 40, 28, 20, 35, 16, 44, 26, 31, 29, 22];

  for (let i = 13; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    const isoDate = `${y}-${m}-${d}`;
    const isToday = i === 0;
    const real = sessionsByDate.get(isoDate);
    const idx = 13 - i;

    const minutes = real
      ? real.minutes
      : isGuestPreview
      ? demoMins[idx] || 0
      : 0;
    const pages = real
      ? real.pages
      : isGuestPreview
      ? Math.max(2, Math.round(minutes / 4))
      : 0;
    const pomodoros = real
      ? real.pomodoros
      : isGuestPreview
      ? Math.max(1, Math.round(minutes / 20))
      : 0;

    result.push({
      isoDate,
      day: isToday ? "Bugün" : `${dt.getDate()} ${TR_MONTHS_SHORT[dt.getMonth()]}`,
      short: String(dt.getDate()),
      weekdayCode: TR_WEEKDAYS_SHORT[dt.getDay()],
      fullDay: isToday
        ? `${TR_WEEKDAYS_FULL[dt.getDay()]} (Bugün)`
        : TR_WEEKDAYS_FULL[dt.getDay()],
      dateNum: dt.getDate(),
      minutes,
      pages,
      words: real ? Math.round(minutes / 3) : isGuestPreview ? Math.round(minutes / 2.5) : 0,
      pomodoros,
      read: minutes > 0,
      listen: minutes > 0,
      vocab: minutes >= 10,
      isToday,
    });
  }
  return result;
}

function buildGuestDefaultGrammarRules(
  topics: GrammarTopic[]
): Record<string, GrammarUserRule> {
  const map: Record<string, GrammarUserRule> = {};
  topics.forEach((g, idx) => {
    map[g.code] = {
      known: idx < 15,
      excluded: idx >= 40 && idx <= 44,
    };
  });
  return map;
}

function parsePreferredTheme(raw?: string | null): {
  dark: boolean;
  accent: AccentThemeChoice;
} {
  if (!raw) return { dark: false, accent: "emerald" };
  const parts = raw.split(":");
  const dark = parts[0] === "dark";
  const acc = parts[1];
  const accent: AccentThemeChoice =
    acc === "gold" || acc === "sage" || acc === "emerald" ? acc : "emerald";
  return { dark, accent };
}

function normalizeReaderFont(raw?: string | null): ReaderFontChoice {
  const valid: ReaderFontChoice[] = [
    "Literata",
    "Lora",
    "Merriweather",
    "Playfair Display",
    "Plus Jakarta Sans",
  ];
  if (raw && valid.includes(raw as ReaderFontChoice)) {
    return raw as ReaderFontChoice;
  }
  return "Literata";
}

function mapUploadSourceTypeToDb(
  sourceLabel: string
): "text" | "epub" | "pdf" | "article" {
  const lower = sourceLabel.toLowerCase();
  if (lower.includes("web") || lower.includes("makale") || lower.includes("article")) {
    return "article";
  }
  if (lower.includes("epub")) return "epub";
  if (lower.includes("pdf")) return "pdf";
  return "text";
}

export function LingoProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);

  // Auth & DB durumları
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [dbReady, setDbReady] = useState<boolean>(false);

  const isGuest = !authUser;
  const authEmail = authUser?.email ?? null;
  const isAdmin =
    Boolean(authUser) &&
    (authUser?.app_metadata?.role === "admin" ||
      String(authUser?.app_metadata?.role || "").toLowerCase() === "admin");

  // Toast bildirim katmanı
  const [toastNotice, setToastNotice] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastGuestPromptRef = useRef<number>(0);

  const showToast = useCallback(
    (
      message: string,
      tone: ToastNotice["tone"] = "info",
      action?: { label: string; screen: ScreenId }
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToastNotice({
        id: Date.now(),
        tone,
        message,
        actionLabel: action?.label,
        actionScreen: action?.screen,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToastNotice(null);
      }, 4800);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastNotice(null);
  }, []);

  const promptGuestToLogin = useCallback(
    (reason?: string) => {
      const now = Date.now();
      if (now - lastGuestPromptRef.current < 9000) return;
      lastGuestPromptRef.current = now;
      showToast(
        reason ||
          "Misafir modundasın. İlerlemenin sayfa yenilenince silinmemesi için ücretsiz hesap aç veya giriş yap.",
        "warning",
        { label: "Giriş Yap", screen: 1 }
      );
    },
    [showToast]
  );

  // Ekran, Tema ve Profil Ayarları
  const [activeScreen, setActiveScreenState] = useState<ScreenId>(1);
  const [darkMode, setDarkModeState] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [accentTheme, setAccentThemeState] = useState<AccentThemeChoice>("emerald");
  const [readerFont, setReaderFontState] = useState<ReaderFontChoice>("Literata");

  const [userName, setUserNameState] = useState<string>("Misafir");
  const [userLevel, setUserLevelState] = useState<CefrSubLevel>("B1+");
  const [reminderTime, setReminderTimeState] = useState<string>("20:30");

  // Kredi Bakiyesi: Gerçek DB `credit_balance` (salt-okunur) + Ayrı 0 TL Demo Simülasyonu
  const [credits, setCredits] = useState<number>(0);
  const [demoCredits, setDemoCredits] = useState<number>(0);

  // Akıllı Pomodoro & 300 Saat Dinleme Durumu
  const [pomodoroPhase, setPomodoroPhaseState] = useState<PomodoroPhase>("work");
  const [pomodoroWorkMinutes, setPomodoroWorkMinutes] = useState<number>(25);
  const [pomodoroShortBreakMinutes, setPomodoroShortBreakMinutes] = useState<number>(5);
  const [pomodoroLongBreakMinutes, setPomodoroLongBreakMinutes] = useState<number>(15);
  const [pomodoroCyclesBeforeLongBreak, setPomodoroCyclesBeforeLongBreak] = useState<number>(4);
  const [pomodoroCompletedCycles, setPomodoroCompletedCycles] = useState<number>(0);
  const [pomodoroSyncWithBook, setPomodoroSyncWithBook] = useState<boolean>(false);
  const [pomodoroSeconds, setPomodoroSeconds] = useState<number>(25 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState<boolean>(false);

  const [dailyGoalMinutes, setDailyGoalMinutesState] = useState<number>(30);
  const [todaySessionSeconds, setTodaySessionSeconds] = useState<number>(0);
  const [baseListeningSeconds, setBaseListeningSeconds] = useState<number>(0);
  const [unsavedListeningSeconds, setUnsavedListeningSeconds] = useState<number>(0);
  const [sessionsByDate, setSessionsByDate] = useState<
    Map<string, { minutes: number; pages: number; pomodoros: number }>
  >(() => new Map());

  // Canlı Supabase Ana Veri Havuzları
  const [grammarTopics, setGrammarTopics] = useState<GrammarTopic[]>(
    LINGOZERA_GRAMMAR_CURRICULUM
  );
  const [phrasalVerbsMaster, setPhrasalVerbsMaster] =
    useState<RawPhrasalVerbItem[]>(REAL_PHRASAL_VERBS);
  const [affixesMaster, setAffixesMaster] = useState<RawAffixItem[]>(REAL_AFFIXES);
  const [wordBandTotals, setWordBandTotals] = useState<Record<string, number>>({
    A1: 849,
    A2: 768,
    B1: 692,
    B2: 1315,
    C1: 1277,
  });

  // Kelime / Phrasal / Affix ID çözümleme önbelleği
  const wordMetaByKeyRef = useRef<Map<string, RawWordItem>>(new Map());
  const phrasalByKeyRef = useRef<Map<string, RawPhrasalVerbItem>>(new Map());
  const affixByKeyRef = useRef<Map<string, RawAffixItem>>(new Map());

  useEffect(() => {
    const map = new Map<string, RawPhrasalVerbItem>();
    phrasalVerbsMaster.forEach((pv) => map.set(pv.verb.toLowerCase().trim(), pv));
    phrasalByKeyRef.current = map;
  }, [phrasalVerbsMaster]);

  useEffect(() => {
    const map = new Map<string, RawAffixItem>();
    affixesMaster.forEach((af) => map.set(af.affix.toLowerCase().trim(), af));
    affixByKeyRef.current = map;
  }, [affixesMaster]);

  const registerWordMeta = useCallback((items: RawWordItem[]) => {
    items.forEach((item) => {
      wordMetaByKeyRef.current.set(item.word.toLowerCase().trim(), item);
    });
  }, []);

  // Kullanıcı Dil İlerlemesi (Canlı Supabase + Optimistic UI)
  const [wordStatuses, setWordStatuses] = useState<Record<string, WordLearningStatus>>({
    breeze: "learning",
    unbelievable: "learning",
    extraordinary: "learning",
    serene: "learning",
  });
  const [userWordProgressById, setUserWordProgressById] = useState<
    Record<number, WordProgressRecord>
  >({});

  const [showGrammarVideos, setShowGrammarVideos] = useState<boolean>(false);
  const [grammarRules, setGrammarRules] = useState<Record<string, GrammarUserRule>>(() =>
    buildGuestDefaultGrammarRules(LINGOZERA_GRAMMAR_CURRICULUM)
  );

  // Kitap Stüdyosu Varsayılan Ayarları
  const [studio, setStudio] = useState<StudioConfig>({
    level: "B1+",
    sliderMode: "pages",
    targetPages: 8,
    targetMinutes: 15,
    selectedWords: [
      "breeze",
      "unbelievable",
      "extraordinary",
      "serene",
      "figure out",
      "carry on",
    ],
    selectedPhrasalGroups: ["1/38", "3/38", "6/38"],
    topicText:
      "Glacies buz gezegeninin fırtınalı gökyüzünde antik bir kütüphane haritasını kurtarmaya çalışan gezginin serüveni",
    selectedInterests: ["Macera & Keşif", "Bilim Kurgu", "Psikoloji"],
    visualMode: "visual",
    artStyle: "Sinematik Film Kalitesi",
    visualFrequency: "rich",
    visualQuality: "studio_hd",
    simulateFreeWall: false,
  });

  // Kitaplar ve Okuyucu Durumu
  const [books, setBooks] = useState<ShowcaseBook[]>(INITIAL_BOOKS);
  const [activeBookId, setActiveBookId] = useState<string>(INITIAL_BOOKS[0].id);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(0);
  const [currentChunkIndex, setCurrentChunkIndex] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [autoPageTurn, setAutoPageTurn] = useState<boolean>(false);
  const [loopSentence, setLoopSentence] = useState<boolean>(false);
  const [autoPauseSentence, setAutoPauseSentence] = useState<boolean>(false);
  const [chunkHighlightStyle, setChunkHighlightStyle] =
    useState<ChunkHighlightStyle>("honey");
  const [readerFontSize, setReaderFontSizeState] = useState<number>(20);
  const [readerLineSpacing, setReaderLineSpacing] =
    useState<ReaderLineSpacing>("relaxed");
  const [readerFocusMode, setReaderFocusMode] = useState<boolean>(false);
  const [wasPlayingBeforeDict, setWasPlayingBeforeDict] = useState<boolean>(false);

  const setReaderFontSize = (size: number) => {
    setReaderFontSizeState(clampInt(size, 15, 28));
  };

  // Tıkla-Gör Sözlük ("Breeze" Varsayılan Önizleme ile Hazır)
  const [activeDictionaryCard, setActiveDictionaryCard] =
    useState<WordDictionaryCardData | null>(() =>
      lookupWordDetails(
        "breeze",
        "The cool breeze blowing through the window felt refreshing.",
        "Pencereden esen serin meltem ferahlatıcı hissettirdi."
      )
    );
  const [isDictionaryModalOpen, setIsDictionaryModalOpen] = useState<boolean>(false);

  // Refs for stable access inside timers / debouncers
  const authUserRef = useRef<User | null>(null);
  authUserRef.current = authUser;
  const userLevelRef = useRef<CefrSubLevel>(userLevel);
  userLevelRef.current = userLevel;
  const activeBookIdRef = useRef<string>(activeBookId);
  activeBookIdRef.current = activeBookId;
  const currentPageIndexRef = useRef<number>(currentPageIndex);
  currentPageIndexRef.current = currentPageIndex;
  const baseListeningSecondsRef = useRef<number>(baseListeningSeconds);
  baseListeningSecondsRef.current = baseListeningSeconds;
  const unsavedListeningSecondsRef = useRef<number>(unsavedListeningSeconds);
  unsavedListeningSecondsRef.current = unsavedListeningSeconds;

  // Profil güncelleme yardımcı fonksiyonu (KRİTİK: ASLA credit_balance göndermez!)
  const profileDebounceRef = useRef<number | null>(null);
  const persistProfilePatch = useCallback(
    (
      patch: {
        display_name?: string;
        current_cefr_level?: CefrSubLevel;
        daily_goal_minutes?: number;
        preferred_theme?: string;
        preferred_reader_font?: ReaderFontChoice;
        reminder_time?: string | null;
      },
      debounceMs = 0
    ) => {
      const user = authUserRef.current;
      if (!user) return;

      const execute = async () => {
        const { error } = await supabase
          .from("profiles")
          .update(patch)
          .eq("id", user.id);
        if (error) {
          console.warn("Profil güncelleme hatası:", error.message);
        }
      };

      if (debounceMs > 0) {
        if (profileDebounceRef.current) {
          window.clearTimeout(profileDebounceRef.current);
        }
        profileDebounceRef.current = window.setTimeout(() => {
          void execute();
        }, debounceMs);
      } else {
        void execute();
      }
    },
    [supabase]
  );

  // Dinleme / Pomodoro ilerlemesini reading_sessions + profiles.level_listening_seconds'a kaydet
  const flushStudyProgress = useCallback(
    async (opts?: { extraPomodoro?: number; force?: boolean }) => {
      const user = authUserRef.current;
      const pendingSec = unsavedListeningSecondsRef.current;
      const deltaPomo = opts?.extraPomodoro ?? 0;

      if (!user) return;
      if (!opts?.force && pendingSec < 5 && deltaPomo === 0) return;

      // Sıfırla ki çift yazım olmasın
      unsavedListeningSecondsRef.current = 0;
      setUnsavedListeningSeconds(0);

      const newTotalListening = baseListeningSecondsRef.current + pendingSec;
      setBaseListeningSeconds(newTotalListening);
      baseListeningSecondsRef.current = newTotalListening;

      const todayIso = getTodayIsoDate();
      const rawBookId = activeBookIdRef.current;
      const isUpload = rawBookId.startsWith("upload-");
      const strippedUploadId = isUpload ? rawBookId.replace(/^upload-/, "") : null;
      const validBookUuid = !isUpload && UUID_REGEX.test(rawBookId) ? rawBookId : null;
      const validUploadUuid =
        strippedUploadId && UUID_REGEX.test(strippedUploadId)
          ? strippedUploadId
          : null;

      try {
        // 1. profiles.level_listening_seconds güncelle (credit_balance'a asla dokunmaz)
        if (pendingSec > 0) {
          await supabase
            .from("profiles")
            .update({ level_listening_seconds: newTotalListening })
            .eq("id", user.id);
        }

        // 2. Bugünün reading_sessions satırını bul veya ekle
        const { data: existingRows } = await supabase
          .from("reading_sessions")
          .select("id, reading_seconds, listening_seconds, pomodoro_count")
          .eq("user_id", user.id)
          .eq("session_date", todayIso)
          .order("updated_at", { ascending: false })
          .limit(1);

        const existing = existingRows?.[0];
        if (existing) {
          await supabase
            .from("reading_sessions")
            .update({
              book_id: validBookUuid,
              upload_id: validUploadUuid,
              last_page: Math.max(1, currentPageIndexRef.current + 1),
              reading_seconds: (existing.reading_seconds || 0) + pendingSec,
              listening_seconds: (existing.listening_seconds || 0) + pendingSec,
              pomodoro_count: (existing.pomodoro_count || 0) + deltaPomo,
              cefr_level_at_session: userLevelRef.current,
            })
            .eq("id", existing.id);
        } else {
          await supabase.from("reading_sessions").insert({
            user_id: user.id,
            book_id: validBookUuid,
            upload_id: validUploadUuid,
            last_page: Math.max(1, currentPageIndexRef.current + 1),
            reading_seconds: pendingSec,
            listening_seconds: pendingSec,
            pomodoro_count: deltaPomo,
            cefr_level_at_session: userLevelRef.current,
            session_date: todayIso,
          });
        }

        // Bugünün yerel özetini güncelle
        setTodaySessionSeconds((s) => s + pendingSec);
        setSessionsByDate((prev) => {
          const next = new Map(prev);
          const cur = next.get(todayIso) || { minutes: 0, pages: 1, pomodoros: 0 };
          next.set(todayIso, {
            minutes: Math.max(
              cur.minutes,
              Math.round((todaySessionSeconds + pendingSec) / 60)
            ),
            pages: Math.max(cur.pages, currentPageIndexRef.current + 1),
            pomodoros: cur.pomodoros + deltaPomo,
          });
          return next;
        });
      } catch (err) {
        console.warn("Çalışma oturumu kaydedilemedi:", err);
      }
    },
    [supabase, todaySessionSeconds]
  );

  // =========================================================================
  // CANLI SUPABASE ANA HAVUZ + KULLANICI VERİSİ YÜKLEYİCİLERİ
  // =========================================================================
  const loadPublicMasterData = useCallback(async () => {
    try {
      const [grammarRes, affixesRes, phrasalsRes, booksRes, bandCounts] =
        await Promise.all([
          supabase
            .from("grammar_topics")
            .select(
              "id, code, cefr_level, stage_number, title_tr, scope_summary_tr, lesson_notes_md, youtube_url, is_youtube_visible, sort_order"
            )
            .order("sort_order", { ascending: true }),
          supabase
            .from("affixes_master")
            .select(
              "id, affix, affix_type, meaning_tr, meaning_en, examples, example_sentence_en, example_sentence_tr"
            )
            .order("id", { ascending: true }),
          supabase
            .from("phrasal_verbs_master")
            .select(
              "id, group_no, verb, meaning_tr, separable, cefr_level, example_en, example_tr"
            )
            .order("group_no", { ascending: true })
            .order("id", { ascending: true }),
          supabase
            .from("books")
            .select(
              "id, slug, owner_id, visibility, title, subtitle_tr, cefr_level, topic_prompt, visual_mode, art_style, total_pages, estimated_audio_seconds, credits_spent, included_word_ids, excluded_grammar_codes, cover_image_url, created_at, book_pages(id, book_id, page_number, chapter_heading, illustration_url, illustration_caption, audio_url, sentences_json)"
            )
            .order("created_at", { ascending: true }),
          fetchWordBandTotals(),
        ]);

      let loadedGrammar: GrammarTopic[] = LINGOZERA_GRAMMAR_CURRICULUM;
      if (!grammarRes.error && grammarRes.data && grammarRes.data.length > 0) {
        loadedGrammar = (grammarRes.data as DbGrammarRow[]).map(mapDbGrammarToTopic);
        setGrammarTopics(loadedGrammar);
      }

      let loadedAffixes: RawAffixItem[] = REAL_AFFIXES;
      if (!affixesRes.error && affixesRes.data && affixesRes.data.length > 0) {
        loadedAffixes = (affixesRes.data as DbAffixRow[]).map(mapDbAffixToItem);
        setAffixesMaster(loadedAffixes);
      }

      let loadedPhrasals: RawPhrasalVerbItem[] = REAL_PHRASAL_VERBS;
      if (!phrasalsRes.error && phrasalsRes.data && phrasalsRes.data.length > 0) {
        loadedPhrasals = (phrasalsRes.data as DbPhrasalRow[]).map(mapDbPhrasalToItem);
        setPhrasalVerbsMaster(loadedPhrasals);
      }

      if (Object.values(bandCounts).some((n) => n > 0)) {
        setWordBandTotals(bandCounts);
      }

      const loadedBooks: ShowcaseBook[] =
        !booksRes.error && booksRes.data && booksRes.data.length > 0
          ? (booksRes.data as DbBookRow[]).map((b) =>
              mapDbBookToShowcase(b, authUserRef.current?.id)
            )
          : INITIAL_BOOKS;

      setBooks((prev) => {
        // Giriş yapan kullanıcının önceden yüklenmiş özel upload kitaplarını koru
        const existingUploads = prev.filter((b) => b.id.startsWith("upload-"));
        return [...existingUploads, ...loadedBooks];
      });
      setActiveBookId((curr) =>
        loadedBooks.some((b) => b.id === curr) ? curr : loadedBooks[0].id
      );

      setDbReady(true);
      return { loadedGrammar, loadedAffixes, loadedPhrasals, loadedBooks };
    } catch (err) {
      console.warn("Supabase ana veri havuzu yüklenemedi:", err);
      setDbReady(true);
      return {
        loadedGrammar: LINGOZERA_GRAMMAR_CURRICULUM,
        loadedAffixes: REAL_AFFIXES,
        loadedPhrasals: REAL_PHRASAL_VERBS,
        loadedBooks: INITIAL_BOOKS,
      };
    }
  }, [supabase]);

  const loadUserLiveData = useCallback(
    async (
      user: User,
      masterContext?: {
        loadedAffixes: RawAffixItem[];
        loadedPhrasals: RawPhrasalVerbItem[];
      }
    ) => {
      const affixesList = masterContext?.loadedAffixes || affixesMaster;
      const phrasalsList = masterContext?.loadedPhrasals || phrasalVerbsMaster;

      const fourteenDaysAgo = new Date();
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
      const fromDateIso = fourteenDaysAgo.toISOString().slice(0, 10);

      const [
        profileRes,
        wordProgRes,
        grammarProgRes,
        uploadsRes,
        sessionsRes,
        booksRes,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, display_name, current_cefr_level, credit_balance, daily_goal_minutes, level_listening_seconds, preferred_theme, preferred_reader_font, reminder_time"
          )
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("user_word_progress")
          .select("item_type, item_id, status, saved_for_story")
          .eq("user_id", user.id),
        supabase
          .from("user_grammar_progress")
          .select("grammar_code, is_known, exclude_from_stories")
          .eq("user_id", user.id),
        supabase
          .from("user_uploads")
          .select("id, user_id, title, source_type, parsed_pages_json, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("reading_sessions")
          .select(
            "session_date, last_page, reading_seconds, listening_seconds, pomodoro_count"
          )
          .eq("user_id", user.id)
          .gte("session_date", fromDateIso)
          .order("session_date", { ascending: true }),
        supabase
          .from("books")
          .select(
            "id, slug, owner_id, visibility, title, subtitle_tr, cefr_level, topic_prompt, visual_mode, art_style, total_pages, estimated_audio_seconds, credits_spent, included_word_ids, excluded_grammar_codes, cover_image_url, created_at, book_pages(id, book_id, page_number, chapter_heading, illustration_url, illustration_caption, audio_url, sentences_json)"
          )
          .order("created_at", { ascending: true }),
      ]);

      // 1. Profil bilgileri
      let resolvedLevel: CefrSubLevel = "B1";
      if (!profileRes.error && profileRes.data) {
        const p = profileRes.data;
        const nameFromProfile =
          p.display_name ||
          (user.user_metadata?.display_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Lingozera Öğrencisi";
        resolvedLevel = toCefrLevel(p.current_cefr_level, "B1");
        const parsedTheme = parsePreferredTheme(p.preferred_theme);

        setUserNameState(nameFromProfile);
        setUserLevelState(resolvedLevel);
        setStudio((prev) => ({ ...prev, level: resolvedLevel }));
        setCredits(Number(p.credit_balance ?? 0));
        setDailyGoalMinutesState(Number(p.daily_goal_minutes ?? 30));
        setBaseListeningSeconds(Number(p.level_listening_seconds ?? 0));
        setDarkModeState(parsedTheme.dark);
        setAccentThemeState(parsedTheme.accent);
        setReaderFontState(normalizeReaderFont(p.preferred_reader_font));
        if (p.reminder_time) {
          setReminderTimeState(String(p.reminder_time).slice(0, 5));
        }
      } else {
        setUserNameState(
          (user.user_metadata?.display_name as string | undefined) ||
            user.email?.split("@")[0] ||
            "Lingozera Öğrencisi"
        );
        setCredits(0);
      }

      // 2. Kelime, Phrasal Verb ve Ek-Kök İlerlemesi (user_word_progress)
      const nextWordStatuses: Record<string, WordLearningStatus> = {};
      const nextById: Record<number, WordProgressRecord> = {};

      if (!wordProgRes.error && wordProgRes.data) {
        const phrasalById = new Map<number, RawPhrasalVerbItem>(
          phrasalsList.map((p) => [p.id, p])
        );
        const affixById = new Map<number, RawAffixItem>(
          affixesList.map((a) => [a.id, a])
        );

        const wordRows: { item_id: number; status: WordLearningStatus }[] = [];

        for (const row of wordProgRes.data) {
          const st = row.status as WordLearningStatus;
          const idNum = Number(row.item_id);
          if (row.item_type === "phrasal_verb") {
            const pv = phrasalById.get(idNum);
            if (pv) {
              nextWordStatuses[pv.verb.toLowerCase().trim()] = st;
            }
          } else if (row.item_type === "affix") {
            const af = affixById.get(idNum);
            if (af) {
              nextWordStatuses[af.affix.toLowerCase().trim()] = st;
            }
          } else if (row.item_type === "word") {
            wordRows.push({ item_id: idNum, status: st });
          }
        }

        // Kullanıcının işaretlediği kelimelerin headword + CEFR bilgisini tek hafif sorguda getir
        if (wordRows.length > 0) {
          const uniqueIds = Array.from(new Set(wordRows.map((w) => w.item_id)));
          const fetchedWords: RawWordItem[] = [];
          for (let i = 0; i < uniqueIds.length; i += 400) {
            const chunkIds = uniqueIds.slice(i, i + 400);
            const { data: wData } = await supabase
              .from("words_master")
              .select(
                "id, headword, pos, cefr_level, frequency_rank, ipa, meanings_tr, definition_en, definition_tr, emoji, source_list"
              )
              .in("id", chunkIds);
            if (wData) {
              fetchedWords.push(...(wData as DbWordRow[]).map(mapDbWordToItem));
            }
          }

          const wordItemById = new Map<number, RawWordItem>(
            fetchedWords.map((item) => [item.id, item])
          );
          registerWordMeta(fetchedWords);

          for (const wr of wordRows) {
            const item = wordItemById.get(wr.item_id);
            if (item) {
              const key = item.word.toLowerCase().trim();
              nextWordStatuses[key] = wr.status;
              nextById[item.id] = {
                itemType: "word",
                itemId: item.id,
                key,
                status: wr.status,
                level: item.level,
                wordItem: item,
              };
            }
          }
        }
      }
      setWordStatuses(nextWordStatuses);
      setUserWordProgressById(nextById);

      // 3. Gramer İlerlemesi (user_grammar_progress)
      const nextGrammarRules: Record<string, GrammarUserRule> = {};
      if (!grammarProgRes.error && grammarProgRes.data) {
        for (const row of grammarProgRes.data) {
          nextGrammarRules[row.grammar_code] = {
            known: Boolean(row.is_known),
            excluded: Boolean(row.exclude_from_stories),
          };
        }
      }
      setGrammarRules(nextGrammarRules);

      // 4. Kitaplar + Kişisel Yüklemeler (books + user_uploads)
      const liveBooks =
        !booksRes.error && booksRes.data && booksRes.data.length > 0
          ? (booksRes.data as DbBookRow[]).map((b) =>
              mapDbBookToShowcase(b, user.id)
            )
          : INITIAL_BOOKS;

      const liveUploads =
        !uploadsRes.error && uploadsRes.data
          ? (uploadsRes.data as DbUserUploadRow[]).map((u) =>
              mapDbUploadToShowcase(u, resolvedLevel)
            )
          : [];

      const combinedBooks = [...liveUploads, ...liveBooks];
      setBooks(combinedBooks);
      setActiveBookId((curr) =>
        combinedBooks.some((b) => b.id === curr)
          ? curr
          : (liveBooks[0] || combinedBooks[0]).id
      );

      // 5. Okuma / Dinleme Oturumları (reading_sessions)
      const dateMap = new Map<
        string,
        { minutes: number; pages: number; pomodoros: number }
      >();
      const todayIso = getTodayIsoDate();
      let todaySecs = 0;
      let todayPomos = 0;

      if (!sessionsRes.error && sessionsRes.data) {
        for (const row of sessionsRes.data) {
          const d = String(row.session_date);
          const secs = Math.max(
            Number(row.reading_seconds || 0),
            Number(row.listening_seconds || 0)
          );
          const mins = Math.round(secs / 60);
          const pomos = Number(row.pomodoro_count || 0);
          const prev = dateMap.get(d) || { minutes: 0, pages: 0, pomodoros: 0 };
          dateMap.set(d, {
            minutes: prev.minutes + mins,
            pages: Math.max(prev.pages, Number(row.last_page || 1)),
            pomodoros: prev.pomodoros + pomos,
          });
          if (d === todayIso) {
            todaySecs += secs;
            todayPomos += pomos;
          }
        }
      }

      setSessionsByDate(dateMap);
      setTodaySessionSeconds(todaySecs);
      setPomodoroCompletedCycles(todayPomos);
    },
    [affixesMaster, phrasalVerbsMaster, registerWordMeta, supabase]
  );

  // İlk Açılış: Ana havuzları yükle + Oturumu doğrula + Auth değişikliklerini dinle
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const master = await loadPublicMasterData();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      const savedScreenRaw =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem("lingozera_active_screen")
          : null;
      const savedScreen = savedScreenRaw ? (Number(savedScreenRaw) as ScreenId) : null;

      if (user) {
        setAuthUser(user);
        authUserRef.current = user;
        await loadUserLiveData(user, {
          loadedAffixes: master.loadedAffixes,
          loadedPhrasals: master.loadedPhrasals,
        });
        if (!active) return;
        if (savedScreen && savedScreen >= 2 && savedScreen <= 13) {
          setActiveScreenState(savedScreen);
        } else {
          setActiveScreenState(2);
        }
      } else {
        setAuthUser(null);
        authUserRef.current = null;
        if (savedScreen && savedScreen >= 1 && savedScreen <= 13) {
          setActiveScreenState(savedScreen);
        } else {
          setActiveScreenState(1);
        }
      }
      setAuthLoading(false);
    };

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setAuthUser(nextUser);
      authUserRef.current = nextUser;

      if (event === "SIGNED_IN" && nextUser) {
        void loadUserLiveData(nextUser);
      } else if (event === "SIGNED_OUT") {
        setUserNameState("Misafir");
        setCredits(0);
        setDemoCredits(0);
        setStudio((prev) => ({ ...prev, simulateFreeWall: false }));
        setBaseListeningSeconds(0);
        setTodaySessionSeconds(0);
        setPomodoroCompletedCycles(0);
        setSessionsByDate(new Map());
        setUserWordProgressById({});
        setWordStatuses({
          breeze: "learning",
          unbelievable: "learning",
          extraordinary: "learning",
          serene: "learning",
        });
        setGrammarRules(buildGuestDefaultGrammarRules(grammarTopics));
        void loadPublicMasterData();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =========================================================================
  // AUTH EYLEMLERİ (GERÇEK SUPABASE AUTH + TÜRKÇE GERİ BİLDİRİM)
  // =========================================================================
  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        return {
          ok: false,
          errorTr: "Lütfen e-posta adresini ve şifreni eksiksiz gir.",
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        return { ok: false, errorTr: translateAuthErrorTr(error.message) };
      }

      if (data.user) {
        setAuthUser(data.user);
        authUserRef.current = data.user;
        await loadUserLiveData(data.user);
        setActiveScreenState(2);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem("lingozera_active_screen", "2");
        }
        showToast("Hoş geldin! Hesabın ve tüm kayıtlı ilerlemen yüklendi.", "success");
      }

      return { ok: true };
    },
    [loadUserLiveData, showToast, supabase]
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
      level: CefrSubLevel
    ): Promise<AuthActionResult> => {
      const trimmedEmail = email.trim();
      const trimmedName = displayName.trim() || trimmedEmail.split("@")[0] || "Öğrenci";

      if (!trimmedEmail || !trimmedEmail.includes("@")) {
        return { ok: false, errorTr: "Lütfen geçerli bir e-posta adresi gir." };
      }
      if (password.length < 6) {
        return {
          ok: false,
          errorTr: "Şifren en az 6 karakter uzunluğunda olmalıdır.",
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            display_name: trimmedName,
          },
        },
      });

      if (error) {
        return { ok: false, errorTr: translateAuthErrorTr(error.message) };
      }

      // Supabase'de zaten kayıtlı e-posta (email enumeration koruması): identities boş dönebilir
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        return {
          ok: false,
          errorTr:
            "Bu e-posta adresiyle zaten bir hesap kayıtlı. Giriş Yap sekmesini kullanabilirsin.",
        };
      }

      // E-posta doğrulaması kapalıysa anında oturum açılır
      if (data.session && data.user) {
        setAuthUser(data.user);
        authUserRef.current = data.user;
        await supabase
          .from("profiles")
          .update({
            display_name: trimmedName,
            current_cefr_level: level,
          })
          .eq("id", data.user.id);
        await loadUserLiveData(data.user);
        setActiveScreenState(2);
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem("lingozera_active_screen", "2");
        }
        showToast(
          `Aramıza hoş geldin, ${trimmedName}! Hesabın oluşturuldu.`,
          "success"
        );
        return { ok: true, needsEmailConfirmation: false };
      }

      // E-posta doğrulaması açıksa kullanıcıya anlaşılır Türkçe bilgi ver
      return {
        ok: true,
        needsEmailConfirmation: true,
        messageTr:
          "E-postana doğrulama bağlantısı gönderildi, onaylayınca giriş yapabilirsin.",
      };
    },
    [loadUserLiveData, showToast, supabase]
  );

  const signOut = useCallback(async () => {
    await flushStudyProgress({ force: true });
    await supabase.auth.signOut();
    setAuthUser(null);
    authUserRef.current = null;
    setActiveScreenState(1);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("lingozera_active_screen", "1");
    }
    showToast("Hesabından güvenli şekilde çıkış yapıldı.", "info");
  }, [flushStudyProgress, showToast, supabase]);

  const enterGuestMode = useCallback(() => {
    setStudio((prev) => ({ ...prev, level: userLevel }));
    setActiveScreenState(2);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("lingozera_active_screen", "2");
    }
    showToast(
      "Misafir modundasın: Ücretsiz vitrini inceleyebilirsin. İlerlemeni kalıcı kaydetmek için giriş yap.",
      "info",
      { label: "Giriş Yap", screen: 1 }
    );
  }, [showToast, userLevel]);

  // =========================================================================
  // TEMA, FONT & PROFİL AYARLARI (OPTIMISTIC UI + SUPABASE PROFILES)
  // =========================================================================
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", accentTheme);
  }, [accentTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-reader", `"${readerFont}", Georgia, serif`);
  }, [readerFont]);

  const setDarkMode = useCallback(
    (v: boolean) => {
      setDarkModeState(v);
      persistProfilePatch({
        preferred_theme: `${v ? "dark" : "light"}:${accentTheme}`,
      });
    },
    [accentTheme, persistProfilePatch]
  );

  const setAccentTheme = useCallback(
    (t: AccentThemeChoice) => {
      setAccentThemeState(t);
      persistProfilePatch({
        preferred_theme: `${darkMode ? "dark" : "light"}:${t}`,
      });
    },
    [darkMode, persistProfilePatch]
  );

  const setReaderFont = useCallback(
    (f: ReaderFontChoice) => {
      setReaderFontState(f);
      persistProfilePatch({ preferred_reader_font: f });
    },
    [persistProfilePatch]
  );

  const setUserName = useCallback(
    (name: string) => {
      setUserNameState(name);
      persistProfilePatch({ display_name: name }, 500);
    },
    [persistProfilePatch]
  );

  const setUserLevel = useCallback(
    (lvl: CefrSubLevel) => {
      setUserLevelState(lvl);
      setStudio((prev) => ({ ...prev, level: lvl }));
      persistProfilePatch({ current_cefr_level: lvl });
    },
    [persistProfilePatch]
  );

  const setDailyGoalMinutes = useCallback(
    (mins: number) => {
      const clamped = clampInt(mins, 5, 300);
      setDailyGoalMinutesState(clamped);
      persistProfilePatch({ daily_goal_minutes: clamped }, 300);
    },
    [persistProfilePatch]
  );

  const setReminderTime = useCallback(
    (timeStr: string) => {
      setReminderTimeState(timeStr);
      persistProfilePatch({ reminder_time: timeStr || null }, 300);
    },
    [persistProfilePatch]
  );

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) || books[0] || INITIAL_BOOKS[0],
    [books, activeBookId]
  );

  // Aktif Kitabın Kalan Süresi ve Önerilen Dinlenme Molası ("Kitapla Eşitle" Motoru)
  const bookRemainingMinutes = useMemo(() => {
    const totalPages = Math.max(1, activeBook.pages.length);
    const unreadPages = Math.max(1, totalPages - currentPageIndex);
    return clampInt((activeBook.estimatedMinutes * unreadPages) / totalPages, 5, 90);
  }, [activeBook.estimatedMinutes, activeBook.pages.length, currentPageIndex]);

  const bookSuggestedBreakMinutes = useMemo(
    () => clampInt(bookRemainingMinutes * 0.28, 3, 15),
    [bookRemainingMinutes]
  );

  useEffect(() => {
    if (!pomodoroSyncWithBook) return;
    setPomodoroWorkMinutes(bookRemainingMinutes);
    setPomodoroShortBreakMinutes(bookSuggestedBreakMinutes);
    if (!pomodoroRunning) {
      if (pomodoroPhase === "work") {
        setPomodoroSeconds(bookRemainingMinutes * 60);
      } else if (pomodoroPhase === "short_break") {
        setPomodoroSeconds(bookSuggestedBreakMinutes * 60);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pomodoroSyncWithBook, bookRemainingMinutes, bookSuggestedBreakMinutes]);

  const getPhaseDurationSeconds = (
    phase: PomodoroPhase,
    work = pomodoroWorkMinutes,
    shortBrk = pomodoroShortBreakMinutes,
    longBrk = pomodoroLongBreakMinutes
  ) => {
    if (phase === "work") return work * 60;
    if (phase === "short_break") return shortBrk * 60;
    return longBrk * 60;
  };

  const pomodoroTotalPhaseSeconds = useMemo(
    () =>
      getPhaseDurationSeconds(
        pomodoroPhase,
        pomodoroWorkMinutes,
        pomodoroShortBreakMinutes,
        pomodoroLongBreakMinutes
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pomodoroPhase, pomodoroWorkMinutes, pomodoroShortBreakMinutes, pomodoroLongBreakMinutes]
  );

  // Akıllı Pomodoro Sayacı ve Otomatik Tur / Mola Geçişi + Supabase Kaydı
  useEffect(() => {
    if (!pomodoroRunning) return;
    const timer = window.setInterval(() => {
      setPomodoroSeconds((prev) => {
        if (prev > 1) {
          if (pomodoroPhase === "work") {
            unsavedListeningSecondsRef.current += 1;
            setUnsavedListeningSeconds((s) => s + 1);
            if (unsavedListeningSecondsRef.current >= 30) {
              void flushStudyProgress();
            }
          }
          return prev - 1;
        }
        // Süre tamamlandı: bir sonraki aşamaya geç
        if (pomodoroPhase === "work") {
          const nextCompleted = pomodoroCompletedCycles + 1;
          setPomodoroCompletedCycles(nextCompleted);
          void flushStudyProgress({ extraPomodoro: 1, force: true });
          const isLongBreakDue = nextCompleted % pomodoroCyclesBeforeLongBreak === 0;
          const nextPhase: PomodoroPhase = isLongBreakDue ? "long_break" : "short_break";
          setPomodoroPhaseState(nextPhase);
          return isLongBreakDue
            ? pomodoroLongBreakMinutes * 60
            : pomodoroShortBreakMinutes * 60;
        } else {
          setPomodoroPhaseState("work");
          return pomodoroWorkMinutes * 60;
        }
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    pomodoroRunning,
    pomodoroPhase,
    pomodoroCompletedCycles,
    pomodoroCyclesBeforeLongBreak,
    pomodoroWorkMinutes,
    pomodoroShortBreakMinutes,
    pomodoroLongBreakMinutes,
    flushStudyProgress,
  ]);

  const togglePomodoro = () => {
    setPomodoroRunning((running) => {
      if (running) {
        void flushStudyProgress({ force: true });
      }
      return !running;
    });
  };

  const setPomodoroPhase = (phase: PomodoroPhase) => {
    if (pomodoroRunning) {
      void flushStudyProgress({ force: true });
    }
    setPomodoroRunning(false);
    setPomodoroPhaseState(phase);
    setPomodoroSeconds(getPhaseDurationSeconds(phase));
  };

  const updatePomodoroSettings = (patch: PomodoroSettingsPatch) => {
    const nextWork =
      patch.workMinutes !== undefined
        ? clampInt(patch.workMinutes, 5, 90)
        : pomodoroWorkMinutes;
    const nextShort =
      patch.shortBreakMinutes !== undefined
        ? clampInt(patch.shortBreakMinutes, 3, 20)
        : pomodoroShortBreakMinutes;
    const nextLong =
      patch.longBreakMinutes !== undefined
        ? clampInt(patch.longBreakMinutes, 10, 45)
        : pomodoroLongBreakMinutes;
    const nextCycles =
      patch.cyclesBeforeLongBreak !== undefined
        ? clampInt(patch.cyclesBeforeLongBreak, 2, 6)
        : pomodoroCyclesBeforeLongBreak;

    if (patch.workMinutes !== undefined || patch.shortBreakMinutes !== undefined) {
      setPomodoroSyncWithBook(false);
    }

    setPomodoroWorkMinutes(nextWork);
    setPomodoroShortBreakMinutes(nextShort);
    setPomodoroLongBreakMinutes(nextLong);
    setPomodoroCyclesBeforeLongBreak(nextCycles);
    setPomodoroRunning(false);
    setPomodoroSeconds(getPhaseDurationSeconds(pomodoroPhase, nextWork, nextShort, nextLong));
  };

  const applyPomodoroPreset = (
    workMinutes: number,
    shortBreakMinutes: number,
    longBreakMinutes = 15
  ) => {
    const w = clampInt(workMinutes, 5, 90);
    const s = clampInt(shortBreakMinutes, 3, 20);
    const l = clampInt(longBreakMinutes, 10, 45);
    setPomodoroSyncWithBook(false);
    setPomodoroRunning(false);
    setPomodoroWorkMinutes(w);
    setPomodoroShortBreakMinutes(s);
    setPomodoroLongBreakMinutes(l);
    setPomodoroPhaseState("work");
    setPomodoroSeconds(w * 60);
  };

  const togglePomodoroSyncWithBook = () => {
    setPomodoroRunning(false);
    setPomodoroSyncWithBook((prev) => {
      const next = !prev;
      if (next) {
        setPomodoroWorkMinutes(bookRemainingMinutes);
        setPomodoroShortBreakMinutes(bookSuggestedBreakMinutes);
        setPomodoroPhaseState("work");
        setPomodoroSeconds(bookRemainingMinutes * 60);
      } else {
        setPomodoroWorkMinutes(25);
        setPomodoroShortBreakMinutes(5);
        setPomodoroPhaseState("work");
        setPomodoroSeconds(25 * 60);
      }
      return next;
    });
  };

  const resetPomodoro = () => {
    if (pomodoroRunning) {
      void flushStudyProgress({ force: true });
    }
    setPomodoroRunning(false);
    setPomodoroSeconds(getPhaseDurationSeconds(pomodoroPhase));
  };

  // Motor 2: Gerçek <audio> + 0 TL Nöral TTS + Milisaniyelik Öbek Vurgusu & Canlı Ses Enerjisi
  const handleListeningSecondsAccumulate = useCallback(
    (deltaSec: number) => {
      if (deltaSec <= 0) return;
      unsavedListeningSecondsRef.current += deltaSec;
      setUnsavedListeningSeconds((s) => s + deltaSec);
      if (unsavedListeningSecondsRef.current >= 25) {
        void flushStudyProgress();
      }
    },
    [flushStudyProgress]
  );

  const handleAudioFlush = useCallback(() => {
    void flushStudyProgress({ force: true });
  }, [flushStudyProgress]);

  const handleAudioFallbackNotice = useCallback(
    (msg: string) => {
      showToast(msg, "info");
    },
    [showToast]
  );

  const {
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
    pausePreservingPosition,
  } = useNeuralAudioPlayer({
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
    isMuted,
    autoPageTurn,
    loopSentence,
    autoPauseSentence,
    onListeningSecondsAccumulate: handleListeningSecondsAccumulate,
    onFlushProgress: handleAudioFlush,
    onFallbackNotice: handleAudioFallbackNotice,
  });

  // Gerçek İnsan Telaffuzu (Free Dictionary MP3) + 0 TL Nöral TTS Hibrit Telaffuz
  const speakEnglishText = useCallback(
    (text: string, rate = 0.96, directAudioUrl?: string | null) => {
      void playDictionaryAudio({
        text,
        directAudioUrl,
        voiceId: narratorVoice,
        rate,
      });
    },
    [narratorVoice]
  );

  const setActiveScreen = (s: ScreenId) => {
    if (s !== 7 && s !== 8) {
      if (isPlayingAudio) {
        void flushStudyProgress({ force: true });
      }
      setIsPlayingAudio(false);
    }
    if (s === 9 && !activeDictionaryCard) {
      setActiveDictionaryCard(
        lookupWordDetails(
          "breeze",
          "The cool breeze blowing through the window felt refreshing.",
          "Pencereden esen serin meltem ferahlatıcı hissettirdi."
        )
      );
    }
    setActiveScreenState(s);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("lingozera_active_screen", String(s));
    }
  };

  // =========================================================================
  // KELİME / PHRASAL / EK-KÖK DURUM GÜNCELLEME (OPTIMISTIC + SUPABASE UPSERT)
  // =========================================================================
  const setWordStatus = useCallback(
    (
      word: string,
      status: WordLearningStatus,
      explicitMeta?: {
        itemType?: "word" | "phrasal_verb" | "affix";
        itemId?: number;
        wordItem?: RawWordItem;
      }
    ) => {
      const key = word.toLowerCase().trim();
      if (!key) return;

      // 1. Anında ekranda güncelle (Optimistic UI)
      setWordStatuses((prev) => ({ ...prev, [key]: status }));

      const cachedWord = explicitMeta?.wordItem || wordMetaByKeyRef.current.get(key);
      if (cachedWord) {
        wordMetaByKeyRef.current.set(key, cachedWord);
        setUserWordProgressById((prev) => ({
          ...prev,
          [cachedWord.id]: {
            itemType: "word",
            itemId: cachedWord.id,
            key,
            status,
            level: cachedWord.level,
            wordItem: cachedWord,
          },
        }));
      }

      const user = authUserRef.current;
      if (!user) {
        promptGuestToLogin();
        return;
      }

      // 2. Arka planda Supabase user_word_progress tablosuna kalıcı yaz
      void (async () => {
        try {
          let itemType: "word" | "phrasal_verb" | "affix" | undefined =
            explicitMeta?.itemType;
          let itemId: number | undefined = explicitMeta?.itemId;

          if (!itemType || !itemId) {
            const phrasal = phrasalByKeyRef.current.get(key);
            if (phrasal) {
              itemType = "phrasal_verb";
              itemId = phrasal.id;
            }
          }
          if (!itemType || !itemId) {
            const affix = affixByKeyRef.current.get(key);
            if (affix) {
              itemType = "affix";
              itemId = affix.id;
            }
          }
          if (!itemType || !itemId) {
            const wordMatch = wordMetaByKeyRef.current.get(key);
            if (wordMatch) {
              itemType = "word";
              itemId = wordMatch.id;
            }
          }
          if (!itemType || !itemId) {
            // Okuyucu / Sözlük kartından gelen kelime önbellekte yoksa tek küçük DB araması yap
            const { data: wRow } = await supabase
              .from("words_master")
              .select(
                "id, headword, pos, cefr_level, frequency_rank, ipa, meanings_tr, definition_en, definition_tr, emoji, source_list"
              )
              .ilike("headword", key)
              .maybeSingle();

            if (wRow) {
              const mapped = mapDbWordToItem(wRow as DbWordRow);
              wordMetaByKeyRef.current.set(key, mapped);
              itemType = "word";
              itemId = mapped.id;
              setUserWordProgressById((prev) => ({
                ...prev,
                [mapped.id]: {
                  itemType: "word",
                  itemId: mapped.id,
                  key,
                  status,
                  level: mapped.level,
                  wordItem: mapped,
                },
              }));
            }
          }

          if (!itemType || !itemId) {
            return;
          }

          const { error } = await supabase.from("user_word_progress").upsert(
            {
              user_id: user.id,
              item_type: itemType,
              item_id: itemId,
              status,
              saved_for_story: status === "learning",
            },
            { onConflict: "user_id,item_type,item_id" }
          );

          if (error) {
            console.warn("user_word_progress yazma hatası:", error.message);
          }
        } catch (err) {
          console.warn("Kelime ilerlemesi kaydedilemedi:", err);
        }
      })();
    },
    [promptGuestToLogin, supabase]
  );

  // Canlı Kelime Sayıları & Bant Dağılımı
  const { knownWordsCount, learningWordsCount, knownWordCountByBand, savedWordItems } =
    useMemo(() => {
      let known = 0;
      let learning = 0;
      Object.values(wordStatuses).forEach((st) => {
        if (st === "known") known += 1;
        if (st === "learning") learning += 1;
      });

      const byBand: Record<string, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
      const savedList: RawWordItem[] = [];

      Object.values(userWordProgressById).forEach((rec) => {
        if (rec.itemType === "word") {
          if (rec.status === "known" && rec.level) {
            const band = rec.level.slice(0, 2);
            if (byBand[band] !== undefined) byBand[band] += 1;
          }
          if (rec.status === "learning" && rec.wordItem) {
            savedList.push(rec.wordItem);
          }
        }
      });

      return {
        knownWordsCount: known,
        learningWordsCount: learning,
        knownWordCountByBand: byBand,
        savedWordItems: savedList,
      };
    }, [wordStatuses, userWordProgressById]);

  const totalMasterWordsCount = useMemo(
    () => Object.values(wordBandTotals).reduce((acc, n) => acc + n, 0) || 4901,
    [wordBandTotals]
  );

  // =========================================================================
  // GRAMER İLERLEMESİ (OPTIMISTIC UI + SUPABASE user_grammar_progress UPSERT)
  // =========================================================================
  const persistGrammarRule = useCallback(
    (code: string, nextRule: GrammarUserRule) => {
      const user = authUserRef.current;
      if (!user) {
        promptGuestToLogin();
        return;
      }
      void (async () => {
        const { error } = await supabase.from("user_grammar_progress").upsert(
          {
            user_id: user.id,
            grammar_code: code,
            is_known: nextRule.known,
            exclude_from_stories: nextRule.excluded,
          },
          { onConflict: "user_id,grammar_code" }
        );
        if (error) {
          console.warn("user_grammar_progress yazma hatası:", error.message);
        }
      })();
    },
    [promptGuestToLogin, supabase]
  );

  const toggleGrammarKnown = useCallback(
    (code: string) => {
      setGrammarRules((prev) => {
        const cur = prev[code] || { known: false, excluded: false };
        const nextKnown = !cur.known;
        const nextRule: GrammarUserRule = {
          known: nextKnown,
          excluded: nextKnown ? false : cur.excluded,
        };
        persistGrammarRule(code, nextRule);
        return { ...prev, [code]: nextRule };
      });
    },
    [persistGrammarRule]
  );

  const toggleGrammarExcluded = useCallback(
    (code: string) => {
      setGrammarRules((prev) => {
        const cur = prev[code] || { known: false, excluded: false };
        const nextEx = !cur.excluded;
        const nextRule: GrammarUserRule = {
          known: nextEx ? false : cur.known,
          excluded: nextEx,
        };
        persistGrammarRule(code, nextRule);
        return { ...prev, [code]: nextRule };
      });
    },
    [persistGrammarRule]
  );

  // =========================================================================
  // ADMİN İŞLEMLERİ (YALNIZCA app_metadata.role === 'admin' İÇİN AKTİF)
  // =========================================================================
  const updateGrammarVideoUrl = useCallback(
    async (
      code: string,
      url: string
    ): Promise<{ ok: boolean; errorTr?: string }> => {
      if (!isAdmin) {
        return {
          ok: false,
          errorTr:
            "Bu işlem kilitlidir. Yalnızca yönetici (admin) yetkili hesaplar veritabanını güncelleyebilir.",
        };
      }
      const embedUrl = url.includes("watch?v=")
        ? url.replace("watch?v=", "embed/")
        : url;

      const { error } = await supabase
        .from("grammar_topics")
        .update({ youtube_url: embedUrl })
        .eq("code", code);

      if (error) {
        return {
          ok: false,
          errorTr: `Veritabanı güncellenemedi: ${error.message}`,
        };
      }

      setGrammarTopics((prev) =>
        prev.map((t) => (t.code === code ? { ...t, youtubeUrl: embedUrl } : t))
      );
      return { ok: true };
    },
    [isAdmin, supabase]
  );

  const grammarVideosEnabled = useMemo(
    () => grammarTopics.some((t) => t.youtubeVisible !== false),
    [grammarTopics]
  );

  const setGlobalGrammarVideosVisibility = useCallback(
    async (visible: boolean): Promise<{ ok: boolean; errorTr?: string }> => {
      if (!isAdmin) {
        return {
          ok: false,
          errorTr:
            "Bu işlem kilitlidir. Yalnızca yönetici (admin) yetkili hesaplar genel site ayarlarını değiştirebilir.",
        };
      }

      const { error } = await supabase
        .from("grammar_topics")
        .update({ is_youtube_visible: visible })
        .gt("id", 0);

      if (error) {
        return {
          ok: false,
          errorTr: `Genel video ayarı güncellenemedi: ${error.message}`,
        };
      }

      setGrammarTopics((prev) =>
        prev.map((t) => ({ ...t, youtubeVisible: visible }))
      );
      if (!visible) {
        setShowGrammarVideos(false);
      }
      return { ok: true };
    },
    [isAdmin, supabase]
  );

  const addAdminShowcaseBook = useCallback(
    async (
      title: string,
      level: CefrSubLevel,
      summarySentence: string
    ): Promise<{ ok: boolean; errorTr?: string }> => {
      if (!isAdmin) {
        return {
          ok: false,
          errorTr:
            "Bu işlem kilitlidir. Yalnızca yönetici (admin) yetkili hesaplar vitrin kitabı ekleyebilir.",
        };
      }

      const words = summarySentence.trim().split(/\s+/).filter(Boolean);
      const chunks: { text: string; start_ms: number; end_ms: number }[] = [];
      let cursorMs = 0;
      for (let k = 0; k < words.length; k += 4) {
        const text = words.slice(k, k + 4).join(" ");
        const dur = Math.max(900, text.split(/\s+/).length * 420);
        chunks.push({ text, start_ms: cursorMs, end_ms: cursorMs + dur });
        cursorMs += dur + 80;
      }

      const slug = `${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

      const { data: insertedBook, error: bookErr } = await supabase
        .from("books")
        .insert({
          slug,
          owner_id: null,
          visibility: "showcase_free",
          title,
          subtitle_tr: `Yeni Ücretsiz Vitrin Kitabı (${level})`,
          cefr_level: level,
          visual_mode: "low_visual",
          art_style: "Sıcak İllüstrasyon",
          total_pages: 1,
          estimated_audio_seconds: 360,
          credits_spent: 0,
        })
        .select(
          "id, slug, owner_id, visibility, title, subtitle_tr, cefr_level, topic_prompt, visual_mode, art_style, total_pages, estimated_audio_seconds, credits_spent, included_word_ids, excluded_grammar_codes, cover_image_url, created_at"
        )
        .single();

      if (bookErr || !insertedBook) {
        return {
          ok: false,
          errorTr: `Vitrin kitabı eklenemedi: ${bookErr?.message || "Bilinmeyen hata"}`,
        };
      }

      const sentencesPayload = [
        {
          id: `adm-s-1`,
          en: summarySentence,
          tr: "Yönetici panelinden eklenen vitrin hikâyesi cümlesi.",
          start_ms: 0,
          end_ms: cursorMs,
          chunks,
        },
      ];

      const { data: insertedPage } = await supabase
        .from("book_pages")
        .insert({
          book_id: insertedBook.id,
          page_number: 1,
          chapter_heading: `PAGE 1 • ${title.toUpperCase()}`,
          illustration_caption: "Yönetici panelinden eklenen ücretsiz vitrin hikâyesi",
          sentences_json: sentencesPayload,
        })
        .select("*")
        .single();

      const fullBook = mapDbBookToShowcase(
        {
          ...(insertedBook as DbBookRow),
          book_pages: insertedPage ? [insertedPage] : [],
        },
        authUserRef.current?.id
      );

      setBooks((prev) => [fullBook, ...prev]);
      return { ok: true };
    },
    [isAdmin, supabase]
  );

  // =========================================================================
  // KİTAP STÜDYOSU (ZERO-BURN: HARİCİ AI API YOK, GERÇEK KREDİ DUVARI AKTİF)
  // =========================================================================
  const updateStudio = (patch: Partial<StudioConfig>) => {
    setStudio((prev) => ({ ...prev, ...patch }));
  };

  const calculatedStudioCost = useMemo(() => {
    if (studio.visualMode === "text_only") return 1;
    if (studio.visualFrequency === "low") return 2;
    return 4;
  }, [studio.visualMode, studio.visualFrequency]);

  const estimatedAudioMinutes = useMemo(() => {
    if (studio.sliderMode === "minutes") {
      return studio.targetMinutes;
    }
    return Math.max(4, Math.round(studio.targetPages * 1.75));
  }, [studio.sliderMode, studio.targetPages, studio.targetMinutes]);

  const generateBookFromStudio = useCallback(async (): Promise<GenerateBookActionResult> => {
    // Free Duvarı önizleme anahtarı yalnızca Admin testinde geçerlidir
    if (isAdmin && studio.simulateFreeWall) {
      return {
        ok: false,
        code: "INSUFFICIENT_CREDITS",
        errorTr:
          "Free kullanıcı kredi duvarı önizlemesi açık. Üretim yapmak için önizlemeyi kapatın.",
      };
    }

    if (!authUserRef.current) {
      showToast(
        "Kişiye özel kitap üretebilmek için önce giriş yapmalısın.",
        "warning",
        { label: "Giriş Yap", screen: 1 }
      );
      return {
        ok: false,
        code: "UNAUTHORIZED",
        errorTr:
          "Kişiye özel kitap üretebilmek için önce Lingozera hesabınızla giriş yapmalısınız.",
      };
    }

    const excludedCodes = Object.entries(grammarRules)
      .filter(([, rule]) => rule.excluded)
      .map(([code]) => code);

    // Seçili Phrasal Verb gruplarından örnek fiilleri de hedef listeye ekle
    const groupVerbs = phrasalVerbsMaster
      .filter((pv) => studio.selectedPhrasalGroups.includes(pv.group))
      .slice(0, 6)
      .map((pv) => pv.verb);

    const combinedTargetWords = Array.from(
      new Set([...studio.selectedWords, ...groupVerbs])
    ).slice(0, 18);

    try {
      const res = await fetch("/api/books/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cefrLevel: studio.level,
          targetPages: studio.targetPages,
          targetWords: combinedTargetWords,
          excludedGrammarCodes: excludedCodes,
          topicText: studio.topicText,
          interests: studio.selectedInterests,
          visualMode: studio.visualMode,
          visualFrequency: studio.visualFrequency,
          visualQuality: studio.visualQuality,
          artStyle: studio.artStyle,
          narratorVoiceId: narratorVoice,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
        refunded?: boolean;
        creditBalance?: number | null;
        creditsSpent?: number;
        book?: ShowcaseBook;
        adminImageNoteTr?: string | null;
        adminImageStatusTr?: string | null;
      };

      if (typeof data.creditBalance === "number") {
        setCredits(data.creditBalance);
      }

      if (!res.ok || !data.ok || !data.book) {
        const errorMsg =
          data.error || "Kitap üretilirken beklenmeyen bir sorun oluştu.";
        showToast(errorMsg, "warning");
        return {
          ok: false,
          code: data.code || `HTTP_${res.status}`,
          errorTr: errorMsg,
          refunded: Boolean(data.refunded),
          creditBalance:
            typeof data.creditBalance === "number" ? data.creditBalance : undefined,
        };
      }

      const adminStatusText = isAdmin
        ? data.adminImageStatusTr || data.adminImageNoteTr || null
        : null;
      const createdBook: ShowcaseBook = {
        ...data.book,
        adminImageStatusTr: adminStatusText,
      };
      setBooks((prev) => [
        createdBook,
        ...prev.filter((b) => b.id !== createdBook.id),
      ]);
      setActiveBookId(createdBook.id);
      setCurrentPageIndex(0);
      setCurrentSentenceIndex(0);
      setCurrentChunkIndex(0);
      setIsPlayingAudio(false);

      if (isAdmin && adminStatusText) {
        showToast(
          `"${createdBook.title}" hazır • ${adminStatusText}`,
          "info"
        );
      } else {
        showToast(
          `"${createdBook.title}" başarıyla üretildi ve kütüphanene kaydedildi!`,
          "success"
        );
      }

      return {
        ok: true,
        creditBalance:
          typeof data.creditBalance === "number" ? data.creditBalance : undefined,
        bookId: createdBook.id,
        adminImageNoteTr: adminStatusText,
      };
    } catch {
      const fallbackErr =
        "Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyebilirsiniz.";
      showToast(fallbackErr, "warning");
      return {
        ok: false,
        code: "NETWORK_ERROR",
        errorTr: fallbackErr,
      };
    }
  }, [
    grammarRules,
    isAdmin,
    narratorVoice,
    phrasalVerbsMaster,
    showToast,
    studio.artStyle,
    studio.level,
    studio.selectedInterests,
    studio.selectedPhrasalGroups,
    studio.selectedWords,
    studio.simulateFreeWall,
    studio.targetPages,
    studio.topicText,
    studio.visualFrequency,
    studio.visualMode,
    studio.visualQuality,
  ]);

  const startStoryFromSelectedWords = useCallback(
    (words: string[]) => {
      const cleaned = Array.from(
        new Set(words.map((w) => w.trim()).filter(Boolean))
      ).slice(0, 18);
      if (cleaned.length > 0) {
        setStudio((prev) => ({
          ...prev,
          selectedWords: cleaned,
        }));
        showToast(
          `${cleaned.length} seçili kelime Kitap Stüdyosu'na aktarıldı.`,
          "success"
        );
      }
      setActiveScreenState(4);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("lingozera_active_screen", "4");
      }
    },
    [showToast]
  );

  // =========================================================================
  // KİŞİSEL METİN / MAKALE YÜKLEME (EKRAN 12 -> SUPABASE user_uploads)
  // =========================================================================
  const addCustomUploadedBook = useCallback(
    async (title: string, rawText: string, sourceLabel: string) => {
      const cleanTitle = title.trim() || "Kişisel Yüklenen Metin";
      const rawSentences = rawText
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 24);

      const sentences = (
        rawSentences.length > 0
          ? rawSentences
          : ["The cool breeze blowing through the window felt refreshing."]
      ).map((line, i) => {
        const words = line.split(/\s+/);
        const chunks: string[] = [];
        for (let k = 0; k < words.length; k += 4) {
          chunks.push(words.slice(k, k + 4).join(" "));
        }
        return {
          id: `up-${Date.now()}-${i}`,
          en: line,
          tr: "Kişisel yüklenen metin (Tarayıcı yerleşik sesiyle 0 TL maliyetle okunur ve her kelimeye tıklanabilir).",
          chunks,
        };
      });

      const parsedPages = [
        {
          pageNumber: 1,
          chapterHeading: `ÖZEL YÜKLEME • ${sourceLabel.toUpperCase()}`,
          illustrationTheme: "custom_scroll" as const,
          illustrationCaption:
            "Yalnızca sizin kütüphanenizde görünür; toplulukla paylaşılmaz.",
          sentences,
        },
      ];

      let finalId = `upload-${Date.now()}`;
      const user = authUserRef.current;

      if (user) {
        const { data, error } = await supabase
          .from("user_uploads")
          .insert({
            user_id: user.id,
            title: cleanTitle,
            source_type: mapUploadSourceTypeToDb(sourceLabel),
            parsed_pages_json: parsedPages,
          })
          .select("id")
          .single();

        if (!error && data?.id) {
          finalId = `upload-${data.id}`;
          showToast(
            `"${cleanTitle}" kişisel kütüphanene kalıcı olarak kaydedildi.`,
            "success"
          );
        } else {
          showToast(
            "Metin okuyucuda açıldı ancak bulut kaydında bir sorun oluştu.",
            "warning"
          );
        }
      } else {
        promptGuestToLogin(
          "Metnin misafir oturumunda açıldı. Sayfa yenilenince silinmemesi için giriş yapabilirsin."
        );
      }

      const uploaded: ShowcaseBook = {
        id: finalId,
        title: cleanTitle,
        subtitleTr: `${sourceLabel} • Yalnızca Bana Özel (0 TL Tarayıcı Sesi)`,
        level: userLevelRef.current,
        category: "my_books",
        status: "in_progress",
        progressPercent: 5,
        artStyle: "Özel Metin",
        visualMode: "Sadece Yazı",
        estimatedMinutes: Math.max(3, Math.ceil(sentences.length * 0.8)),
        creditsSpent: 0,
        authorLabel: "Kişisel Özel Yükleme",
        targetPhrasalCount: 0,
        excludedGrammarCodes: [],
        coverAccent: "amber",
        pages: parsedPages,
      };

      setBooks((prev) => [uploaded, ...prev]);
      setActiveBookId(uploaded.id);
      setCurrentPageIndex(0);
      setCurrentSentenceIndex(0);
      setCurrentChunkIndex(0);
      setActiveScreenState(7);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("lingozera_active_screen", "7");
      }
    },
    [promptGuestToLogin, showToast, supabase]
  );

  const openBookInReader = (bookId: string, audioOnly = false) => {
    setActiveBookId(bookId);
    setCurrentPageIndex(0);
    setCurrentSentenceIndex(0);
    setCurrentChunkIndex(0);
    setIsPlayingAudio(false);
    const target: ScreenId = audioOnly ? 8 : 7;
    setActiveScreenState(target);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("lingozera_active_screen", String(target));
    }
  };

  const openWordDictionary = (
    word: string,
    sentenceEn: string,
    sentenceTr: string
  ) => {
    setWasPlayingBeforeDict(isPlayingAudio);
    pausePreservingPosition();
    setIsPlayingAudio(false);
    const details = lookupWordDetails(word, sentenceEn, sentenceTr);
    setActiveDictionaryCard(details);
    setIsDictionaryModalOpen(true);
  };

  const closeWordDictionary = () => {
    setIsDictionaryModalOpen(false);
    if (wasPlayingBeforeDict) {
      setIsPlayingAudio(true);
      setWasPlayingBeforeDict(false);
    }
  };

  // Canlı Günlük Dakika, 300 Saatlik Dinleme Barı & 14 Günlük Çalışma Geçmişi
  const dailyReadMinutes = useMemo(() => {
    const totalSec = todaySessionSeconds + unsavedListeningSeconds;
    if (isGuest && totalSec === 0) return 22;
    return Math.round(totalSec / 60);
  }, [isGuest, todaySessionSeconds, unsavedListeningSeconds]);

  const levelListeningHours = useMemo(() => {
    const totalSec = baseListeningSeconds + unsavedListeningSeconds;
    if (isGuest && totalSec === 0) return 142.4;
    return Number((totalSec / 3600).toFixed(2));
  }, [isGuest, baseListeningSeconds, unsavedListeningSeconds]);

  const studyHistory14Days = useMemo(
    () => build14DaySkeleton(sessionsByDate, isGuest),
    [sessionsByDate, isGuest]
  );

  const addDemoCredits = useCallback((amt: number) => {
    setDemoCredits((c) => c + amt);
  }, []);

  const syncCreditBalance = useCallback((balance: number) => {
    if (Number.isFinite(balance) && balance >= 0) {
      setCredits(Math.round(balance));
    }
  }, []);

  const refreshCredits = useCallback(async (): Promise<number | null> => {
    const user = authUserRef.current;
    if (!user) return null;
    const { data, error } = await supabase
      .from("profiles")
      .select("credit_balance")
      .eq("id", user.id)
      .maybeSingle();
    if (error || !data) return null;
    const fresh = Number(data.credit_balance ?? 0);
    setCredits(fresh);
    return fresh;
  }, [supabase]);

  const value: LingoContextValue = {
    authUser,
    authEmail,
    authLoading,
    isGuest,
    isAdmin,
    dbReady,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    enterGuestMode,
    toastNotice,
    showToast,
    dismissToast,
    activeScreen,
    setActiveScreen,
    darkMode,
    setDarkMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    accentTheme,
    setAccentTheme,
    readerFont,
    setReaderFont,
    userName,
    setUserName,
    userLevel,
    setUserLevel,
    reminderTime,
    setReminderTime,
    credits,
    demoCredits,
    addDemoCredits,
    addCredits: addDemoCredits,
    syncCreditBalance,
    refreshCredits,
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
    dailyReadMinutes,
    dailyGoalMinutes,
    setDailyGoalMinutes,
    levelListeningHours,
    studyHistory14Days,
    phrasalVerbsMaster,
    affixesMaster,
    wordBandTotals,
    totalMasterWordsCount,
    registerWordMeta,
    wordStatuses,
    userWordProgressById,
    savedWordItems,
    setWordStatus,
    knownWordsCount,
    learningWordsCount,
    knownWordCountByBand,
    grammarTopics,
    updateGrammarVideoUrl,
    grammarVideosEnabled,
    setGlobalGrammarVideosVisibility,
    showGrammarVideos,
    setShowGrammarVideos,
    grammarRules,
    toggleGrammarKnown,
    toggleGrammarExcluded,
    studio,
    updateStudio,
    calculatedStudioCost,
    estimatedAudioMinutes,
    generateBookFromStudio,
    startStoryFromSelectedWords,
    books,
    addCustomUploadedBook,
    addAdminShowcaseBook,
    activeBook,
    openBookInReader,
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
    activeDictionaryCard,
    isDictionaryModalOpen,
    openWordDictionary,
    closeWordDictionary,
    speakEnglishText,
  };

  return <LingoContext.Provider value={value}>{children}</LingoContext.Provider>;
}

export function useLingo() {
  const ctx = useContext(LingoContext);
  if (!ctx) {
    throw new Error("useLingo must be used inside LingoProvider");
  }
  return ctx;
}

export { ALL_CEFR_LEVELS };
