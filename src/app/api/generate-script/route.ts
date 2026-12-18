import { NextRequest, NextResponse } from "next/server";
import { groq, MODELS } from "@/lib/groq";
import { ScriptResult } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { idea, duration = 30 } = await req.json();

    if (!idea || typeof idea !== "string") {
      return NextResponse.json({ error: "Idea is required" }, { status: 400 });
    }

    const targetDuration = Math.min(Math.max(Number(duration) || 30, 15), 60);

    const systemPrompt = `You are a professional Roblox-style short video script writer.
Create a fun, visual, family-friendly short video script based on the user's idea.
The video must be exactly around ${targetDuration} seconds long.
Output ONLY valid JSON (no markdown, no explanation) with this exact structure:

{
  "title": "Short catchy title",
  "fullScript": "The complete narration text that will be spoken by TTS. Make it natural, engaging, and timed for ~${targetDuration} seconds when spoken at normal pace.",
  "scenes": [
    {
      "id": 1,
      "description": "Visual description of what happens in this shot",
      "dialogue": "The part of the narration spoken in this scene",
      "duration": 5.5,
      "camera": "front",
      "characterAction": "idle",
      "background": "town"
    }
  ],
  "totalDuration": ${targetDuration}
}

Rules:
- totalDuration must equal sum of all scene durations and be close to ${targetDuration}
- Use 4 to 8 scenes
- camera: one of "front" | "side" | "top" | "close" | "wide"
- characterAction: one of "idle" | "walk" | "jump" | "wave" | "look" | "point"
- background: one of "town" | "park" | "street" | "room" | "sky"
- Keep language simple and fun (Roblox kid-friendly tone)
- fullScript should be the continuous narration that matches all dialogue parts
- Make scenes visually interesting for blocky 3D characters`;

    const completion = await groq.chat.completions.create({
      model: MODELS.text,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: idea },
      ],
      temperature: 0.8,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: false,
    });

    const content = completion.choices[0]?.message?.content || "";

    // Clean possible markdown
    let cleaned = content.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.slice(7);
    }
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.slice(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.slice(0, -3);
    }
    cleaned = cleaned.trim();

    let result: ScriptResult;
    try {
      result = JSON.parse(cleaned);
    } catch {
      // Fallback simple structure
      result = {
        title: "My Roblox Story",
        fullScript: idea,
        scenes: [
          {
            id: 1,
            description: idea,
            dialogue: idea,
            duration: targetDuration,
            camera: "front",
            characterAction: "idle",
            background: "town",
          },
        ],
        totalDuration: targetDuration,
      };
    }

    // Ensure totalDuration
    if (!result.totalDuration) {
      result.totalDuration = result.scenes.reduce((s, sc) => s + (sc.duration || 5), 0);
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Script generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate script" },
      { status: 500 }
    );
  }
}
