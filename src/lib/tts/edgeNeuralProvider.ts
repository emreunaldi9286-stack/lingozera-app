import { EdgeTTS } from "@andresaya/edge-tts";
import {
  alignWordTimingsToSentences,
  buildDefaultSentencesFromText,
} from "./timingAligner";
import type {
  TtsProvider,
  TtsSynthesisInput,
  TtsSynthesisOutput,
  WordTiming,
} from "./types";
import { resolveNarratorVoice } from "./voices";

const OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3" as const;

export class EdgeNeuralTtsProvider implements TtsProvider {
  readonly id = "edge-neural";
  readonly labelTr = "Stüdyo Nöral Ses (0 TL)";
  readonly costPerRequestTl = 0;

  async synthesize(input: TtsSynthesisInput): Promise<TtsSynthesisOutput> {
    const voiceOption = resolveNarratorVoice(input.voiceId);
    const sentencesInput =
      input.sentences && input.sentences.length > 0
        ? input.sentences
        : buildDefaultSentencesFromText(input.text);

    const fullText =
      sentencesInput.length > 0
        ? sentencesInput.map((s) => s.en.trim()).join(" ")
        : input.text.trim();

    if (!fullText) {
      throw new Error("Seslendirilecek metin boş olamaz.");
    }

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const tts = new EdgeTTS({ timeout: 20000 });
        const result = await tts.generate(fullText, voiceOption.edgeVoiceName, {
          outputFormat: OUTPUT_FORMAT,
          timeout: 20000,
        });

        const audioBuffer = Buffer.isBuffer(result.audio)
          ? result.audio
          : Buffer.from(result.audio);

        if (!audioBuffer || audioBuffer.length === 0) {
          throw new Error("Nöral TTS boş ses verisi döndürdü.");
        }

        // Edge TTS WordBoundary değerleri 100 nanosaniye birimindedir -> 10.000'e bölünerek ms elde edilir
        const wordTimings: WordTiming[] = (result.wordBoundaries || []).map(
          (wb) => {
            const startMs = Math.round((wb.offset || 0) / 10000);
            const durMs = Math.round((wb.duration || 0) / 10000);
            return {
              text: wb.text,
              start_ms: startMs,
              end_ms: startMs + Math.max(40, durMs),
            };
          }
        );

        const lastWordEnd =
          wordTimings.length > 0
            ? wordTimings[wordTimings.length - 1].end_ms
            : 0;
        const durationMs = Math.max(
          Math.round((result.duration || 0) * 1000),
          lastWordEnd
        );

        const sentences = alignWordTimingsToSentences(
          wordTimings,
          sentencesInput,
          durationMs
        );

        return {
          provider: this.id,
          voiceId: voiceOption.id,
          audioBuffer,
          mimeType: "audio/mpeg",
          durationMs,
          wordTimings,
          sentences,
        };
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isRateLimit = msg.includes("429");
        if (attempt < 2) {
          await new Promise((r) =>
            setTimeout(r, isRateLimit ? 1500 * (attempt + 1) : 450)
          );
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Nöral TTS bağlantısı kurulamadı.");
  }
}
