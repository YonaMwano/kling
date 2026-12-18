import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    // Limit length for free tier safety
    const safeText = text.slice(0, 1200);

    // Use type assertion because groq-sdk types may lag behind the actual API
    const audioApi = groq.audio as any;

    const response = await audioApi.speech.create({
      model: MODELS.tts,
      voice: "hannah",
      response_format: "wav",
      input: safeText,
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    const filename = `speech-${uuidv4()}.wav`;
    const audioDir = path.join(process.cwd(), "public", "audio");

    await mkdir(audioDir, { recursive: true });
    const filePath = path.join(audioDir, filename);
    await writeFile(filePath, buffer);

    const audioUrl = `/audio/${filename}`;

    return NextResponse.json({
      audioUrl,
      filename,
    });
  } catch (error: any) {
    console.error("TTS error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate speech" },
      { status: 500 }
    );
  }
}
