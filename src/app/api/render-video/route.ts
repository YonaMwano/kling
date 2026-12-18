import { NextRequest, NextResponse } from "next/server";
import { CompositionData } from "@/lib/types";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const composition: CompositionData = {
      title: body.title || "Roblox Video",
      scenes: body.scenes || [],
      audioUrl: body.audioUrl,
      captions: body.captions || [],
      totalDuration: body.totalDuration || 30,
      fps: 30,
    };

    // For free Vercel Hobby we return the composition data.
    // The actual 3D animation + recording happens client-side
    // using React Three Fiber + MediaRecorder for true $0 cost.

    return NextResponse.json({
      success: true,
      composition,
      message: "Composition ready. Render happens in browser for free tier.",
    });
  } catch (error: any) {
    console.error("Render prep error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to prepare composition" },
      { status: 500 }
    );
  }
}
