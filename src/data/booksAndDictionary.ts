import rawDataset from "./extracted-raw-data.json";
import { CefrSubLevel } from "./grammarData";
import { SHOWCASE_AUDIO_MANIFEST } from "./showcaseAudioManifest";
import type { NarratorVoiceId } from "@/lib/tts/voices";

export type WordLearningStatus = "unknown" | "learning" | "known" | "ignored";

export interface RawWordItem {
  id: number;
  word: string;
  level: CefrSubLevel;
  rank: number;
  emoji: string;
  meaningsTr: string[];
  definitionEn: string;
  definitionTr: string;
  source: string;
}

export interface RawPhrasalVerbItem {
  id: number;
  group: string;
  groupNum: number;
  verb: string;
  meaningTr: string;
  level: CefrSubLevel;
}

export interface RawAffixItem {
  id: number;
  affix: string;
  type: "prefix" | "suffix" | "root" | "combo";
  meaningTr: string;
  examples: string[];
  sentenceEn: string;
  sentenceTr: string;
  part: string;
}

export const REAL_OXFORD_WORDS = rawDataset.words as RawWordItem[];
export const REAL_PHRASAL_VERBS = rawDataset.phrasalVerbs as RawPhrasalVerbItem[];
export const REAL_AFFIXES = rawDataset.affixes as RawAffixItem[];

export interface StoryChunkTiming {
  text: string;
  startMs: number;
  endMs: number;
}

export interface StorySentence {
  id: string;
  en: string;
  tr: string;
  chunks: string[];
  startMs?: number;
  endMs?: number;
  chunkTimings?: StoryChunkTiming[];
}

export interface StoryPage {
  pageNumber: number;
  chapterHeading: string;
  illustrationTheme: "glacier_beast" | "bosphorus_breeze" | "emerald_library" | "deep_focus" | "custom_scroll";
  illustrationUrl?: string | null;
  illustrationCaption: string;
  audioUrl?: string | null;
  audioVoiceId?: NarratorVoiceId;
  audioDurationMs?: number;
  sentences: StorySentence[];
}

export interface ShowcaseBook {
  id: string;
  slug?: string;
  title: string;
  subtitleTr: string;
  level: CefrSubLevel;
  category: "my_books" | "showcase_free" | "community";
  status?: "in_progress" | "completed";
  progressPercent: number;
  artStyle: string;
  visualMode: "Bol Görselli Stüdyo" | "Az Görselli" | "Sadece Yazı";
  estimatedMinutes: number;
  creditsSpent: number;
  authorLabel: string;
  targetPhrasalCount: number;
  excludedGrammarCodes: string[];
  coverAccent: "emerald" | "gold" | "glacier" | "amber";
  coverImageUrl?: string | null;
  adminImageStatusTr?: string | null;
  pages: StoryPage[];
}

// @raw-data/226 phrasel verb Hikayesi.docx ("CHAPTER 1: THE COLD DESCENT") + Gerçek Vitrin Kitapları
const RAW_INITIAL_BOOKS: ShowcaseBook[] = [
  {
    id: "the-cold-descent",
    title: "The Cold Descent",
    subtitleTr: "Soğuk İniş • Phrasal Verb Destanı (Bölüm 1)",
    level: "B1+",
    category: "my_books",
    status: "in_progress",
    progressPercent: 52,
    artStyle: "Sinematik Film Kalitesi",
    visualMode: "Bol Görselli Stüdyo",
    estimatedMinutes: 14,
    creditsSpent: 0,
    authorLabel: "Lingozera Ücretsiz Vitrin",
    targetPhrasalCount: 28,
    excludedGrammarCodes: ["LG-41", "LG-45", "LG-48"],
    coverAccent: "glacier",
    pages: [
      {
        pageNumber: 1,
        chapterHeading: "PAGE 1 • THE BEAST IN THE CLOUDS",
        illustrationTheme: "glacier_beast",
        illustrationCaption: "Glacies gezegeninin sonsuz buz dağları ve bulutların içindeki mavi baltalı Kaelen",
        sentences: [
          {
            id: "cd-1-1",
            en: "The old narrator sat closer to the fire as a cold breeze touched the camp.",
            tr: "Soğuk bir esinti kampa dokunurken yaşlı anlatıcı ateşe daha yakın oturdu.",
            chunks: ["The old narrator", "sat closer to the fire", "as a cold breeze", "touched the camp."],
          },
          {
            id: "cd-1-2",
            en: "Long ago, there was an unbelievable planet called Glacies, a world of eternal ice.",
            tr: "Uzun zaman önce, sonsuz buzlarla kaplı Glacies adında inanılmaz bir gezegen vardı.",
            chunks: ["Long ago,", "there was an unbelievable planet", "called Glacies,", "a world of eternal ice."],
          },
          {
            id: "cd-1-3",
            en: "Kaelen had to buckle up as the helicopter shook violently in the freezing wind.",
            tr: "Helikopter dondurucu rüzgârda şiddetle sarsılırken Kaelen emniyet kemerini bağlamak zorundaydı.",
            chunks: ["Kaelen had to buckle up", "as the helicopter", "shook violently", "in the freezing wind."],
          },
          {
            id: "cd-1-4",
            en: "He did not chicken out even though the dark storm was getting worse.",
            tr: "Karanlık fırtına giderek kötüleşmesine rağmen korkup vazgeçmedi.",
            chunks: ["He did not chicken out", "even though", "the dark storm", "was getting worse."],
          },
          {
            id: "cd-1-5",
            en: "He had to account for all his gear, and every detail had to add up to a perfect plan.",
            tr: "Tüm ekipmanından sorumlu olmak zorundaydı ve her detay kusursuz bir plana oturmalıydı.",
            chunks: ["He had to account for", "all his gear,", "and every detail", "had to add up", "to a perfect plan."],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterHeading: "PAGE 2 • SHADOW OVER THE CARGO RAMP",
        illustrationTheme: "glacier_beast",
        illustrationCaption: "Kargo kapısı açılırken bulutların arasından yaklaşan dev gölge",
        sentences: [
          {
            id: "cd-2-1",
            en: "As the cargo door opened, the fierce wind tried to blow away everything inside.",
            tr: "Kargo kapısı açılırken sert rüzgâr içerideki her şeyi uçurup savurmaya çalıştı.",
            chunks: ["As the cargo door opened,", "the fierce wind", "tried to blow away", "everything inside."],
          },
          {
            id: "cd-2-2",
            en: "Kaelen had to cling on to the metal handle with extraordinary strength.",
            tr: "Kaelen olağanüstü bir güçle metal tutamağa sıkıca tutunmak zorundaydı.",
            chunks: ["Kaelen had to cling on", "to the metal handle", "with extraordinary strength."],
          },
          {
            id: "cd-2-3",
            en: "Suddenly, a massive flying serpent started to close in on the aircraft.",
            tr: "Aniden devasa bir uçan yılan hava aracına tehditkâr biçimde yaklaşmaya başladı.",
            chunks: ["Suddenly,", "a massive flying serpent", "started to close in", "on the aircraft."],
          },
          {
            id: "cd-2-4",
            en: "Kaelen saw the beast and did not back away; he was ready to face off now.",
            tr: "Kaelen canavarı gördü ve geri çekilmedi; şimdi karşı karşıya gelmeye hazırdı.",
            chunks: ["Kaelen saw the beast", "and did not back away;", "he was ready", "to face off now."],
          },
          {
            id: "cd-2-5",
            en: "He was the only warrior who could bail out the mission before the base would black out.",
            tr: "Aşağıdaki üs tamamen karanlığa gömülmeden önce görevi kurtarabilecek tek savaşçı oydu.",
            chunks: ["He was the only warrior", "who could bail out the mission", "before the base", "would black out."],
          },
        ],
      },
      {
        pageNumber: 3,
        chapterHeading: "PAGE 3 • THE LEAP OF FAITH",
        illustrationTheme: "glacier_beast",
        illustrationCaption: "Kaelen'in mavi parlayan baltasıyla elli metre ötedeki dev yılana atlayışı",
        sentences: [
          {
            id: "cd-3-1",
            en: "Kaelen stood at the edge and had to figure out the exact second to jump.",
            tr: "Kaelen rampanın ucunda durdu ve atlamak için en doğru saniyeyi çözmek zorundaydı.",
            chunks: ["Kaelen stood at the edge", "and had to figure out", "the exact second", "to jump."],
          },
          {
            id: "cd-3-2",
            en: "He could not call off the mission; the world needed him to carry out his duty.",
            tr: "Görevi iptal edemezdi; dünyanın onun bu görevi yerine getirmesine ihtiyacı vardı.",
            chunks: ["He could not call off", "the mission;", "the world needed him", "to carry out his duty."],
          },
          {
            id: "cd-3-3",
            en: "As he leaped, his blue axe began to give off a bright emerald and sapphire light.",
            tr: "Sıçradığı anda mavi baltası parlak bir zümrüt ve safir ışığı yaymaya başladı.",
            chunks: ["As he leaped,", "his blue axe", "began to give off", "a bright emerald and sapphire light."],
          },
          {
            id: "cd-3-4",
            en: "He landed on the stone-hard scales and had to hold on as the creature turned around.",
            tr: "Taş sertliğindeki pulların üzerine indi ve yaratık hızla dönerken sıkıca tutunmak zorunda kaldı.",
            chunks: ["He landed on", "the stone-hard scales", "and had to hold on", "as the creature turned around."],
          },
        ],
      },
      {
        pageNumber: 4,
        chapterHeading: "PAGE 4 • THE THREE-MONTH STRUGGLE",
        illustrationTheme: "glacier_beast",
        illustrationCaption: "Üç ay süren gökyüzü nöbetinde yıldızların altında sabırla zayıf noktayı arayış",
        sentences: [
          {
            id: "cd-4-1",
            en: "His fingers were freezing, yet he refused to give up and chose to carry on.",
            tr: "Parmakları donuyordu, yine de pes etmeyi reddetti ve devam etmeyi seçti.",
            chunks: ["His fingers were freezing,", "yet he refused to give up", "and chose to carry on."],
          },
          {
            id: "cd-4-2",
            en: "For three months in the sky, he had to get by with very little food and water.",
            tr: "Gökyüzündeki üç ay boyunca çok az yiyecek ve suyla idare etmek zorunda kaldı.",
            chunks: ["For three months in the sky,", "he had to get by", "with very little", "food and water."],
          },
          {
            id: "cd-4-3",
            en: "He learned to put up with the silence and look forward to the morning sun.",
            tr: "Sessizliğe katlanmayı ve sabah güneşini dört gözle beklemeyi öğrendi.",
            chunks: ["He learned", "to put up with the silence", "and look forward to", "the morning sun."],
          },
          {
            id: "cd-4-4",
            en: "At last, he discovered the weak spot and raised his glowing axe for victory.",
            tr: "Sonunda zayıf noktayı keşfetti ve zafer için parlayan baltasını kaldırdı.",
            chunks: ["At last,", "he discovered the weak spot", "and raised his glowing axe", "for victory."],
          },
        ],
      },
    ],
  },
  {
    id: "emerald-coast-breeze",
    title: "Breeze of the Emerald Library",
    subtitleTr: "Zümrüt Kütüphanenin Meltemi • Başlangıç Vitrin Hikâyesi",
    level: "A2+",
    category: "showcase_free",
    status: "in_progress",
    progressPercent: 100,
    artStyle: "Sıcak İllüstrasyon",
    visualMode: "Az Görselli",
    estimatedMinutes: 7,
    creditsSpent: 0,
    authorLabel: "Lingozera Ücretsiz Vitrin",
    targetPhrasalCount: 9,
    excludedGrammarCodes: ["LG-32", "LG-41", "LG-43"],
    coverAccent: "emerald",
    pages: [
      {
        pageNumber: 1,
        chapterHeading: "PAGE 1 • A COOL BREEZE BY THE SEA",
        illustrationTheme: "bosphorus_breeze",
        illustrationCaption: "Pencereden süzülen serin deniz meltemi ve masadaki eski deri kaplı defter",
        sentences: [
          {
            id: "eb-1-1",
            en: "The cool breeze blowing through the window felt refreshing on Selin's face.",
            tr: "Pencereden esen serin meltem Selin'in yüzünde ferahlatıcı bir his bıraktı.",
            chunks: ["The cool breeze", "blowing through the window", "felt refreshing", "on Selin's face."],
          },
          {
            id: "eb-1-2",
            en: "She opened an ancient notebook and felt serene, grateful, and deeply inspired.",
            tr: "Çok eski bir defteri açtı ve kendini huzurlu, minnettar ve derinden ilham almış hissetti.",
            chunks: ["She opened", "an ancient notebook", "and felt serene,", "grateful, and deeply inspired."],
          },
          {
            id: "eb-1-3",
            en: "When you come across an unfamiliar word, you can figure out its meaning from the story.",
            tr: "Tanıdık olmayan bir kelimeye rastladığında anlamını hikâyenin bağlamından çözebilirsin.",
            chunks: ["When you come across", "an unfamiliar word,", "you can figure out", "its meaning from the story."],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterHeading: "PAGE 2 • THE SECRET OF NATURAL FLUENCY",
        illustrationTheme: "emerald_library",
        illustrationCaption: "Akademik zümrüt kubbeli okuma salonunda altın ışıklar",
        sentences: [
          {
            id: "eb-2-1",
            en: "Every sentence added a clear picture to her imagination without exhausting translation.",
            tr: "Her cümle yorucu ezber çevirisi olmadan onun hayal gücüne berrak bir resim ekledi.",
            chunks: ["Every sentence added", "a clear picture", "to her imagination", "without exhausting translation."],
          },
          {
            id: "eb-2-2",
            en: "She decided to carry on reading twenty minutes every evening before sleep.",
            tr: "Her akşam uyumadan önce yirmi dakika okumaya devam etmeye karar verdi.",
            chunks: ["She decided", "to carry on reading", "twenty minutes every evening", "before sleep."],
          },
        ],
      },
    ],
  },
  {
    id: "architecture-of-focus",
    title: "The Architecture of Deep Focus",
    subtitleTr: "Derin Odaklanmanın Mimarisi • Oxford B2 Seçkisi",
    level: "B2",
    category: "my_books",
    status: "completed",
    progressPercent: 100,
    artStyle: "Modern Dijital",
    visualMode: "Az Görselli",
    estimatedMinutes: 11,
    creditsSpent: 2,
    authorLabel: "Kişisel Stüdyo Üretimi",
    targetPhrasalCount: 12,
    excludedGrammarCodes: ["LG-45", "LG-49"],
    coverAccent: "gold",
    pages: [
      {
        pageNumber: 1,
        chapterHeading: "PAGE 1 • WHY ATTENTION IS YOUR RAREST ASSET",
        illustrationTheme: "deep_focus",
        illustrationCaption: "Zihinsel berraklık ve alışkanlık halkalarını simgeleyen altın geometrik çizgiler",
        sentences: [
          {
            id: "af-1-1",
            en: "Modern distractions constantly compete to absorb your energy and creative curiosity.",
            tr: "Modern dikkat dağıtıcılar enerjinizi ve yaratıcı merakınızı emmek için sürekli yarışır.",
            chunks: ["Modern distractions", "constantly compete", "to absorb your energy", "and creative curiosity."],
          },
          {
            id: "af-1-2",
            en: "However, deliberate daily listening builds an extraordinary foundation for academic fluency.",
            tr: "Bununla birlikte bilinçli günlük dinleme, akademik akıcılık için olağanüstü bir temel inşa eder.",
            chunks: ["However,", "deliberate daily listening", "builds an extraordinary foundation", "for academic fluency."],
          },
        ],
      },
    ],
  },
  {
    id: "community-istanbul-chronicles",
    title: "Midnight Ferry Across Istanbul",
    subtitleTr: "İstanbul'da Gece Vapuru • Topluluk Seçkisi",
    level: "A1+",
    category: "community",
    progressPercent: 0,
    artStyle: "Suluboya Sanat",
    visualMode: "Bol Görselli Stüdyo",
    estimatedMinutes: 6,
    creditsSpent: 0,
    authorLabel: "Topluluk • @zeynep_lingo",
    targetPhrasalCount: 6,
    excludedGrammarCodes: ["LG-21", "LG-26"],
    coverAccent: "amber",
    pages: [
      {
        pageNumber: 1,
        chapterHeading: "PAGE 1 • TEA ON THE UPPER DECK",
        illustrationTheme: "bosphorus_breeze",
        illustrationCaption: "Gece vapurunda sıcak çay bardağı ve Kız Kulesi ışıkları",
        sentences: [
          {
            id: "mf-1-1",
            en: "Kerem sits near the window with hot tea and watches the city lights on the water.",
            tr: "Kerem sıcak çayıyla pencerenin yanına oturur ve suyun üzerindeki şehir ışıklarını izler.",
            chunks: ["Kerem sits near the window", "with hot tea", "and watches the city lights", "on the water."],
          },
        ],
      },
    ],
  },
  {
    id: "community-quantum-garden",
    title: "Echoes of the Quantum Garden",
    subtitleTr: "Kuantum Bahçesinin Yankıları • İleri Akademik Kurgu",
    level: "C1",
    category: "community",
    progressPercent: 0,
    artStyle: "Ultra Gerçekçi",
    visualMode: "Bol Görselli Stüdyo",
    estimatedMinutes: 18,
    creditsSpent: 0,
    authorLabel: "Topluluk • @dr_mert",
    targetPhrasalCount: 14,
    excludedGrammarCodes: [],
    coverAccent: "emerald",
    pages: [
      {
        pageNumber: 1,
        chapterHeading: "PAGE 1 • BEYOND PERCEPTION",
        illustrationTheme: "deep_focus",
        illustrationCaption: "Zaman kristalleriyle çevrili botanik gözlemevi",
        sentences: [
          {
            id: "qg-1-1",
            en: "Little did the researchers anticipate that the subtle alignment would transform consciousness.",
            tr: "Araştırmacılar bu ince hizalanmanın bilinci dönüştüreceğini hiç öngörmemişti.",
            chunks: ["Little did the researchers anticipate", "that the subtle alignment", "would transform consciousness."],
          },
        ],
      },
    ],
  },
];

// Yerel yedek vitrin kitaplarını gerçek MP3 & milisaniyelik öbek zamanlamalarıyla eşitle
export const INITIAL_BOOKS: ShowcaseBook[] = RAW_INITIAL_BOOKS.map((book) => ({
  ...book,
  slug: book.slug || book.id,
  pages: book.pages.map((page) => {
    const manifestEntry =
      SHOWCASE_AUDIO_MANIFEST[`${book.id}:p${page.pageNumber}`];
    if (!manifestEntry) return page;

    const timedById = new Map(
      manifestEntry.sentences.map((s) => [s.id, s])
    );
    return {
      ...page,
      audioUrl: manifestEntry.audioUrl,
      audioVoiceId: manifestEntry.voiceId,
      audioDurationMs: manifestEntry.durationMs,
      sentences: page.sentences.map((sent) => {
        const timed = timedById.get(sent.id);
        if (!timed) return sent;
        return {
          ...sent,
          startMs: timed.start_ms,
          endMs: timed.end_ms,
          chunkTimings: timed.chunks.map((c) => ({
            text: c.text,
            startMs: c.start_ms,
            endMs: c.end_ms,
          })),
        };
      }),
    };
  }),
}));

export interface MorphologyPart {
  labelTr: "Önek (Prefix)" | "Kök (Root)" | "İç-ek (Infix)" | "Sonek (Suffix)" | "Edat / Parçacık";
  segment: string;
  meaningTr: string;
}

export interface WordDictionaryCardData {
  cleanWord: string;
  displayWord: string;
  ipa: string;
  pos: string;
  cefr: CefrSubLevel;
  rank: number;
  meaningEn: string;
  meaningsTr: string[];
  morphology: MorphologyPart[];
  lexaContextTr: string;
  contextSentenceEn?: string;
  hasCuratedLexa?: boolean;
  examples: { en: string; tr: string }[];
  oxfordUrl: string;
  cambridgeUrl: string;
  turengUrl: string;
}

// Özel Zengin Sözlük & Morfoloji Veritabanı ("Breeze" + Hikâye Kelimeleri + Deterministik Çözümleyici)
const CURATED_DICTIONARY: Record<
  string,
  Omit<WordDictionaryCardData, "oxfordUrl" | "cambridgeUrl" | "turengUrl" | "lexaContextTr"> & {
    lexaHintTr: string;
  }
> = {
  breeze: {
    cleanWord: "breeze",
    displayWord: "Breeze",
    ipa: "briːz",
    pos: "noun",
    cefr: "A2+",
    rank: 945,
    meaningEn: "A gentle, light wind",
    meaningsTr: ["Hafif esinti, meltem", "Tatlı serin rüzgâr", "(Mecaz) Çok kolay iş"],
    morphology: [
      {
        labelTr: "Kök (Root)",
        segment: "breeze",
        meaningTr: "Yalın kök kelime • Eski Fransızca 'brise' (hafif kuzey meltemi)",
      },
    ],
    lexaHintTr:
      "Bu cümlede sert bir fırtınayı ('storm/wind') değil, insanın yüzünü ferahlatan veya ateşi hafifçe titreten yumuşak hava akımını anlatmak için seçilmiş.",
    examples: [
      {
        en: "The cool breeze blowing through the window felt refreshing.",
        tr: "Pencereden esen serin meltem ferahlatıcı hissettirdi.",
      },
      {
        en: "With daily comprehensible stories, learning vocabulary becomes a breeze.",
        tr: "Günlük anlaşılır hikâyelerle kelime öğrenmek çocuk oyuncağına dönüşür.",
      },
    ],
  },
  unbelievable: {
    cleanWord: "unbelievable",
    displayWord: "Unbelievable",
    ipa: "ˌʌn.bɪˈliː.və.bəl",
    pos: "adjective",
    cefr: "B1",
    rank: 1480,
    meaningEn: "So extraordinary or extreme as to seem impossible to believe",
    meaningsTr: ["İnanılmaz, akıl almaz", "Olağanüstü", "İnanılması güç"],
    morphology: [
      { labelTr: "Önek (Prefix)", segment: "un-", meaningTr: "Değil, zıttı (Not / Opposite)" },
      { labelTr: "Kök (Root)", segment: "believ(e)", meaningTr: "İnanmak (Oxford A1 #412)" },
      { labelTr: "Sonek (Suffix)", segment: "-able", meaningTr: "-ılabilir, yapılabilirlik sıfat eki" },
    ],
    lexaHintTr:
      "'UN- + -ABLE' çift ek kombinasyonu (Affix Tablo 2 #1): 'inanmak' kökünü önce 'inanılabilir' (-able), ardından 'inanılamaz büyüklükte' (un-) sıfatına dönüştürüyor.",
    examples: [
      {
        en: "The situation on Glacies was unbelievable; ice mountains touched the stars.",
        tr: "Glacies'teki manzara inanılmazdı; buz dağları yıldızlara dokunuyordu.",
      },
    ],
  },
  extraordinary: {
    cleanWord: "extraordinary",
    displayWord: "Extraordinary",
    ipa: "ɪkˈstrɔː.dɪn.ər.i",
    pos: "adjective",
    cefr: "B1+",
    rank: 1920,
    meaningEn: "Very unusual, remarkable, or far beyond normal limits",
    meaningsTr: ["Olağanüstü, fevkalade", "Sıra dışı", "Alışılmışın çok ötesinde"],
    morphology: [
      { labelTr: "Önek (Prefix)", segment: "extra-", meaningTr: "Dışında, ötesinde (Affix #44)" },
      { labelTr: "Kök (Root)", segment: "ordin", meaningTr: "Düzen, alışılmış sıra (Latince ordo)" },
      { labelTr: "Sonek (Suffix)", segment: "-ary", meaningTr: "Nitelik/aitlik yapan sıfat eki" },
    ],
    lexaHintTr:
      "Sıradan ('ordinary') insan gücünün sınırlarının ötesine ('extra-') çıkan bir dayanıklılığı veya disiplini vurguluyor.",
    examples: [
      {
        en: "Her journey across the frozen world required extraordinary courage.",
        tr: "Donmuş dünyadaki yolculuğu olağanüstü bir cesaret gerektiriyordu.",
      },
    ],
  },
  unfamiliar: {
    cleanWord: "unfamiliar",
    displayWord: "Unfamiliar",
    ipa: "ˌʌn.fəˈmɪl.i.ər",
    pos: "adjective",
    cefr: "B1+",
    rank: 2340,
    meaningEn: "Not known or recognized; new to your experience",
    meaningsTr: ["Tanıdık olmayan, yabancı", "Alışılmadık", "Daha önce görülmemiş"],
    morphology: [
      { labelTr: "Önek (Prefix)", segment: "un-", meaningTr: "Değil, olumsuzluk öneki" },
      { labelTr: "Kök (Root)", segment: "famil", meaningTr: "Yakın çevre, aile, aşinalık" },
      { labelTr: "İç-ek (Infix)", segment: "-i-", meaningTr: "Latince kök-ek ses kaynaştırıcısı" },
      { labelTr: "Sonek (Suffix)", segment: "-ar", meaningTr: "İlişkin / benzer sıfat soneki" },
    ],
    lexaHintTr:
      "Okuma sırasında yeni karşılaşılan ('henüz tanıdık olmayan') kelimeleri korkulacak bir engel değil, bağlamla çözülecek doğal bir ipucu olarak tanımlıyor.",
    examples: [
      {
        en: "Context helps your brain decode unfamiliar words effortlessly.",
        tr: "Bağlam, beyninizin tanıdık olmayan kelimeleri zahmetsizce çözmesine yardım eder.",
      },
    ],
  },
  buckle: {
    cleanWord: "buckle",
    displayWord: "Buckle up",
    ipa: "ˈbʌk.əl ʌp",
    pos: "phrasal verb",
    cefr: "B1",
    rank: 1640,
    meaningEn: "To fasten your seat belt in a vehicle or aircraft; prepare for action",
    meaningsTr: ["Emniyet kemerini bağlamak", "Sıkı hazırlanmak (Phrasal Grup 5/38)"],
    morphology: [
      { labelTr: "Kök (Root)", segment: "buckle", meaningTr: "Toka, kemer tokasını kilitlemek" },
      { labelTr: "Edat / Parçacık", segment: "up", meaningTr: "Tamamlama ve sıkılaştırma yön parçacığı" },
    ],
    lexaHintTr:
      "Phrasal Verb Grup 5/38: Helikopter fırtınada sarsılırken hem fiziksel olarak kemeri kilitlemeyi hem de tehlikeli atlayışa hazır olmayı anlatır.",
    examples: [
      {
        en: "Please buckle up; we are entering strong turbulence.",
        tr: "Lütfen kemerinizi bağlayın; şiddetli türbülansa giriyoruz.",
      },
    ],
  },
  chicken: {
    cleanWord: "chicken",
    displayWord: "Chicken out",
    ipa: "ˈtʃɪk.ɪn aʊt",
    pos: "phrasal verb",
    cefr: "B1",
    rank: 1890,
    meaningEn: "To decide not to do something because you are too frightened",
    meaningsTr: ["Korkup son anda vazgeçmek", "Çekinip geri adım atmak (Phrasal Grup 7/38)"],
    morphology: [
      { labelTr: "Kök (Root)", segment: "chicken", meaningTr: "Cesaretini kaybetmek (argo/deyim kökü)" },
      { labelTr: "Edat / Parçacık", segment: "out", meaningTr: "Durumdan dışarı kaçma / çekilme parçacığı" },
    ],
    lexaHintTr:
      "Phrasal Verb Grup 7/38: Kaelen'in korkutucu fırtınaya rağmen son saniyede korkuya yenilip görevden kaçmadığını ('didn't chicken out') güçlü bir konuşma diliyle vurgular.",
    examples: [
      {
        en: "He wanted to jump from the diving board and refused to chicken out.",
        tr: "Tramplenden atlamak istedi ve korkup vazgeçmeyi reddetti.",
      },
    ],
  },
  figure: {
    cleanWord: "figure",
    displayWord: "Figure out",
    ipa: "ˈfɪɡ.ər aʊt",
    pos: "phrasal verb",
    cefr: "A2+",
    rank: 980,
    meaningEn: "To understand, solve, or calculate something by thinking carefully",
    meaningsTr: ["Anlamak, kafa yorup çözmek", "Hesaplayıp bulmak"],
    morphology: [
      { labelTr: "Kök (Root)", segment: "figure", meaningTr: "Şekil, zihinde biçimlendirmek / hesaplamak" },
      { labelTr: "Edat / Parçacık", segment: "out", meaningTr: "Gizli olanı açığa çıkarma parçacığı" },
    ],
    lexaHintTr:
      "'Understand' pasif anlamayı anlatırken, 'figure out' ipuçlarını tartarak doğru anı veya anlamı zihinde aktif biçimde çözmeyi ifade eder.",
    examples: [
      {
        en: "Kaelen had to figure out the exact second to jump onto the beast.",
        tr: "Kaelen canavarın üzerine atlamak için en doğru saniyeyi çözmek zorundaydı.",
      },
    ],
  },
  violently: {
    cleanWord: "violently",
    displayWord: "Violently",
    ipa: "ˈvaɪə.lənt.li",
    pos: "adverb",
    cefr: "B1+",
    rank: 2150,
    meaningEn: "With great physical force, intensity, or suddenness",
    meaningsTr: ["Şiddetle, çok sert biçimde", "Sarsıcı şekilde"],
    morphology: [
      { labelTr: "Kök (Root)", segment: "viol", meaningTr: "Şiddetli güç (Latince vis)" },
      { labelTr: "Sonek (Suffix)", segment: "-ent", meaningTr: "Durum bildiren sıfat soneki (violent)" },
      { labelTr: "Sonek (Suffix)", segment: "-ly", meaningTr: "Sıfattan durum zarfı yapıcı ek" },
    ],
    lexaHintTr:
      "'Shook violently' (şiddetle sarsıldı) eşdizimi (collocation), fırtınanın sıradan bir rüzgâr olmadığını okuyucuya sinematik olarak hissettirir.",
    examples: [
      {
        en: "The windows shook violently during the winter storm.",
        tr: "Kış fırtınası sırasında pencereler şiddetle sarsıldı.",
      },
    ],
  },
  serene: {
    cleanWord: "serene",
    displayWord: "Serene",
    ipa: "səˈriːn",
    pos: "adjective",
    cefr: "B2",
    rank: 3990,
    meaningEn: "Calm, peaceful, and untroubled",
    meaningsTr: ["Huzurlu, dingin", "Sakin, iç ferahlığı taşıyan (270+ Duygu #18)"],
    morphology: [
      { labelTr: "Kök (Root)", segment: "seren", meaningTr: "Berrak gökyüzü, bulutsuz dinginlik (Latince serenus)" },
      { labelTr: "Sonek (Suffix)", segment: "-e", meaningTr: "Yalın sıfat bitişi (isim hali: serenity)" },
    ],
    lexaHintTr:
      "270+ Duygu Listesi #18: 'Calm' dışsal sessizliği anlatabilirken, 'serene' zihnin içindeki berrak ve kaygısız dinginliği anlatan zarif bir B2 kelimesidir.",
    examples: [
      {
        en: "Her face looked serene as she listened to the evening story.",
        tr: "Akşam hikâyesini dinlerken yüzü dingin ve huzurlu görünüyordu.",
      },
    ],
  },
};

const KNOWN_PREFIXES: { p: string; meaningTr: string }[] = [
  { p: "un", meaningTr: "Değil, zıttı (Affix #2)" },
  { p: "re", meaningTr: "Tekrar, yeniden (Affix #3)" },
  { p: "dis", meaningTr: "Değil, tersine (Affix #4)" },
  { p: "pre", meaningTr: "Önce, öncesi (Affix #1)" },
  { p: "mis", meaningTr: "Yanlış, hatalı (Affix #5)" },
  { p: "over", meaningTr: "Aşırı, üzerinde (Affix #18)" },
  { p: "under", meaningTr: "Altında, yetersiz (Affix #19)" },
  { p: "inter", meaningTr: "Arasında, karşılıklı (Affix #13)" },
  { p: "trans", meaningTr: "Karşıya, dönüştürücü (Affix #12)" },
  { p: "sub", meaningTr: "Altında (Affix #11)" },
  { p: "extra", meaningTr: "Ötesinde, dışında (Affix #44)" },
];

const KNOWN_SUFFIXES: { s: string; meaningTr: string }[] = [
  { s: "ingly", meaningTr: "-erek biçiminde (İç-ek -ing- + Zarf -ly)" },
  { s: "ation", meaningTr: "Eylem / süreç ismi (-at- bağlayıcı + -ion)" },
  { s: "able", meaningTr: "Yapılabilirlik sıfat eki (Affix #47)" },
  { s: "ible", meaningTr: "Yapılabilirlik sıfat eki (Affix #47)" },
  { s: "ment", meaningTr: "Eylem ve sonuç ismi (Part 2 #25)" },
  { s: "ness", meaningTr: "Durum / nitelik ismi (Tablo 10 #1)" },
  { s: "ing", meaningTr: "Süreç / fiilimsi soneki" },
  { s: "ful", meaningTr: "İle dolu sıfat soneki" },
  { s: "less", meaningTr: "-sız / yokluk sıfat soneki" },
  { s: "ous", meaningTr: "Özelliği taşıyan sıfat eki" },
  { s: "ive", meaningTr: "Eğilimli / nitelikli sıfat eki (Part 2 #48)" },
  { s: "ly", meaningTr: "Durum zarfı yapıcı sonek" },
  { s: "ed", meaningTr: "Geçmiş zaman / edilgen sıfat eki" },
  { s: "er", meaningTr: "Yapan kişi veya karşılaştırma eki" },
];

function analyzeMorphologyDeterministically(cleanWord: string): MorphologyPart[] {
  const parts: MorphologyPart[] = [];
  let remainder = cleanWord.toLowerCase();

  for (const pref of KNOWN_PREFIXES) {
    if (remainder.startsWith(pref.p) && remainder.length - pref.p.length >= 4) {
      parts.push({
        labelTr: "Önek (Prefix)",
        segment: `${pref.p}-`,
        meaningTr: pref.meaningTr,
      });
      remainder = remainder.slice(pref.p.length);
      break;
    }
  }

  let matchedSuffix: MorphologyPart | null = null;
  for (const suf of KNOWN_SUFFIXES) {
    if (remainder.endsWith(suf.s) && remainder.length - suf.s.length >= 3) {
      if (suf.s === "ation") {
        parts.push({
          labelTr: "Kök (Root)",
          segment: remainder.slice(0, -suf.s.length),
          meaningTr: "Ana eylem kökü",
        });
        parts.push({
          labelTr: "İç-ek (Infix)",
          segment: "-at-",
          meaningTr: "Latince fiil-isim kaynaştırma iç-eki",
        });
        parts.push({
          labelTr: "Sonek (Suffix)",
          segment: "-ion",
          meaningTr: "Soyut süreç/sonuç ismi yapan ek",
        });
        return parts;
      }
      matchedSuffix = {
        labelTr: "Sonek (Suffix)",
        segment: `-${suf.s}`,
        meaningTr: suf.meaningTr,
      };
      remainder = remainder.slice(0, -suf.s.length);
      break;
    }
  }

  parts.push({
    labelTr: "Kök (Root)",
    segment: remainder,
    meaningTr: parts.length > 0 || matchedSuffix ? "Kelimenin çekirdek anlam kökü" : "Yalın temel kök kelime",
  });

  if (matchedSuffix) {
    parts.push(matchedSuffix);
  }
  return parts;
}

const STORY_QUICK_GLOSSARY: Record<string, { ipa: string; pos: string; tr: string[]; en: string; rank: number; cefr: CefrSubLevel }> = {
  narrator: { ipa: "nəˈreɪ.tər", pos: "noun", tr: ["Anlatıcı, öyküleyici", "Hikâyeyi aktaran kişi"], en: "A person who tells a story", rank: 2450, cefr: "B1+" },
  eternal: { ipa: "ɪˈtɜː.nəl", pos: "adjective", tr: ["Sonsuz, ebedi", "Hiç bitmeyen"], en: "Lasting or existing forever; without end", rank: 3640, cefr: "B2" },
  glacies: { ipa: "ˈɡleɪ.ʃiːz", pos: "proper noun", tr: ["Glacies (Buz Gezegeni)", "Latince 'Buz' kökenli özel ad"], en: "The frozen ice planet in The Cold Descent", rank: 4900, cefr: "B2" },
  freezing: { ipa: "ˈfriː.zɪŋ", pos: "adjective", tr: ["Dondurucu, buz gibi", "Sıfırın altında soğuk"], en: "Extremely cold; below zero temperature", rank: 1120, cefr: "A2+" },
  account: { ipa: "əˈkaʊnt fɔːr", pos: "phrasal verb", tr: ["Açıklamak, sorumlu olmak (Grup 1/38)", "Hesabını vermek"], en: "To explain or be responsible for every item", rank: 1150, cefr: "B1" },
  cling: { ipa: "klɪŋ ɒn", pos: "phrasal verb", tr: ["Sıkıca tutunmak, bırakmamak (Grup 8/38)"], en: "To hold on tightly with all your strength", rank: 2890, cefr: "B1+" },
  serpent: { ipa: "ˈsɜː.pənt", pos: "noun", tr: ["Dev yılan, ejder-yılan"], en: "A large, mythical or dangerous snake", rank: 4420, cefr: "B2+" },
  warrior: { ipa: "ˈwɒr.i.ər", pos: "noun", tr: ["Savaşçı, cengâver"], en: "A brave or experienced fighter", rank: 3180, cefr: "B2" },
  bail: { ipa: "beɪl aʊt", pos: "phrasal verb", tr: ["Kurtarmak, zor durumdan çıkarmak (Grup 2/38)"], en: "To rescue someone or a mission from grave danger", rank: 3410, cefr: "B2" },
  refreshing: { ipa: "rɪˈfreʃ.ɪŋ", pos: "adjective", tr: ["Ferahlatıcı, tazeleyici", "Canlandırıcı"], en: "Pleasantly cool, fresh, and restoring energy", rank: 2180, cefr: "B1" },
  ancient: { ipa: "ˈeɪn.ʃənt", pos: "adjective", tr: ["Kadim, antik", "Çok eski çağlardan kalma"], en: "Belonging to the very distant past", rank: 740, cefr: "A2" },
  grateful: { ipa: "ˈɡreɪt.fəl", pos: "adjective", tr: ["Minnettar, şükran duyan (270+ Duygu #11)"], en: "Feeling or showing deep appreciation", rank: 1740, cefr: "B1" },
  inspired: { ipa: "ɪnˈspaɪəd", pos: "adjective", tr: ["İlham almış, şevke gelmiş (270+ Duygu #27)"], en: "Filled with creative urge and motivation", rank: 1960, cefr: "B1+" },
  absorb: { ipa: "əbˈzɔːb", pos: "verb", tr: ["Emmek, içine çekmek", "Özümsemek, kavramak (Oxford B2)"], en: "To take in energy, attention, or knowledge deeply", rank: 3042, cefr: "B2" },
};

export function lookupWordDetails(
  rawClickedToken: string,
  contextSentenceEn: string,
  contextSentenceTr: string
): WordDictionaryCardData {
  const cleaned = rawClickedToken.replace(/[^a-zA-Z'-]/g, "").toLowerCase() || "breeze";
  const urlSlug = encodeURIComponent(cleaned);
  const urls = {
    oxfordUrl: `https://www.oxfordlearnersdictionaries.com/definition/english/${urlSlug}`,
    cambridgeUrl: `https://dictionary.cambridge.org/dictionary/english/${urlSlug}`,
    turengUrl: `https://tureng.com/tr/turkce-ingilizce/${urlSlug}`,
  };

  // 1. Öncelik: Özel Kürasyonlu Sözlük (Breeze + Phrasal + Kompleks Affix örnekleri)
  const curated = CURATED_DICTIONARY[cleaned];
  if (curated) {
    return {
      cleanWord: curated.cleanWord,
      displayWord: curated.displayWord,
      ipa: curated.ipa,
      pos: curated.pos,
      cefr: curated.cefr,
      rank: curated.rank,
      meaningEn: curated.meaningEn,
      meaningsTr: curated.meaningsTr,
      morphology: curated.morphology,
      lexaContextTr: `${curated.lexaHintTr} Okuduğunuz cümledeki karşılığı: "${contextSentenceTr}"`,
      contextSentenceEn,
      hasCuratedLexa: true,
      examples: curated.examples,
      ...urls,
    };
  }

  // 2. Öncelik: Hikâye hızlı sözlüğü
  const quick = STORY_QUICK_GLOSSARY[cleaned];
  if (quick) {
    return {
      cleanWord: cleaned,
      displayWord: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
      ipa: quick.ipa,
      pos: quick.pos,
      cefr: quick.cefr,
      rank: quick.rank,
      meaningEn: quick.en,
      meaningsTr: quick.tr,
      morphology: analyzeMorphologyDeterministically(cleaned),
      lexaContextTr: `"${contextSentenceEn}" cümlesinde bu kelime hikâyenin atmosferini ve olay akışını taşıyor. Cümle içi çeviri uyumu: "${contextSentenceTr}"`,
      contextSentenceEn,
      hasCuratedLexa: true,
      examples: [
        { en: contextSentenceEn, tr: contextSentenceTr },
      ],
      ...urls,
    };
  }

  // 3. Öncelik: @raw-data içinden ayrıştırılan gerçek Oxford 3000-5000 & Duygu listesi eşleşmesi
  const stem = cleaned.replace(/(ing|ed|es|s|ly)$/, "");
  const oxfordMatch =
    REAL_OXFORD_WORDS.find((w) => w.word.toLowerCase() === cleaned) ||
    REAL_OXFORD_WORDS.find((w) => stem.length >= 3 && w.word.toLowerCase() === stem);

  if (oxfordMatch) {
    return {
      cleanWord: oxfordMatch.word,
      displayWord: oxfordMatch.word.charAt(0).toUpperCase() + oxfordMatch.word.slice(1),
      ipa: `${oxfordMatch.word.toLowerCase()}`,
      pos: oxfordMatch.meaningsTr[0]?.includes("[f.]")
        ? "verb"
        : oxfordMatch.meaningsTr[0]?.includes("[s.]")
        ? "adjective"
        : oxfordMatch.meaningsTr[0]?.includes("[zf.]")
        ? "adverb"
        : "noun",
      cefr: oxfordMatch.level,
      rank: oxfordMatch.rank,
      meaningEn: oxfordMatch.definitionEn,
      meaningsTr: oxfordMatch.meaningsTr,
      morphology: analyzeMorphologyDeterministically(oxfordMatch.word),
      lexaContextTr: `Oxford ${oxfordMatch.level} (#${oxfordMatch.rank}) çekirdek kelimesi. Bu cümlede "${oxfordMatch.definitionTr}" nüansıyla kullanılmıştır.`,
      contextSentenceEn,
      hasCuratedLexa: false,
      examples: [{ en: contextSentenceEn, tr: contextSentenceTr }],
      ...urls,
    };
  }

  // 4. Öncelik: @raw-data 224 Phrasal Verb eşleşmesi
  const pvMatch = REAL_PHRASAL_VERBS.find((pv) =>
    pv.verb.toLowerCase().startsWith(cleaned + " ")
  );
  if (pvMatch) {
    const parts = pvMatch.verb.split(" ");
    return {
      cleanWord: cleaned,
      displayWord: pvMatch.verb,
      ipa: pvMatch.verb.toLowerCase(),
      pos: `phrasal verb (${pvMatch.group})`,
      cefr: pvMatch.level,
      rank: 1400 + pvMatch.groupNum * 35,
      meaningEn: `Idiomatic English phrasal verb from Group ${pvMatch.group}`,
      meaningsTr: [pvMatch.meaningTr],
      morphology: [
        { labelTr: "Kök (Root)", segment: parts[0], meaningTr: "Ana eylem fiili" },
        { labelTr: "Edat / Parçacık", segment: parts.slice(1).join(" "), meaningTr: "Anlamı dönüştüren phrasal parçacık" },
      ],
      lexaContextTr: `Lingozera 224 Phrasal Verb Envanteri (Grup ${pvMatch.group}): Cümle içinde "${pvMatch.meaningTr}" anlamı katıyor.`,
      contextSentenceEn,
      hasCuratedLexa: false,
      examples: [{ en: contextSentenceEn, tr: contextSentenceTr }],
      ...urls,
    };
  }

  // 5. Herhangi bir serbest kelimeye tıklandığında deterministik morfoloji & bağlam kartı
  return {
    cleanWord: cleaned,
    displayWord: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
    ipa: cleaned,
    pos: cleaned.endsWith("ly") ? "adverb" : cleaned.endsWith("ed") || cleaned.endsWith("ing") ? "verb / form" : "word",
    cefr: cleaned.length <= 5 ? "A1+" : cleaned.length <= 8 ? "B1" : "B2",
    rank: Math.min(4800, Math.max(120, cleaned.length * 320)),
    meaningEn: `Contextual story vocabulary item in "${contextSentenceEn}"`,
    meaningsTr: ["Bağlamsal hikâye kelimesi (Cümle çevirisine bakınız)"],
    morphology: analyzeMorphologyDeterministically(cleaned),
    lexaContextTr: `Lexa AI Bağlam Analizi: "${cleaned}" kelimesi bu cümlede "${contextSentenceTr}" anlam bütünlüğünü tamamlayan yapı taşı olarak görev yapıyor.`,
    contextSentenceEn,
    hasCuratedLexa: false,
    examples: [{ en: contextSentenceEn, tr: contextSentenceTr }],
    ...urls,
  };
}
