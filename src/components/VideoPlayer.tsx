"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { CompositionData, Scene } from "@/lib/types";
import {
  Captions,
  Play,
  Pause,
  Download,
  RotateCcw,
  Smartphone,
  Tv,
} from "lucide-react";

const RobloxScene = dynamic(
  () => import("@/remotion/RobloxScene").then((module) => module.RobloxScene),
  { ssr: false }
);

interface VideoPlayerProps {
  composition: CompositionData;
}

export function VideoPlayer({ composition }: VideoPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"portrait" | "landscape">("portrait");
  const [showCaptions, setShowCaptions] = useState(true);
  const [currentScene, setCurrentScene] = useState<Scene | null>(
    composition.scenes[0] || null
  );

  // Find current scene based on time
  useEffect(() => {
    let accumulated = 0;
    for (const scene of composition.scenes) {
      if (currentTime >= accumulated && currentTime < accumulated + scene.duration) {
        setCurrentScene(scene);
        break;
      }
      accumulated += scene.duration;
    }
  }, [currentTime, composition.scenes]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const restart = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    audio.play();
    setIsPlaying(true);
  };

  const downloadAudio = () => {
    const a = document.createElement("a");
    a.href = composition.audioUrl;
    a.download = `${composition.title.replace(/\s+/g, "_")}_voiceover.wav`;
    a.click();
  };

  const progress =
    composition.totalDuration > 0
      ? (currentTime / composition.totalDuration) * 100
      : 0;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* 3D Scene */}
      <div
        className={`w-full bg-roblox-darker rounded-xl overflow-hidden border border-roblox-accent shadow-2xl ${
          aspectRatio === "portrait"
            ? "aspect-[9/16] max-w-[390px] mx-auto"
            : "aspect-video"
        }`}
      >
        <RobloxScene
          currentScene={currentScene}
          captions={composition.captions}
          currentTime={currentTime}
          title={composition.title}
          portrait={aspectRatio === "portrait"}
          showCaptions={showCaptions}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-roblox-darker p-1">
            <button
              type="button"
              onClick={() => setAspectRatio("portrait")}
              aria-pressed={aspectRatio === "portrait"}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                aspectRatio === "portrait"
                  ? "bg-roblox-blue text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              9:16 Shorts
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio("landscape")}
              aria-pressed={aspectRatio === "landscape"}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                aspectRatio === "landscape"
                  ? "bg-roblox-blue text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Tv className="h-3.5 w-3.5" />
              16:9
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowCaptions((visible) => !visible)}
            aria-pressed={showCaptions}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              showCaptions
                ? "bg-roblox-green/15 text-roblox-green"
                : "bg-roblox-darker text-gray-400 hover:text-white"
            }`}
          >
            <Captions className="h-4 w-4" />
            Captions {showCaptions ? "on" : "off"}
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-roblox-accent rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-roblox-blue to-roblox-green transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-roblox-blue hover:bg-blue-600 transition-colors shadow-lg"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={restart}
              aria-label="Restart video"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-roblox-card hover:bg-roblox-accent transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-gray-300" />
            </button>
            <span className="text-sm text-gray-400 font-mono">
              {formatTime(currentTime)} / {formatTime(composition.totalDuration)}
            </span>
          </div>

          <button
            onClick={downloadAudio}
            type="button"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-roblox-card hover:bg-roblox-accent transition-colors text-sm text-gray-200"
          >
            <Download className="w-4 h-4" />
            Download Audio
          </button>
        </div>
      </div>

      <audio ref={audioRef} src={composition.audioUrl} preload="auto" />
    </div>
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
