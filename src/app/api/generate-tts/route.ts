import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import {
  joinWav,
  MAX_INLINE_AUDIO_BYTES,
  splitNarration,
} from "@/lib/voiceover";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let stage = "speech request";
  try {
    const body = await req.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    if (text.length > 1200) {
      return NextResponse.json({ error: "Voiceover text must be 1,200 characters or less" }, { status: 400 });
    }

    const audio = await Promise.all(splitNarration(text).map(async (input) => {
      const response = await groq.audio.speech.create({
        model: MODELS.tts,
        voice: "hannah",
        response_format: "wav",
        input,
      }, { timeout: 45_000, maxRetries: 0 });
      return response.arrayBuffer();
    }));

    stage = "WAV processing";
    const wav = joinWav(audio);
    if (wav.byteLength > MAX_INLINE_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "The generated voiceover is too large to deliver. Try a shorter story." },
        { status: 413 }
      );
    }

    const audioUrl = `data:audio/wav;base64,${Buffer.from(wav).toString("base64")}`;
    return NextResponse.json({ audioUrl });
  } catch (error) {
    const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined;
    console.error("Voiceover failed:", stage, status ?? (error instanceof Error ? error.name : "Unknown error"));
    if (status === 429) {
      return NextResponse.json({ error: "The speech service is busy. Try again shortly." }, { status: 429 });
    }
    const message = stage === "WAV processing"
      ? "The speech service returned unreadable audio. Try again shortly."
      : "The speech service could not generate the voiceover. Try again shortly.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
