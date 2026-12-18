"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text } from "@react-three/drei";
import { BlockyCharacter } from "./BlockyCharacter";
import { Scene, CaptionSegment } from "@/lib/types";
import { useMemo } from "react";

interface RobloxSceneProps {
  currentScene: Scene | null;
  captions: CaptionSegment[];
  currentTime: number;
  title?: string;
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
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={type === "park" ? "#3CB371" : "#8B7355"} />
      </mesh>
      {/* Simple buildings for town/street */}
      {(type === "town" || type === "street") && (
        <>
          <mesh position={[-6, 1.5, -4]} castShadow>
            <boxGeometry args={[2, 4, 2]} />
            <meshStandardMaterial color="#E85D75" />
          </mesh>
          <mesh position={[6, 2, -5]} castShadow>
            <boxGeometry args={[2.5, 5, 2]} />
            <meshStandardMaterial color="#00A2FF" />
          </mesh>
          <mesh position={[-4, 1, -7]} castShadow>
            <boxGeometry args={[1.8, 3, 1.8]} />
            <meshStandardMaterial color="#F5CD30" />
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
}: RobloxSceneProps) {
  const activeCaption = captions.find(
    (c) => currentTime >= c.start && currentTime <= c.end
  );

  const action = currentScene?.characterAction || "idle";
  const bg = currentScene?.background || "town";

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-black">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 2.5, 6]} fov={50} />
        <Background type={bg} />
        <BlockyCharacter action={action} position={[0, 0, 0]} color="#00A2FF" />
        {/* Second character for fun when idea involves others */}
        <BlockyCharacter
          action="idle"
          position={[2.2, 0, -1]}
          color="#E2231A"
        />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2} />
      </Canvas>

      {/* Caption overlay */}
      {activeCaption && (
        <div className="absolute bottom-8 left-0 right-0 flex justify-center px-4 pointer-events-none">
          <div className="bg-black/75 text-white text-lg md:text-xl font-semibold px-6 py-3 rounded-xl max-w-[90%] text-center shadow-lg border border-white/20">
            {activeCaption.text}
          </div>
        </div>
      )}

      {/* Title overlay at start */}
      {currentTime < 2 && title && (
        <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none">
          <div className="bg-roblox-blue/90 text-white text-xl font-bold px-6 py-2 rounded-full shadow-lg">
            {title}
          </div>
        </div>
      )}
    </div>
  );
}
