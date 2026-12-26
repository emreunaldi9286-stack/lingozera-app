import { NextRequest, NextResponse } from "next/server";
import { synthesizeWithCache, type TtsSentenceInput } from "@/lib/tts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface TtsRequestBody {
  text?: string;
  voiceId?: string;
  sentences?: TtsSentenceInput[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TtsRequestBody;
    const rawSentences = Array.isArray(body.sentences)
      ? body.sentences
          .filter(
            (s) =>
              s &&
              typeof s.en === "string" &&
              s.en.trim().length > 0
          )
          .slice(0, 40)
          .map((s, idx) => ({
            id: typeof s.id === "string" && s.id ? s.id : `s-${idx + 1}`,
            en: s.en.trim(),
            tr: typeof s.tr === "string" ? s.tr : undefined,
            chunks:
              Array.isArray(s.chunks) && s.chunks.length > 0
                ? s.chunks.map((c) => String(c).trim()).filter(Boolean)
                : [s.en.trim()],
          }))
      : undefined;

    const text =
      typeof body.text === "string" && body.text.trim().length > 0
        ? body.text.trim()
        : rawSentences?.map((s) => s.en).join(" ") || "";

    if (!text) {
      return NextResponse.json(
        { ok: false, error: "Seslendirilecek metin boş olamaz." },
        { status: 400 }
      );
    }

    if (text.length > 4500) {
      return NextResponse.json(
        { ok: false, error: "Tek seferde en fazla 4500 karakter seslendirilebilir." },
        { status: 400 }
      );
    }

    const result = await synthesizeWithCache({
      text,
      voiceId: body.voiceId,
      sentences: rawSentences,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    console.error("[api/tts] Seslendirme hatası:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Stüdyo seslendirme servisi şu an geçici olarak yoğun. Lütfen tekrar deneyin.",
      },
      { status: 503 }
    );
  }
}
