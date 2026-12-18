"use client";

import { useState } from "react";
import {
  Sparkles,
  Film,
  Mic,
  Captions,
  Box,
  AlertCircle,
  Wand2,
} from "lucide-react";
import { StatusPipeline } from "@/components/StatusPipeline";
import { VideoPlayer } from "@/components/VideoPlayer";
import { CompositionData, ScriptResult, CaptionSegment } from "@/lib/types";

type StepStatus = "pending" | "running" | "done" | "error";

export default function HomePage() {
  const [idea, setIdea] = useState("");
  const [duration, setDuration] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [composition, setComposition] = useState<CompositionData | null>(null);

  const [steps, setSteps] = useState([
    { id: "script", label: "Generate Script & Scenes", status: "pending" as StepStatus },
    { id: "tts", label: "Create Voiceover (Hannah)", status: "pending" as StepStatus },
    { id: "captions", label: "Caption the Voiceover", status: "pending" as StepStatus },
    { id: "render", label: "Prepare 3D Animation", status: "pending" as StepStatus },
  ]);

  const updateStep = (id: string, status: StepStatus) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const resetSteps = () => {
    setSteps((prev) => prev.map((s) => ({ ...s, status: "pending" })));
  };

  const handleGenerate = async () => {
    if (!idea.trim()) {
      setError("Please enter an idea first");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setComposition(null);
    resetSteps();

    try {
      // 1. Script
      updateStep("script", "running");
      const scriptRes = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: idea.trim(), duration }),
      });

      if (!scriptRes.ok) {
        const err = await scriptRes.json();
        throw new Error(err.error || "Script generation failed");
      }

      const scriptData: ScriptResult = await scriptRes.json();
      updateStep("script", "done");

      // 2. TTS
      updateStep("tts", "running");
      const ttsRes = await fetch("/api/generate-tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: scriptData.fullScript }),
      });

      if (!ttsRes.ok) {
        const err = await ttsRes.json();
        throw new Error(err.error || "Voiceover generation failed");
      }

      const ttsData = await ttsRes.json();
      updateStep("tts", "done");

      // 3. Captions
      updateStep("captions", "running");
      const capRes = await fetch("/api/generate-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioUrl: ttsData.audioUrl }),
      });

      if (!capRes.ok) {
        const err = await capRes.json();
        throw new Error(err.error || "Caption generation failed");
      }

      const capData = await capRes.json();
      updateStep("captions", "done");
      const timedCaptions = Array.isArray(capData.captions)
        ? (capData.captions as CaptionSegment[]).filter(
            (caption) => caption.text?.trim() && caption.end > caption.start
          )
        : [];
      let sceneStart = 0;
      const sceneCaptions = scriptData.scenes.flatMap((scene) => {
        const start = sceneStart;
        sceneStart += scene.duration;
        return scene.dialogue?.trim()
          ? [{ start, end: sceneStart, text: scene.dialogue.trim() }]
          : [];
      });

      // 4. Prepare composition
      updateStep("render", "running");
      const renderRes = await fetch("/api/render-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: scriptData.title,
          scenes: scriptData.scenes,
          audioUrl: ttsData.audioUrl,
          captions: timedCaptions.length > 0 ? timedCaptions : sceneCaptions,
          totalDuration: scriptData.totalDuration || duration,
        }),
      });

      if (!renderRes.ok) {
        const err = await renderRes.json();
        throw new Error(err.error || "Render preparation failed");
      }

      const renderData = await renderRes.json();
      updateStep("render", "done");

      setComposition(renderData.composition);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
      setSteps((prev) =>
        prev.map((s) =>
          s.status === "running" ? { ...s, status: "error" } : s
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-roblox-darker via-roblox-dark to-roblox-darker">
      {/* Header */}
      <header className="border-b border-roblox-accent/40 bg-roblox-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-roblox-blue to-roblox-red flex items-center justify-center shadow-lg">
              <Box className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Roblox Video AI
              </h1>
              <p className="text-xs text-gray-400">Powered by Groq • Free</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
            <Sparkles className="w-3.5 h-3.5 text-roblox-yellow" />
            No login • Instant generation
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">
            Turn any idea into a{" "}
            <span className="bg-gradient-to-r from-roblox-blue via-roblox-green to-roblox-yellow bg-clip-text text-transparent">
              Roblox-style video
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
            Turn a short idea into a fast-paced Roblox story with AI narration,
            timed captions, cinematic 3D scenes, and a vertical 9:16 Shorts preview.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left panel - Input */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-roblox-card/80 border border-roblox-accent/50 rounded-2xl p-6 shadow-xl">
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Your Idea
              </label>
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="e.g. in this town everyone is tall except me"
                rows={4}
                className="w-full bg-roblox-darker border border-roblox-accent/60 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-roblox-blue/60 resize-none text-sm"
                disabled={isGenerating}
              />

              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-300">
                    Duration
                  </label>
                  <span className="text-sm font-mono text-roblox-blue">
                    {duration}s
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  disabled={isGenerating}
                  className="w-full accent-roblox-blue"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>15s</span>
                  <span>60s</span>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !idea.trim()}
                className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-roblox-blue to-blue-600 hover:from-blue-500 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Generate Video
                  </>
                )}
              </button>
            </div>

            {/* Pipeline status */}
            <div className="bg-roblox-card/80 border border-roblox-accent/50 rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                <Film className="w-4 h-4 text-roblox-blue" />
                Generation Pipeline
              </h3>
              <StatusPipeline steps={steps} />
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-500/40 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}
          </div>

          {/* Right panel - Preview */}
          <div className="lg:col-span-3">
            <div className="bg-roblox-card/80 border border-roblox-accent/50 rounded-2xl p-6 shadow-xl min-h-[420px] flex flex-col">
              <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                <Box className="w-4 h-4 text-roblox-green" />
                Preview
              </h3>

              {composition ? (
                <VideoPlayer composition={composition} />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16 text-gray-500">
                  <div className="w-20 h-20 rounded-2xl bg-roblox-darker border border-roblox-accent/40 flex items-center justify-center mb-5">
                    <Film className="w-8 h-8 opacity-40" />
                  </div>
                  <p className="text-sm font-medium">Your Roblox short will appear here</p>
                  <p className="text-xs mt-1 opacity-70">
                    Generate a story, then switch between 9:16 and 16:9
                  </p>
                </div>
              )}
            </div>

            {/* Quick tips */}
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="bg-roblox-card/50 rounded-xl py-3 px-2 border border-roblox-accent/30">
                <Mic className="w-4 h-4 mx-auto mb-1 text-roblox-blue" />
                <p className="text-[11px] text-gray-400">AI Voice</p>
              </div>
              <div className="bg-roblox-card/50 rounded-xl py-3 px-2 border border-roblox-accent/30">
                <Captions className="w-4 h-4 mx-auto mb-1 text-roblox-green" />
                <p className="text-[11px] text-gray-400">Sound Captions</p>
              </div>
              <div className="bg-roblox-card/50 rounded-xl py-3 px-2 border border-roblox-accent/30">
                <Box className="w-4 h-4 mx-auto mb-1 text-roblox-yellow" />
                <p className="text-[11px] text-gray-400">3D Blocky</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-roblox-accent/30 mt-12 py-6 text-center text-xs text-gray-500">
        Built with Next.js • Groq • React Three Fiber • Free tier friendly
      </footer>
    </div>
  );
}
