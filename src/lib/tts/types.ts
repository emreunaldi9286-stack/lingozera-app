import type { NarratorVoiceId } from "./voices";

export interface TimedChunk {
  text: string;
  start_ms: number;
  end_ms: number;
}

export interface TimedSentence {
  id: string;
  en: string;
  tr?: string;
  start_ms: number;
  end_ms: number;
  chunks: TimedChunk[];
}

export interface WordTiming {
  text: string;
  start_ms: number;
  end_ms: number;
}

export interface TtsSentenceInput {
  id: string;
  en: string;
  tr?: string;
  chunks: string[];
}

export interface TtsSynthesisInput {
  text: string;
  voiceId: NarratorVoiceId;
  sentences?: TtsSentenceInput[];
}

export interface TtsSynthesisOutput {
  provider: string;
  voiceId: NarratorVoiceId;
  audioBuffer: Buffer;
  mimeType: "audio/mpeg";
  durationMs: number;
  wordTimings: WordTiming[];
  sentences: TimedSentence[];
}

/**
 * Modüler TTS Sağlayıcı Arayüzü
 * Aktif sağlayıcı: "edge-neural" (0 TL Microsoft Edge Nöral TTS).
 * İleride gelir oluştuğunda ElevenLabs / Azure / OpenAI sağlayıcıları
 * aynı arayüzle tek satırda eklenebilir.
 */
export interface TtsProvider {
  readonly id: string;
  readonly labelTr: string;
  readonly costPerRequestTl: number;
  synthesize(input: TtsSynthesisInput): Promise<TtsSynthesisOutput>;
}

export interface TtsApiResponse {
  ok: boolean;
  provider: string;
  voiceId: NarratorVoiceId;
  cached: boolean;
  audioUrl: string;
  durationMs: number;
  wordTimings: WordTiming[];
  sentences: TimedSentence[];
  error?: string;
}
