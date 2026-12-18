import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import { randomUUID } from "node:crypto";
import { joinWav, splitNarration, voiceoverStore } from "@/lib/voiceover";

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
    stage = "audio storage";
    const filename = `speech-${randomUUID()}.wav`;
    await voiceoverStore().set(filename, wav);

    return NextResponse.json({ audioUrl: `/api/voiceover/${filename}`, filename });
  } catch (error) {
    const status = typeof error === "object" && error !== null && "status" in error ? error.status : undefined;
    console.error("Voiceover failed:", stage, status ?? (error instanceof Error ? error.name : "Unknown error"));
    if (status === 429) {
      return NextResponse.json({ error: "The speech service is busy. Try again shortly." }, { status: 429 });
    }
    const message = stage === "audio storage"
      ? "The voiceover was generated but could not be saved. Try again shortly."
      : stage === "WAV processing"
        ? "The speech service returned unreadable audio. Try again shortly."
        : "The speech service could not generate the voiceover. Try again shortly.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
