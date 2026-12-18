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

    const systemPrompt = `You are a professional creator of high-retention Roblox story videos for TikTok, YouTube Shorts, and Reels.
    Turn the user's idea into a fun, visual, family-friendly mini-story designed to work in a vertical 9:16 video.
    The video must be exactly around ${targetDuration} seconds long.
Output ONLY valid JSON (no markdown, no explanation) with this exact structure:

{
  "title": "Short catchy title",
  "fullScript": "The complete narration text that will be spoken by TTS. Make it natural, engaging, and timed for ~${targetDuration} seconds when spoken at normal pace.",
  "scenes": [
    {
      "id": 1,
      "description": "Very short on-screen scene label, 2 to 6 words",
      "dialogue": "The part of the narration spoken in this scene",
      "duration": 5.5,
      "camera": "front",
      "characterAction": "idle",
      "soundCue": "whoosh",
      "background": "town"
    }
  ],
  "totalDuration": ${targetDuration}
}

Rules:
- totalDuration must equal sum of all scene durations and be close to ${targetDuration}
- Use 4 to 8 scenes
- Open with a surprising, curiosity-building hook in the first spoken line; do not waste time introducing the story
- Build a clear mini-story with escalating stakes, expressive reactions, and a funny, satisfying twist or payoff
- End with a short, natural question or call to action that invites comments, without saying "like and subscribe"
- Keep narration punchy and conversational; use short sentences that are easy to caption on a phone
- Give each scene a distinct, immediately understandable visual beat; vary camera angles and actions instead of repeating them
- Keep each scene description short because it appears as an on-screen label
- camera: one of "front" | "side" | "top" | "close" | "wide"
- characterAction: one of "idle" | "walk" | "jump" | "wave" | "look" | "point"
- soundCue: one of "whoosh" | "pop" | "impact" | "sparkle" | "footsteps"
- Match sound cues to the action and use different cues across the story
- background: one of "town" | "park" | "street" | "room" | "sky" | "school" | "obby" | "beach" | "castle"
- Keep language simple and fun (Roblox kid-friendly tone)
- fullScript should be the continuous narration that matches all dialogue parts
- Make every scene visually interesting and easy to stage with blocky 3D characters`;

    const completion = await groq.chat.completions.create({
      model: MODELS.text,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: idea },
      ],
      temperature: 0.8,
      max_tokens: 2048,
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
