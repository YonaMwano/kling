import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import { readFile } from "fs/promises";
import path from "path";
import { CaptionSegment } from "@/lib/types";

export const maxDuration = 60;

interface VerboseTranscription {
  text?: string;
  duration?: number;
  segments?: Array<{
    start: number;
    end: number;
    text: string;
  }>;
}

export async function POST(req: NextRequest) {
  try {
    const { audioUrl } = await req.json();

    if (!audioUrl || typeof audioUrl !== "string") {
      return NextResponse.json({ error: "audioUrl is required" }, { status: 400 });
    }

    // Resolve local file path from /audio/...
    const filename = audioUrl.replace(/^\/audio\//, "");
    const filePath = path.join(process.cwd(), "public", "audio", filename);

    const fileBuffer = await readFile(filePath);

    const transcription = (await groq.audio.transcriptions.create({
      file: new File([fileBuffer], filename, { type: "audio/wav" }),
      model: MODELS.whisper,
      temperature: 0,
      response_format: "verbose_json",
    })) as unknown as VerboseTranscription;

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
  } catch (error: any) {
    console.error("Captions error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate captions" },
      { status: 500 }
    );
  }
}
