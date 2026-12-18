"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { CompositionData, Scene } from "@/lib/types";
import { createRobloxStudioScript } from "@/lib/roblox-studio-export";
import {
  AudioLines,
  Captions,
  Clapperboard,
  Play,
  Pause,
  Download,
  FileCode2,
  Music2,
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

interface AudioGraph {
  context: AudioContext;
  destination: MediaStreamAudioDestinationNode;
}

function sceneAtTime(scenes: Scene[], time: number) {
  let start = 0;
  for (const scene of scenes) {
    if (time >= start && time < start + scene.duration) return scene;
    start += scene.duration;
  }
  return scenes[scenes.length - 1] || null;
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  activeWordIndex = -1
) {
  const lines: string[][] = [];
  let line: string[] = [];
  for (const word of text.split(/\s+/)) {
    const candidate = [...line, word].join(" ");
    if (line.length > 0 && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = [word];
    } else {
      line.push(word);
    }
  }
  if (line.length > 0) lines.push(line);
  const visibleLines = lines.slice(0, 3);
  let wordIndex = 0;
  context.textAlign = "left";
  visibleLines.forEach((words, lineIndex) => {
    const lineText = words.join(" ");
    const lineWidth = context.measureText(lineText).width;
    let x = centerX - lineWidth / 2;
    words.forEach((word, index) => {
      context.fillStyle = wordIndex === activeWordIndex ? "#F5CD30" : "#FFFFFF";
      context.fillText(word, x, startY + lineIndex * lineHeight);
      x += context.measureText(word + (index < words.length - 1 ? " " : "")).width;
      wordIndex += 1;
    });
  });
  return visibleLines.length;
}

function playCue(graph: AudioGraph, cue: Scene["soundCue"]) {
  const { context, destination } = graph;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const tones: Record<NonNullable<Scene["soundCue"]>, [number, number, number]> = {
    whoosh: [480, 120, 0.32],
    pop: [650, 270, 0.16],
    impact: [180, 75, 0.24],
    sparkle: [880, 1320, 0.28],
    footsteps: [130, 95, 0.1],
  };
  const [startFrequency, endFrequency, duration] =
    cue && cue in tones ? tones[cue] : tones.pop;

  oscillator.type = cue === "whoosh" ? "sawtooth" : cue === "impact" ? "triangle" : "sine";
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  gain.connect(destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

export function VideoPlayer({ composition }: VideoPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioGraphRef = useRef<AudioGraph | null>(null);
  const lastSoundSceneRef = useRef<number | null>(null);
  const musicStepRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"portrait" | "landscape">("portrait");
  const [showCaptions, setShowCaptions] = useState(true);
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [currentScene, setCurrentScene] = useState<Scene | null>(
    composition.scenes[0] || null
  );

  const getAudioGraph = () => {
    if (audioGraphRef.current) return audioGraphRef.current;
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined" || !window.AudioContext) {
      throw new Error("This browser does not support audio mixing for video export");
    }

    const context = new window.AudioContext();
    const source = context.createMediaElementSource(audio);
    const destination = context.createMediaStreamDestination();
    source.connect(context.destination);
    source.connect(destination);
    audioGraphRef.current = { context, destination };
    return audioGraphRef.current;
  };

  const handleCanvasReady = (canvas: HTMLCanvasElement) => {
    sceneCanvasRef.current = canvas;
  };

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
    lastSoundSceneRef.current = null;
  }, [composition]);

  useEffect(() => () => {
    void audioGraphRef.current?.context.close();
  }, []);

  useEffect(() => {
    if (!isPlaying || !soundEffectsEnabled || !currentScene) return;
    if (lastSoundSceneRef.current === currentScene.id) return;
    lastSoundSceneRef.current = currentScene.id;

    const graph = audioGraphRef.current;
    if (!graph) return;
    const actionCues: Partial<Record<Scene["characterAction"], NonNullable<Scene["soundCue"]>>> = {
      walk: "footsteps",
      jump: "impact",
      point: "pop",
      wave: "sparkle",
    };
    playCue(graph, currentScene.soundCue || actionCues[currentScene.characterAction] || "whoosh");
  }, [currentScene, isPlaying, soundEffectsEnabled]);

  useEffect(() => {
    const graph = audioGraphRef.current;
    if (!isPlaying || !musicEnabled || !graph) return;

    const notes = [392, 494, 587, 494, 440, 523, 659, 523];
    const timer = window.setInterval(() => {
      const { context, destination } = graph;
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = notes[musicStepRef.current % notes.length];
      musicStepRef.current += 1;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.012, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      oscillator.connect(gain);
      gain.connect(context.destination);
      gain.connect(destination);
      oscillator.start(now);
      oscillator.stop(now + 0.24);
    }, 250);

    return () => window.clearInterval(timer);
  }, [isPlaying, musicEnabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      lastSoundSceneRef.current = null;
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
      try {
        const graph = getAudioGraph();
        void graph.context.resume();
        void audio.play().then(() => setIsPlaying(true)).catch((error: unknown) => {
          setExportError(error instanceof Error ? error.message : "Could not play the voiceover");
        });
      } catch (error) {
        setExportError(error instanceof Error ? error.message : "Could not start audio");
      }
    }
  };

  const restart = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    lastSoundSceneRef.current = null;
    try {
      const graph = getAudioGraph();
      void graph.context.resume();
      void audio.play().then(() => setIsPlaying(true)).catch((error: unknown) => {
        setExportError(error instanceof Error ? error.message : "Could not play the voiceover");
      });
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Could not start audio");
    }
  };

  const downloadAudio = () => {
    const a = document.createElement("a");
    a.href = composition.audioUrl;
    a.download = `${composition.title.replace(/\s+/g, "_")}_voiceover.wav`;
    a.click();
  };

  const downloadStudioScript = () => {
    const blob = new Blob([createRobloxStudioScript(composition)], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${composition.title.trim().replace(/[^\w-]+/g, "_")}_roblox_studio.lua`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportVideo = async () => {
    const audio = audioRef.current;
    const sourceCanvas = sceneCanvasRef.current;
    if (!audio || !sourceCanvas) {
      setExportError("The 3D preview is still loading. Try exporting again in a moment.");
      return;
    }

    let recorder: MediaRecorder | undefined;
    let stream: MediaStream | undefined;
    let frameId = 0;
    let endedHandler: (() => void) | undefined;
    setIsExporting(true);
    setExportError(null);

    try {
      if (typeof MediaRecorder === "undefined") {
        throw new Error("This browser does not support video recording.");
      }

      const graph = getAudioGraph();
      await graph.context.resume();
      audio.pause();
      audio.currentTime = 0;
      setCurrentTime(0);

      const width = aspectRatio === "portrait" ? 1080 : 1920;
      const height = aspectRatio === "portrait" ? 1920 : 1080;
      const renderCanvas = document.createElement("canvas");
      renderCanvas.width = width;
      renderCanvas.height = height;
      const context = renderCanvas.getContext("2d");
      if (!context) throw new Error("Could not initialize the video renderer.");

      const drawFrame = () => {
        const time = audio.currentTime;
        const scene = sceneAtTime(composition.scenes, time);
        const activeSegment = composition.captions.find(
          (segment) => time >= segment.start && time <= segment.end
        );
        const caption = showCaptions ? activeSegment?.text || scene?.dialogue || "" : "";

        context.fillStyle = "#101522";
        context.fillRect(0, 0, width, height);
        context.drawImage(sourceCanvas, 0, 0, width, height);

        context.fillStyle = "rgba(8, 12, 24, 0.72)";
        context.fillRect(width * 0.045, height * 0.035, width * 0.91, height * 0.05);
        context.textAlign = "left";
        context.textBaseline = "middle";
        context.font = `900 ${Math.round(width * 0.022)}px system-ui, sans-serif`;
        context.fillStyle = "#FFFFFF";
        context.fillText("ROBLOX STORY", width * 0.065, height * 0.06);
        context.textAlign = "right";
        context.fillStyle = "#D6E4FF";
        context.fillText(scene?.description || composition.title, width * 0.93, height * 0.06, width * 0.66);
        const actionLabels: Partial<Record<Scene["characterAction"], string>> = {
          walk: "RUN!",
          jump: "NO WAY!",
          wave: "WAIT FOR IT!",
          point: "LOOK!",
        };
        const actionLabel = scene ? actionLabels[scene.characterAction] : undefined;
        if (actionLabel) {
          context.textAlign = "center";
          context.font = `900 ${Math.round(width * 0.032)}px system-ui, sans-serif`;
          context.fillStyle = "#F5CD30";
          context.fillRect(width * 0.58, height * 0.36, width * 0.34, height * 0.06);
          context.strokeStyle = "#FFFFFF";
          context.lineWidth = Math.max(3, width * 0.003);
          context.strokeRect(width * 0.58, height * 0.36, width * 0.34, height * 0.06);
          context.fillStyle = "#101522";
          context.fillText(actionLabel, width * 0.75, height * 0.39, width * 0.3);
        }

        if (time < 2 && composition.title) {
          context.textAlign = "center";
          context.font = `900 ${Math.round(width * 0.052)}px system-ui, sans-serif`;
          const titleY = height * 0.23;
          context.fillStyle = "rgba(0, 162, 255, 0.94)";
          context.fillRect(width * 0.08, titleY - height * 0.042, width * 0.84, height * 0.084);
          context.lineWidth = Math.max(4, width * 0.004);
          context.strokeStyle = "#FFFFFF";
          context.strokeRect(width * 0.08, titleY - height * 0.042, width * 0.84, height * 0.084);
          context.fillStyle = "#FFFFFF";
          context.fillText(composition.title, width / 2, titleY, width * 0.78);
        }

        if (time >= composition.totalDuration - 2 && composition.totalDuration > 0) {
          context.fillStyle = "#F5CD30";
          context.fillRect(width * 0.1, height * 0.22, width * 0.8, height * 0.07);
          context.strokeStyle = "#FFFFFF";
          context.lineWidth = Math.max(4, width * 0.004);
          context.strokeRect(width * 0.1, height * 0.22, width * 0.8, height * 0.07);
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.font = `900 ${Math.round(width * 0.033)}px system-ui, sans-serif`;
          context.fillStyle = "#101522";
          context.fillText("YOUR TURN: WHAT HAPPENS NEXT?", width / 2, height * 0.255, width * 0.74);
        }

        if (caption) {
          context.font = `900 ${Math.round(width * 0.043)}px system-ui, sans-serif`;
          context.textAlign = "center";
          context.textBaseline = "middle";
          const lineHeight = width * 0.055;
          const maxTextWidth = width * 0.82;
          const words = caption.split(/\s+/);
          const lines: string[] = [];
          let line = "";
          for (const word of words) {
            const candidate = line ? `${line} ${word}` : word;
            if (line && context.measureText(candidate).width > maxTextWidth) {
              lines.push(line);
              line = word;
            } else {
              line = candidate;
            }
          }
          if (line) lines.push(line);
          const visibleLines = lines.slice(0, 3);
          const boxHeight = visibleLines.length * lineHeight + width * 0.045;
          const boxY = height * 0.78;
          context.fillStyle = "rgba(0, 0, 0, 0.9)";
          context.fillRect(width * 0.055, boxY - boxHeight / 2, width * 0.89, boxHeight);
          context.lineWidth = Math.max(3, width * 0.003);
          context.strokeStyle = "#F5CD30";
          context.strokeRect(width * 0.055, boxY - boxHeight / 2, width * 0.89, boxHeight);
          const activeWordIndex = activeSegment && activeSegment.end > activeSegment.start
            ? Math.min(
                words.length - 1,
                Math.floor(((time - activeSegment.start) / (activeSegment.end - activeSegment.start)) * words.length)
              )
            : -1;
          drawWrappedText(
            context,
            caption,
            width / 2,
            boxY - ((visibleLines.length - 1) * lineHeight) / 2,
            maxTextWidth,
            lineHeight,
            activeWordIndex
          );
        }

        context.fillStyle = "rgba(255,255,255,0.28)";
        context.fillRect(0, height - 12, width, 12);
        context.fillStyle = "#00A2FF";
        context.fillRect(0, height - 12, width * Math.min(time / composition.totalDuration, 1), 12);
        frameId = window.requestAnimationFrame(drawFrame);
      };

      const mimeType = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw new Error("This browser cannot encode MP4 or WebM video.");

      stream = renderCanvas.captureStream(30);
      for (const track of graph.destination.stream.getAudioTracks()) {
        stream.addTrack(track.clone());
      }
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 8_000_000,
        audioBitsPerSecond: 192_000,
      });

      const chunks: Blob[] = [];
      const recording = new Promise<Blob>((resolve, reject) => {
        if (!recorder) {
          reject(new Error("Could not start video recording."));
          return;
        }
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        };
        recorder.onerror = () => reject(new Error("Video recording failed."));
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      });
      const playbackEnded = new Promise<void>((resolve) => {
        endedHandler = () => resolve();
        audio.addEventListener("ended", endedHandler, { once: true });
      });

      drawFrame();
      recorder.start(1000);
      await audio.play();
      setIsPlaying(true);
      await playbackEnded;
      recorder.stop();
      const video = await recording;
      const videoUrl = URL.createObjectURL(video);
      const link = document.createElement("a");
      const extension = mimeType.startsWith("video/mp4") ? "mp4" : "webm";
      link.href = videoUrl;
      link.download = `${composition.title.trim().replace(/[^\w-]+/g, "_")}_short.${extension}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(videoUrl), 1000);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Could not export this video.");
    } finally {
      if (frameId) window.cancelAnimationFrame(frameId);
      if (endedHandler) audio.removeEventListener("ended", endedHandler);
      if (recorder && recorder.state !== "inactive") recorder.stop();
      stream?.getTracks().forEach((track) => track.stop());
      audio.pause();
      audio.currentTime = 0;
      setCurrentTime(0);
      setIsPlaying(false);
      lastSoundSceneRef.current = null;
      setIsExporting(false);
    }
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
          totalDuration={composition.totalDuration}
          title={composition.title}
          portrait={aspectRatio === "portrait"}
          showCaptions={showCaptions}
          onCanvasReady={handleCanvasReady}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-roblox-darker p-1">
            <button
              type="button"
              onClick={() => setAspectRatio("portrait")}
              disabled={isExporting}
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
              disabled={isExporting}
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
            disabled={isExporting}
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
          <button
            type="button"
            onClick={() => setSoundEffectsEnabled((enabled) => !enabled)}
            disabled={isExporting}
            aria-pressed={soundEffectsEnabled}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              soundEffectsEnabled
                ? "bg-roblox-blue/15 text-roblox-blue"
                : "bg-roblox-darker text-gray-400 hover:text-white"
            }`}
          >
            <AudioLines className="h-4 w-4" />
            SFX {soundEffectsEnabled ? "on" : "off"}
          </button>
          <button
            type="button"
            onClick={() => setMusicEnabled((enabled) => !enabled)}
            disabled={isExporting}
            aria-pressed={musicEnabled}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              musicEnabled
                ? "bg-roblox-yellow/15 text-roblox-yellow"
                : "bg-roblox-darker text-gray-400 hover:text-white"
            }`}
          >
            <Music2 className="h-4 w-4" />
            Music {musicEnabled ? "on" : "off"}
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
              disabled={isExporting}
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
              disabled={isExporting}
              aria-label="Restart video"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-roblox-card hover:bg-roblox-accent transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-gray-300" />
            </button>
            <span className="text-sm text-gray-400 font-mono">
              {formatTime(currentTime)} / {formatTime(composition.totalDuration)}
            </span>
          </div>

        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportVideo}
            disabled={isExporting}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-roblox-blue to-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:from-blue-500 hover:to-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            <Clapperboard className="h-4 w-4" />
            {isExporting ? "Recording video..." : "Export video"}
          </button>
          <button
            type="button"
            onClick={downloadStudioScript}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 rounded-lg bg-roblox-card px-3 py-2.5 text-sm text-gray-200 transition-colors hover:bg-roblox-accent"
          >
            <FileCode2 className="h-4 w-4" />
            Studio script
          </button>
          <button
            onClick={downloadAudio}
            type="button"
            className="flex items-center gap-2 rounded-lg bg-roblox-card px-3 py-2.5 text-sm text-gray-200 transition-colors hover:bg-roblox-accent"
          >
            <Download className="h-4 w-4" />
            Audio
          </button>
        </div>
        <p className="text-[11px] text-gray-500">
          Exports at 1080p with captions and mixed audio; MP4 is used when your browser supports it, otherwise WebM. The Studio script builds editable scene sets in Roblox Studio.
        </p>

        {exportError && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            {exportError}
          </p>
        )}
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
