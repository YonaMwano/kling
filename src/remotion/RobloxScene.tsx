"use client";

import { Canvas } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { BlockyCharacter } from "./BlockyCharacter";
import { Scene, CaptionSegment } from "@/lib/types";
import { useMemo } from "react";

interface RobloxSceneProps {
  currentScene: Scene | null;
  captions: CaptionSegment[];
  currentTime: number;
  title?: string;
  portrait: boolean;
  showCaptions: boolean;
}

function Background({ type }: { type: string }) {
  const color = useMemo(() => {
    switch (type) {
      case "town":
        return "#87CEEB";
      case "park":
        return "#90EE90";
      case "street":
        return "#708090";
      case "room":
        return "#F5DEB3";
      case "sky":
        return "#1E90FF";
      default:
        return "#87CEEB";
    }
  }, [type]);

  return (
    <>
      <color attach="background" args={[color]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 10, 5]} intensity={1.6} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={type === "park" ? "#3CB371" : type === "room" ? "#C9A97A" : "#8B7355"} />
      </mesh>

      {(type === "town" || type === "street") && (
        <>
          <mesh position={[-6, 1.5, -5]} castShadow>
            <boxGeometry args={[2, 4, 2]} />
            <meshStandardMaterial color="#E85D75" />
          </mesh>
          <mesh position={[6, 2, -5]} castShadow>
            <boxGeometry args={[2.5, 5, 2]} />
            <meshStandardMaterial color="#00A2FF" />
          </mesh>
          <mesh position={[-4, 1, -8]} castShadow>
            <boxGeometry args={[1.8, 3, 1.8]} />
            <meshStandardMaterial color="#F5CD30" />
          </mesh>
          {[[-6, 1.6, -3.96], [6, 2, -3.96], [-4, 1.2, -7.05]].map((position, index) => (
            <mesh key={index} position={position as [number, number, number]}>
              <boxGeometry args={[0.38, 0.5, 0.06]} />
              <meshStandardMaterial color="#B9F2FF" emissive="#4CA8C8" emissiveIntensity={0.35} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.47, 1]}>
            <planeGeometry args={[4, 30]} />
            <meshStandardMaterial color="#303947" />
          </mesh>
          {[-5, 0, 5].map((z) => (
            <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, z]}>
              <planeGeometry args={[0.15, 2.2]} />
              <meshStandardMaterial color="#F5CD30" />
            </mesh>
          ))}
        </>
      )}
      {type === "park" && (
        <>
          {[-4, 4].map((x) => (
            <group key={x} position={[x, 0, -3]}>
              <mesh position={[0, 1, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.3, 2, 6]} />
                <meshStandardMaterial color="#754C24" />
              </mesh>
              <mesh position={[0, 2.5, 0]} castShadow>
                <dodecahedronGeometry args={[1.25, 0]} />
                <meshStandardMaterial color="#168A57" flatShading />
              </mesh>
              <mesh position={[0.8, 2.2, 0.4]} castShadow>
                <dodecahedronGeometry args={[0.65, 0]} />
                <meshStandardMaterial color="#25A96B" flatShading />
              </mesh>
            </group>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.47, 0]}>
            <planeGeometry args={[2.8, 24]} />
            <meshStandardMaterial color="#C6A16B" />
          </mesh>
        </>
      )}
      {type === "room" && (
        <>
          <mesh position={[0, 2.5, -6]} receiveShadow>
            <boxGeometry args={[16, 6, 0.3]} />
            <meshStandardMaterial color="#F5DEB3" />
          </mesh>
          <mesh position={[-3, 1.5, -5.78]}>
            <boxGeometry args={[2, 2.3, 0.08]} />
            <meshStandardMaterial color="#87CEEB" emissive="#87CEEB" emissiveIntensity={0.12} />
          </mesh>
          <mesh position={[2.2, 0.1, -2]} castShadow>
            <boxGeometry args={[2.8, 0.3, 1.2]} />
            <meshStandardMaterial color="#8B4513" />
          </mesh>
        </>
      )}
      {type === "sky" && (
        <>
          {[-4, 4].map((x) => (
            <mesh key={x} position={[x, 2.5, -4]}>
              <boxGeometry args={[2.8, 0.6, 1.5]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          ))}
          <mesh position={[0, -0.3, -4]}>
            <boxGeometry args={[12, 0.4, 5]} />
            <meshStandardMaterial color="#72D5FF" />
          </mesh>
        </>
      )}
    </>
  );
}

export function RobloxScene({
  currentScene,
  captions,
  currentTime,
  title,
  portrait,
  showCaptions,
}: RobloxSceneProps) {
  const activeCaption = showCaptions
    ? captions.find((c) => currentTime >= c.start && currentTime <= c.end)
    : undefined;

  const action = currentScene?.characterAction || "idle";
  const bg = currentScene?.background || "town";
  const camera = currentScene?.camera || "front";
  const cameraSettings = {
    front: { position: [0, 2.6, 6.7] as [number, number, number], fov: portrait ? 42 : 50 },
    side: { position: [5, 2.7, 6] as [number, number, number], fov: portrait ? 43 : 50 },
    top: { position: [0, 7, 5] as [number, number, number], fov: portrait ? 48 : 55 },
    close: { position: [0, 2.2, 4.3] as [number, number, number], fov: portrait ? 38 : 45 },
    wide: { position: [0, 3.8, 9] as [number, number, number], fov: portrait ? 48 : 55 },
  }[camera];

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-black">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={cameraSettings.position} fov={cameraSettings.fov} />
        <Background type={bg} />
        <BlockyCharacter action={action} position={[0, 0, 0]} color="#00A2FF" />
        <BlockyCharacter
          action={action === "jump" ? "wave" : "idle"}
          position={[1.45, 0, -1.5]}
          color="#E2231A"
        />
      </Canvas>

      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
        <div className="rounded-full bg-black/65 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
          Roblox story
        </div>
        {currentScene && (
          <div className="max-w-[65%] rounded-lg border border-white/15 bg-black/55 px-3 py-1.5 text-right text-[10px] font-semibold leading-tight text-white/90 backdrop-blur-sm">
            {currentScene.description}
          </div>
        )}
      </div>

      {activeCaption && (
        <div className="absolute bottom-[13%] left-0 right-0 flex justify-center px-4 pointer-events-none">
          <div className="max-w-[92%] rounded-xl border-2 border-white/80 bg-black/85 px-4 py-2.5 text-center text-base font-black leading-snug text-white shadow-[0_3px_0_#111,0_0_18px_#000] [text-shadow:1px_2px_0_#111] sm:text-lg">
            {activeCaption.text}
          </div>
        </div>
      )}

      {currentTime < 2 && title && (
        <div className="absolute top-[18%] left-0 right-0 flex justify-center px-4 pointer-events-none">
          <div className="max-w-[90%] -rotate-2 rounded-xl border-2 border-white bg-roblox-blue px-5 py-2 text-center text-lg font-black leading-tight text-white shadow-[0_5px_0_#07508a,0_10px_24px_#0008] sm:text-2xl">
            {title}
          </div>
        </div>
      )}
    </div>
  );
}
