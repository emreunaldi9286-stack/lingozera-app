"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShowcaseBook, StoryPage } from "@/data/booksAndDictionary";
import type { TimedSentence, TtsApiResponse } from "@/lib/tts/types";
import {
  DEFAULT_NARRATOR_VOICE_ID,
  type NarratorVoiceId,
} from "@/lib/tts/voices";
import { speakWithBestBrowserVoice } from "@/lib/tts/browserSpeech";

export type AudioEngineMode = "neural" | "browser" | "loading";

interface ResolvedPageAudio {
  key: string;
  audioUrl: string;
  durationMs: number;
  sentences: TimedSentence[];
  voiceId: NarratorVoiceId;
  provider: string;
}

interface UseNeuralAudioPlayerParams {
  activeBook: ShowcaseBook;
  currentPageIndex: number;
  setCurrentPageIndex: React.Dispatch<React.SetStateAction<number>>;
  currentSentenceIndex: number;
  setCurrentSentenceIndex: React.Dispatch<React.SetStateAction<number>>;
  currentChunkIndex: number;
  setCurrentChunkIndex: React.Dispatch<React.SetStateAction<number>>;
  isPlayingAudio: boolean;
  setIsPlayingAudio: React.Dispatch<React.SetStateAction<boolean>>;
  playbackSpeed: number;
  isMuted: boolean;
  autoPageTurn: boolean;
  loopSentence: boolean;
  autoPauseSentence: boolean;
  onListeningSecondsAccumulate: (deltaSec: number) => void;
  onFlushProgress: () => void;
  onFallbackNotice?: (msg: string) => void;
}

const PITCH_SAFE = (audio: HTMLAudioElement, rate: number) => {
  audio.playbackRate = Math.min(2.0, Math.max(0.75, rate));
  audio.preservesPitch = true;
  const legacy = audio as HTMLAudioElement & {
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  legacy.mozPreservesPitch = true;
  legacy.webkitPreservesPitch = true;
};

function buildPreRenderedFromPage(
  book: ShowcaseBook,
  page: StoryPage,
  requestedVoice: NarratorVoiceId
): ResolvedPageAudio | null {
  if (!page.audioUrl) return null;
  const pageVoice = page.audioVoiceId || DEFAULT_NARRATOR_VOICE_ID;
  if (pageVoice !== requestedVoice) return null;

  const hasAllTimings =
    page.sentences.length > 0 &&
    page.sentences.every(
      (s) =>
        Array.isArray(s.chunkTimings) &&
        s.chunkTimings.length === s.chunks.length &&
        s.chunkTimings.length > 0
    );
  if (!hasAllTimings) return null;

  const sentences: TimedSentence[] = page.sentences.map((s) => {
    const timedChunks = s.chunkTimings!.map((ct) => ({
      text: ct.text,
      start_ms: ct.startMs,
      end_ms: ct.endMs,
    }));
    return {
      id: s.id,
      en: s.en,
      tr: s.tr,
      start_ms: s.startMs ?? timedChunks[0]?.start_ms ?? 0,
      end_ms: s.endMs ?? timedChunks[timedChunks.length - 1]?.end_ms ?? 0,
      chunks: timedChunks,
    };
  });

  const lastEnd = sentences[sentences.length - 1]?.end_ms ?? 0;
  return {
    key: `${book.id}:p${page.pageNumber}:${requestedVoice}`,
    audioUrl: page.audioUrl,
    durationMs: Math.max(page.audioDurationMs || 0, lastEnd),
    sentences,
    voiceId: requestedVoice,
    provider: "edge-neural-prerendered",
  };
}

function locatePositionAtMs(
  sentences: TimedSentence[],
  ms: number
): { sIdx: number; cIdx: number } {
  const probe = ms + 35; // 35ms görsel öngörü: fosfor tam heceyle kilitlenir
  let bestS = 0;
  let bestC = 0;
  for (let s = 0; s < sentences.length; s++) {
    const sent = sentences[s];
    if (probe >= sent.start_ms) {
      bestS = s;
      bestC = 0;
      for (let c = 0; c < sent.chunks.length; c++) {
        if (probe >= sent.chunks[c].start_ms) {
          bestC = c;
        }
      }
    }
  }
  return { sIdx: bestS, cIdx: bestC };
}

export function useNeuralAudioPlayer({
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
  onListeningSecondsAccumulate,
  onFlushProgress,
  onFallbackNotice,
}: UseNeuralAudioPlayerParams) {
  const [narratorVoice, setNarratorVoiceState] = useState<NarratorVoiceId>(
    DEFAULT_NARRATOR_VOICE_ID
  );
  const [audioEngineMode, setAudioEngineMode] =
    useState<AudioEngineMode>("neural");
  const [audioCurrentMs, setAudioCurrentMs] = useState<number>(0);
  const [audioDurationMs, setAudioDurationMs] = useState<number>(0);
  const [audioEnergyLevel, setAudioEnergyLevel] = useState<number>(0);
  const [audioEnergyBins, setAudioEnergyBins] = useState<number[]>([]);

  // Yerel depolamadan tercih edilen anlatıcıyı yükle
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("lingozera_narrator_voice");
    if (
      saved === "andrew-us" ||
      saved === "ava-us" ||
      saved === "sonia-uk" ||
      saved === "aria-us"
    ) {
      setNarratorVoiceState(saved);
    }
  }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const pageAudioCacheRef = useRef<Map<string, ResolvedPageAudio>>(new Map());
  const activeResolvedRef = useRef<ResolvedPageAudio | null>(null);
  const abortCtrlRef = useRef<AbortController | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Anlık referanslar (RAF döngüsü içinde en güncel durumu okumak için)
  const isPlayingRef = useRef(isPlayingAudio);
  isPlayingRef.current = isPlayingAudio;
  const playbackSpeedRef = useRef(playbackSpeed);
  playbackSpeedRef.current = playbackSpeed;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const autoPageTurnRef = useRef(autoPageTurn);
  autoPageTurnRef.current = autoPageTurn;
  const loopSentenceRef = useRef(loopSentence);
  loopSentenceRef.current = loopSentence;
  const autoPauseSentenceRef = useRef(autoPauseSentence);
  autoPauseSentenceRef.current = autoPauseSentence;
  const currentPageIndexRef = useRef(currentPageIndex);
  currentPageIndexRef.current = currentPageIndex;
  const currentSentenceIndexRef = useRef(currentSentenceIndex);
  currentSentenceIndexRef.current = currentSentenceIndex;
  const currentChunkIndexRef = useRef(currentChunkIndex);
  currentChunkIndexRef.current = currentChunkIndex;
  const activeBookRef = useRef(activeBook);
  activeBookRef.current = activeBook;
  const narratorVoiceRef = useRef(narratorVoice);
  narratorVoiceRef.current = narratorVoice;

  const anchorSentenceRef = useRef<number>(0);
  const pendingAutoPauseNextRef = useRef<boolean>(false);
  const preservedResumeTimeRef = useRef<number | null>(null);
  const listeningRemainderRef = useRef<number>(0);
  const lastFrameTsRef = useRef<number>(0);
  const lastUiSyncTsRef = useRef<number>(0);
  const forcedBrowserFallbackRef = useRef<boolean>(false);

  const isPersonalUpload = activeBook.id.startsWith("upload-");
  const currentPage =
    activeBook.pages[currentPageIndex] || activeBook.pages[0];

  // Tek seferlik <audio> elemanı oluştur
  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "auto";
      el.crossOrigin = "anonymous";
      PITCH_SAFE(el, playbackSpeedRef.current);
      el.muted = isMutedRef.current;
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  // Web Audio API AnalyserNode (Ekran 8 canlı ses enerjisi dalgası için)
  const ensureAnalyser = useCallback((el: HTMLAudioElement) => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => {});
      }
      if (!sourceNodeRef.current) {
        const src = audioCtxRef.current.createMediaElementSource(el);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;
        src.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        sourceNodeRef.current = src;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(
          new ArrayBuffer(analyser.frequencyBinCount)
        );
      }
    } catch {
      // Analyser kısıtlı ortamlarda <audio> çalmaya sessizce devam eder
    }
  }, []);

  const stopRafLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    setAudioEnergyLevel(0);
    setAudioEnergyBins([]);
  }, []);

  // Sayfa veya kitap değişince ön-hazırlanmış süre/mod bilgisini hemen yansıt
  useEffect(() => {
    forcedBrowserFallbackRef.current = false;
    pendingAutoPauseNextRef.current = false;
    preservedResumeTimeRef.current = null;

    if (isPersonalUpload) {
      setAudioEngineMode("browser");
      setAudioCurrentMs(0);
      setAudioDurationMs(
        Math.max(
          4000,
          (currentPage?.sentences.length || 1) * 4500
        )
      );
      activeResolvedRef.current = null;
      return;
    }

    const pre = currentPage
      ? buildPreRenderedFromPage(activeBook, currentPage, narratorVoice)
      : null;
    const cacheKey = currentPage
      ? `${activeBook.id}:p${currentPage.pageNumber}:${narratorVoice}`
      : "";
    const cached = pre || pageAudioCacheRef.current.get(cacheKey) || null;

    if (cached) {
      activeResolvedRef.current = cached;
      setAudioEngineMode("neural");
      setAudioDurationMs(cached.durationMs);
      const startSent = cached.sentences[currentSentenceIndexRef.current];
      setAudioCurrentMs(startSent?.start_ms ?? 0);
    } else {
      activeResolvedRef.current = null;
      setAudioEngineMode("neural");
      setAudioCurrentMs(0);
      setAudioDurationMs(
        currentPage?.audioDurationMs ||
          Math.max(5000, (currentPage?.sentences.length || 1) * 4200)
      );
    }
  }, [activeBook, currentPage, isPersonalUpload, narratorVoice]);

  // Hız ve sessiz ayarlarını canlı <audio> elemanına anında uygula
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    PITCH_SAFE(el, playbackSpeed);
  }, [playbackSpeed]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted]);

  // Sayfa sesini çözümle (Önce hazır vitrin MP3 -> istemci önbelleği -> /api/tts)
  const resolveCurrentPageAudio = useCallback(
    async (
      book: ShowcaseBook,
      page: StoryPage,
      voice: NarratorVoiceId
    ): Promise<ResolvedPageAudio | null> => {
      const pre = buildPreRenderedFromPage(book, page, voice);
      if (pre) {
        pageAudioCacheRef.current.set(pre.key, pre);
        return pre;
      }

      const key = `${book.id}:p${page.pageNumber}:${voice}`;
      const hit = pageAudioCacheRef.current.get(key);
      if (hit) return hit;

      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
      }
      const controller = new AbortController();
      abortCtrlRef.current = controller;

      setAudioEngineMode("loading");

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            voiceId: voice,
            sentences: page.sentences.map((s) => ({
              id: s.id,
              en: s.en,
              tr: s.tr,
              chunks: s.chunks,
            })),
          }),
        });

        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }

        const data = (await res.json()) as TtsApiResponse;
        if (!data.ok || !data.audioUrl) {
          throw new Error(data.error || "TTS yanıtı geçersiz");
        }

        const resolved: ResolvedPageAudio = {
          key,
          audioUrl: data.audioUrl,
          durationMs: data.durationMs,
          sentences: data.sentences,
          voiceId: voice,
          provider: data.provider,
        };
        pageAudioCacheRef.current.set(key, resolved);
        return resolved;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          return null;
        }
        return null;
      }
    },
    []
  );

  // =========================================================================
  // GERÇEK <audio> OYNATMA + requestAnimationFrame MİLİSANİYELİK ÖBEK KİLİDİ
  // =========================================================================
  const startRafSync = useCallback(
    (el: HTMLAudioElement, resolved: ResolvedPageAudio) => {
      stopRafLoop();
      lastFrameTsRef.current = performance.now();
      lastUiSyncTsRef.current = 0;

      const tick = (nowTs: number) => {
        if (!isPlayingRef.current || el.paused || el.ended) {
          stopRafLoop();
          return;
        }

        // Dinleme süresini gerçek saniye olarak biriktir (300 saatlik bar)
        const dtSec = Math.min(
          0.25,
          Math.max(0, (nowTs - lastFrameTsRef.current) / 1000)
        );
        lastFrameTsRef.current = nowTs;
        listeningRemainderRef.current += dtSec;
        if (listeningRemainderRef.current >= 1) {
          const whole = Math.floor(listeningRemainderRef.current);
          listeningRemainderRef.current -= whole;
          onListeningSecondsAccumulate(whole);
        }

        const currentMs = Math.round(el.currentTime * 1000);
        const realDurationMs =
          Number.isFinite(el.duration) && el.duration > 0
            ? Math.round(el.duration * 1000)
            : resolved.durationMs;

        // 1. Mevcut cümleyi tekrarla (Loop) kontrolü
        if (loopSentenceRef.current) {
          const anchorSent = resolved.sentences[anchorSentenceRef.current];
          if (anchorSent && currentMs >= anchorSent.end_ms - 15) {
            el.currentTime = anchorSent.start_ms / 1000;
            if (currentChunkIndexRef.current !== 0) {
              currentChunkIndexRef.current = 0;
              setCurrentChunkIndex(0);
            }
            rafIdRef.current = window.requestAnimationFrame(tick);
            return;
          }
        }

        // 2. Cümle sonu Auto-Pause kontrolü
        if (autoPauseSentenceRef.current && !loopSentenceRef.current) {
          const anchorSent = resolved.sentences[anchorSentenceRef.current];
          if (anchorSent && currentMs >= anchorSent.end_ms - 15) {
            el.pause();
            pendingAutoPauseNextRef.current = true;
            setAudioCurrentMs(anchorSent.end_ms);
            setIsPlayingAudio(false);
            onFlushProgress();
            stopRafLoop();
            return;
          }
        }

        // 3. Milisaniyelik cümle & öbek fosforunu güncelle
        const { sIdx, cIdx } = locatePositionAtMs(resolved.sentences, currentMs);
        if (sIdx !== currentSentenceIndexRef.current) {
          currentSentenceIndexRef.current = sIdx;
          anchorSentenceRef.current = sIdx;
          setCurrentSentenceIndex(sIdx);
        }
        if (cIdx !== currentChunkIndexRef.current) {
          currentChunkIndexRef.current = cIdx;
          setCurrentChunkIndex(cIdx);
        }

        // 4. Ekran 8 canlı zaman göstergesi & gerçek ses enerjisi (yaklaşık 18 fps)
        if (nowTs - lastUiSyncTsRef.current >= 55) {
          lastUiSyncTsRef.current = nowTs;
          setAudioCurrentMs(currentMs);
          if (realDurationMs > 0) {
            setAudioDurationMs(realDurationMs);
          }

          if (analyserRef.current && freqDataRef.current) {
            analyserRef.current.getByteFrequencyData(freqDataRef.current);
            const buf = freqDataRef.current;
            let sum = 0;
            const bins: number[] = [];
            const take = Math.min(24, buf.length);
            for (let i = 0; i < take; i++) {
              const norm = buf[i] / 255;
              sum += norm;
              bins.push(norm);
            }
            setAudioEnergyLevel(take > 0 ? sum / take : 0);
            setAudioEnergyBins(bins);
          }
        }

        rafIdRef.current = window.requestAnimationFrame(tick);
      };

      rafIdRef.current = window.requestAnimationFrame(tick);
    },
    [
      onFlushProgress,
      onListeningSecondsAccumulate,
      setCurrentChunkIndex,
      setCurrentSentenceIndex,
      setIsPlayingAudio,
      stopRafLoop,
    ]
  );

  // Ana Nöral <audio> yaşam döngüsü
  useEffect(() => {
    const el = audioRef.current;

    if (!isPlayingAudio) {
      stopRafLoop();
      if (el && !el.paused) {
        el.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    // Kişisel yüklemeler (upload-*) veya geçici çevrimdışı yedekleme: Tarayıcı sesi motoru devralır
    if (isPersonalUpload || forcedBrowserFallbackRef.current) {
      setAudioEngineMode("browser");
      return;
    }

    const page = activeBook.pages[currentPageIndex];
    if (!page) return;

    let cancelled = false;

    const runNeuralPlayback = async () => {
      const resolved = await resolveCurrentPageAudio(
        activeBook,
        page,
        narratorVoice
      );
      if (cancelled) return;

      if (!resolved) {
        // Nöral TTS geçici ulaşılamazsa çökmeden en doğal tarayıcı sesine düş
        forcedBrowserFallbackRef.current = true;
        setAudioEngineMode("browser");
        onFallbackNotice?.(
          "Stüdyo Nöral ses sunucusuna şu an ulaşılamadı; cihazdaki doğal tarayıcı sesiyle devam ediliyor."
        );
        return;
      }

      activeResolvedRef.current = resolved;
      setAudioEngineMode("neural");
      setAudioDurationMs(resolved.durationMs);

      const audioEl = ensureAudioElement();
      if (!audioEl) return;

      ensureAnalyser(audioEl);
      PITCH_SAFE(audioEl, playbackSpeedRef.current);
      audioEl.muted = isMutedRef.current;

      // Auto-Pause sonrası tekrar Oynat'a basıldıysa bir sonraki cümleye geç
      let targetSentenceIdx = currentSentenceIndexRef.current;
      let targetChunkIdx = currentChunkIndexRef.current;

      if (pendingAutoPauseNextRef.current) {
        pendingAutoPauseNextRef.current = false;
        if (targetSentenceIdx < resolved.sentences.length - 1) {
          targetSentenceIdx += 1;
          targetChunkIdx = 0;
          currentSentenceIndexRef.current = targetSentenceIdx;
          currentChunkIndexRef.current = 0;
          setCurrentSentenceIndex(targetSentenceIdx);
          setCurrentChunkIndex(0);
        } else if (
          autoPageTurnRef.current &&
          currentPageIndexRef.current < activeBookRef.current.pages.length - 1
        ) {
          setCurrentPageIndex((p) => p + 1);
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
          return;
        } else {
          targetSentenceIdx = 0;
          targetChunkIdx = 0;
          currentSentenceIndexRef.current = 0;
          currentChunkIndexRef.current = 0;
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
        }
      }

      anchorSentenceRef.current = targetSentenceIdx;

      const sameSource = audioEl.dataset.audioKey === resolved.key;
      if (!sameSource) {
        audioEl.dataset.audioKey = resolved.key;
        audioEl.src = resolved.audioUrl;
        audioEl.load();
      }

      // Hedef başlangıç milisaniyesini belirle
      let seekSec: number | null = null;
      if (preservedResumeTimeRef.current !== null && sameSource) {
        seekSec = preservedResumeTimeRef.current;
        preservedResumeTimeRef.current = null;
      } else {
        const targetSent = resolved.sentences[targetSentenceIdx];
        const targetChunk = targetSent?.chunks[targetChunkIdx];
        const desiredMs = targetChunk?.start_ms ?? targetSent?.start_ms ?? 0;

        // Eğer aynı kaynakta kullanıcı sadece duraklat/devam yaptıysa ve aynı cümle/öbekteyse tam kaldığı milisaniyeden devam et
        const currentPos = locatePositionAtMs(
          resolved.sentences,
          Math.round(audioEl.currentTime * 1000)
        );
        const alreadyInPlace =
          sameSource &&
          !audioEl.ended &&
          audioEl.currentTime > 0.02 &&
          currentPos.sIdx === targetSentenceIdx &&
          currentPos.cIdx === targetChunkIdx;

        if (!alreadyInPlace) {
          seekSec = desiredMs / 1000;
        }
      }

      const startPlay = async () => {
        if (cancelled) return;
        if (seekSec !== null && Number.isFinite(seekSec)) {
          try {
            audioEl.currentTime = Math.max(0, seekSec);
            setAudioCurrentMs(Math.round(seekSec * 1000));
          } catch {
            // metadata bekleniyorsa loadedmetadata içinde tekrar ayarlanır
          }
        }
        PITCH_SAFE(audioEl, playbackSpeedRef.current);
        try {
          await audioEl.play();
          if (!cancelled) {
            startRafSync(audioEl, resolved);
          }
        } catch {
          if (!cancelled) {
            setIsPlayingAudio(false);
          }
        }
      };

      audioEl.onended = () => {
        stopRafLoop();
        if (loopSentenceRef.current) {
          const anchor = resolved.sentences[anchorSentenceRef.current];
          audioEl.currentTime = (anchor?.start_ms ?? 0) / 1000;
          void audioEl.play().then(() => startRafSync(audioEl, resolved));
          return;
        }
        if (
          autoPageTurnRef.current &&
          currentPageIndexRef.current < activeBookRef.current.pages.length - 1
        ) {
          setCurrentPageIndex((p) => p + 1);
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
        } else {
          setIsPlayingAudio(false);
          onFlushProgress();
        }
      };

      if (audioEl.readyState >= 1) {
        void startPlay();
      } else {
        const onMeta = () => {
          audioEl.removeEventListener("loadedmetadata", onMeta);
          void startPlay();
        };
        audioEl.addEventListener("loadedmetadata", onMeta, { once: true });
      }
    };

    void runNeuralPlayback();

    return () => {
      cancelled = true;
    };
  }, [
    isPlayingAudio,
    isPersonalUpload,
    activeBook,
    currentPageIndex,
    narratorVoice,
    ensureAudioElement,
    ensureAnalyser,
    onFallbackNotice,
    onFlushProgress,
    resolveCurrentPageAudio,
    setCurrentChunkIndex,
    setCurrentPageIndex,
    setCurrentSentenceIndex,
    setIsPlayingAudio,
    startRafSync,
    stopRafLoop,
  ]);

  // =========================================================================
  // YEDEK & KİŞİSEL YÜKLEME (0 TL TARAYICI SESİ) ZAMANLAYICI MOTORU
  // =========================================================================
  useEffect(() => {
    if (!isPlayingAudio) return;
    if (!isPersonalUpload && !forcedBrowserFallbackRef.current) return;

    const page = activeBook.pages[currentPageIndex];
    if (!page) return;
    const sentence = page.sentences[currentSentenceIndex];
    if (!sentence) return;

    if (!isMuted && currentChunkIndex === 0) {
      speakWithBestBrowserVoice(
        sentence.en,
        playbackSpeed,
        narratorVoice === "sonia-uk" ? "uk" : "us"
      );
    }

    const currentChunkText = sentence.chunks[currentChunkIndex] || "";
    const wordCount = Math.max(2, currentChunkText.split(/\s+/).length);
    const intervalMs = Math.max(
      420,
      Math.round((wordCount * 430) / playbackSpeed)
    );

    const timer = window.setTimeout(() => {
      const addSec = Math.max(1, Math.round(intervalMs / 1000));
      onListeningSecondsAccumulate(addSec);

      if (currentChunkIndex < sentence.chunks.length - 1) {
        setCurrentChunkIndex((c) => c + 1);
      } else {
        if (loopSentence) {
          setCurrentChunkIndex(0);
          return;
        }
        if (autoPauseSentence) {
          setIsPlayingAudio(false);
          onFlushProgress();
          return;
        }
        if (currentSentenceIndex < page.sentences.length - 1) {
          setCurrentSentenceIndex((s) => s + 1);
          setCurrentChunkIndex(0);
        } else if (
          autoPageTurn &&
          currentPageIndex < activeBook.pages.length - 1
        ) {
          setCurrentPageIndex((p) => p + 1);
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
        } else {
          setIsPlayingAudio(false);
          onFlushProgress();
        }
      }
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [
    isPlayingAudio,
    isPersonalUpload,
    activeBook,
    currentPageIndex,
    currentSentenceIndex,
    currentChunkIndex,
    playbackSpeed,
    isMuted,
    loopSentence,
    autoPauseSentence,
    autoPageTurn,
    narratorVoice,
    onFlushProgress,
    onListeningSecondsAccumulate,
    setCurrentChunkIndex,
    setCurrentPageIndex,
    setCurrentSentenceIndex,
    setIsPlayingAudio,
  ]);

  // Bileşen ayrılırken temizle
  useEffect(() => {
    return () => {
      stopRafLoop();
      if (abortCtrlRef.current) abortCtrlRef.current.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, [stopRafLoop]);

  // =========================================================================
  // DIŞA AÇILAN KONTROLLER (SEEK, CÜMLE ATLA, ANLATICI DEĞİŞTİR, BREEZE DURAKLAT)
  // =========================================================================
  const setNarratorVoice = useCallback((nextVoice: NarratorVoiceId) => {
    forcedBrowserFallbackRef.current = false;
    preservedResumeTimeRef.current = null;
    setNarratorVoiceState(nextVoice);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("lingozera_narrator_voice", nextVoice);
    }
  }, []);

  const seekAudioToMs = useCallback(
    (targetMs: number) => {
      const resolved = activeResolvedRef.current;
      const el = audioRef.current;
      const maxMs = Math.max(
        audioDurationMs,
        resolved?.durationMs || 0,
        1000
      );
      const clampedMs = Math.max(0, Math.min(maxMs, Math.round(targetMs)));
      pendingAutoPauseNextRef.current = false;

      if (resolved) {
        const { sIdx, cIdx } = locatePositionAtMs(resolved.sentences, clampedMs);
        anchorSentenceRef.current = sIdx;
        currentSentenceIndexRef.current = sIdx;
        currentChunkIndexRef.current = cIdx;
        setCurrentSentenceIndex(sIdx);
        setCurrentChunkIndex(cIdx);
      }

      setAudioCurrentMs(clampedMs);
      if (el && resolved && el.dataset.audioKey === resolved.key) {
        try {
          el.currentTime = clampedMs / 1000;
        } catch {
          // ignore
        }
      }
    },
    [audioDurationMs, setCurrentChunkIndex, setCurrentSentenceIndex]
  );

  const seekAudioBySeconds = useCallback(
    (deltaSec: number) => {
      const resolved = activeResolvedRef.current;
      const el = audioRef.current;
      if (resolved && !isPersonalUpload && !forcedBrowserFallbackRef.current) {
        const baseMs =
          el && el.dataset.audioKey === resolved.key
            ? Math.round(el.currentTime * 1000)
            : audioCurrentMs;
        const targetMs = baseMs + deltaSec * 1000;
        const maxMs = Math.max(resolved.durationMs, audioDurationMs);

        if (targetMs < 0 && currentPageIndexRef.current > 0) {
          setCurrentPageIndex((p) => p - 1);
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
          return;
        }
        if (
          targetMs > maxMs &&
          currentPageIndexRef.current < activeBookRef.current.pages.length - 1
        ) {
          setCurrentPageIndex((p) => p + 1);
          setCurrentSentenceIndex(0);
          setCurrentChunkIndex(0);
          return;
        }
        seekAudioToMs(targetMs);
        return;
      }

      // Tarayıcı sesi modunda cümle bazlı ileri/geri
      const page = activeBookRef.current.pages[currentPageIndexRef.current];
      if (!page) return;
      const step = deltaSec < 0 ? -1 : 1;
      const nextS = Math.min(
        page.sentences.length - 1,
        Math.max(0, currentSentenceIndexRef.current + step)
      );
      setCurrentSentenceIndex(nextS);
      setCurrentChunkIndex(0);
    },
    [
      audioCurrentMs,
      audioDurationMs,
      isPersonalUpload,
      seekAudioToMs,
      setCurrentChunkIndex,
      setCurrentPageIndex,
      setCurrentSentenceIndex,
    ]
  );

  const jumpToSentenceAndChunk = useCallback(
    (sIdx: number, cIdx = 0) => {
      pendingAutoPauseNextRef.current = false;
      preservedResumeTimeRef.current = null;
      anchorSentenceRef.current = sIdx;
      currentSentenceIndexRef.current = sIdx;
      currentChunkIndexRef.current = cIdx;
      setCurrentSentenceIndex(sIdx);
      setCurrentChunkIndex(cIdx);

      const resolved = activeResolvedRef.current;
      const el = audioRef.current;
      if (resolved && !isPersonalUpload && !forcedBrowserFallbackRef.current) {
        const sent = resolved.sentences[sIdx];
        const ch = sent?.chunks[cIdx];
        const targetMs = ch?.start_ms ?? sent?.start_ms ?? 0;
        setAudioCurrentMs(targetMs);
        if (el && el.dataset.audioKey === resolved.key) {
          try {
            el.currentTime = targetMs / 1000;
          } catch {
            // ignore
          }
        }
      }
    },
    [isPersonalUpload, setCurrentChunkIndex, setCurrentSentenceIndex]
  );

  const pausePreservingPosition = useCallback(() => {
    const el = audioRef.current;
    if (el && !el.paused) {
      preservedResumeTimeRef.current = el.currentTime;
      el.pause();
    }
    stopRafLoop();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [stopRafLoop]);

  return {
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
  };
}
