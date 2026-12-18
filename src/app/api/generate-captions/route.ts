import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import { CaptionSegment } from "@/lib/types";
import { isVoiceoverFilename, voiceoverStore } from "@/lib/voiceover";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const audioUrl = body?.audioUrl;
    const prefix = "/api/voiceover/";
    const filename = typeof audioUrl === "string" && audioUrl.startsWith(prefix)
      ? audioUrl.slice(prefix.length)
      : "";

    if (!isVoiceoverFilename(filename)) {
      return NextResponse.json({ error: "A generated voiceover URL is required" }, { status: 400 });
    }

    const audio = await voiceoverStore().get(filename, { type: "arrayBuffer" });
    if (!audio) {
      return NextResponse.json({ error: "Voiceover not found" }, { status: 404 });
    }

    const transcription = (await groq.audio.transcriptions.create({
      file: new File([audio], filename, { type: "audio/wav" }),
      model: MODELS.whisper,
      temperature: 0,
      response_format: "verbose_json",
      timestamp_granularities: ["segment"],
    }, { timeout: 45_000, maxRetries: 0 })) as {
      text: string;
      duration?: number;
      segments?: CaptionSegment[];
    };

    // Map segments
    const captions: CaptionSegment[] = [];

    if (transcription.segments && Array.isArray(transcription.segments)) {
      for (const seg of transcription.segments) {
        captions.push({
          start: seg.start,
          end: seg.end,
          text: (seg.text || "").trim(),
        });
      }
    } else if (transcription.text) {
      // Fallback single caption
      captions.push({
        start: 0,
        end: transcription.duration || 30,
        text: transcription.text,
      });
    }

    return NextResponse.json({
      text: transcription.text || "",
      captions,
      duration: transcription.duration || 0,
    });
  } catch (error) {
    console.error("Captions error:", error instanceof Error ? error.name : "Unknown error");
    return NextResponse.json(
      { error: "Could not generate captions. Try again shortly." },
      { status: 502 }
    );
  }
}
