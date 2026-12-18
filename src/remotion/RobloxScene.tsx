"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { BlockyCharacter } from "./BlockyCharacter";
import { Scene, CaptionSegment } from "@/lib/types";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface RobloxSceneProps {
  currentScene: Scene | null;
  captions: CaptionSegment[];
  currentTime: number;
  totalDuration: number;
  title?: string;
  portrait: boolean;
  showCaptions: boolean;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

function CinematicCamera({
  position,
  fov,
}: {
  position: [number, number, number];
  fov: number;
}) {
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const destination = useMemo(
    () => new THREE.Vector3(...position),
    [position[0], position[1], position[2]]
  );

  useFrame((_, delta) => {
    if (!camera.current) return;
    const ease = 1 - Math.exp(-delta * 3.5);
    camera.current.position.lerp(destination, ease);
    camera.current.fov += (fov - camera.current.fov) * ease;
    camera.current.lookAt(0, 1, 0);
    camera.current.updateProjectionMatrix();
  });

  return <PerspectiveCamera ref={camera} makeDefault position={position} fov={fov} />;
}

function RotatingHazard() {
  const hazard = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!hazard.current) return;
    hazard.current.rotation.y = state.clock.elapsedTime * 1.8;
    hazard.current.position.y = 2.4 + Math.sin(state.clock.elapsedTime * 2.5) * 0.12;
  });

  return (
    <group ref={hazard} position={[0, 2.4, -3.4]}>
      <mesh>
        <boxGeometry args={[3.2, 0.22, 0.22]} />
        <meshStandardMaterial color="#FF355E" emissive="#FF1744" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#F5CD30" emissive="#F5A623" emissiveIntensity={0.55} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function ReactionSparks({ active }: { active: boolean }) {
  const sparks = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!sparks.current || !active) return;
    sparks.current.rotation.y = state.clock.elapsedTime * 1.5;
    sparks.current.scale.setScalar(0.9 + Math.sin(state.clock.elapsedTime * 8) * 0.12);
  });

  return (
    <group ref={sparks} position={[0, 1.55, 0.45]} visible={active}>
      {[
        [-0.8, 0.35, 0],
        [0.8, 0.35, 0],
        [-0.55, -0.15, 0.1],
        [0.55, -0.15, 0.1],
        [0, 0.65, -0.1],
      ].map((position, index) => (
        <mesh key={index} position={position as [number, number, number]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshBasicMaterial color={index % 2 ? "#FFFFFF" : "#F5CD30"} />
        </mesh>
      ))}
    </group>
  );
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
      case "school":
        return "#9ECDE5";
      case "obby":
        return "#291746";
      case "beach":
        return "#70C9E8";
      case "castle":
        return "#A9B6C5";
      default:
        return "#87CEEB";
    }
  }, [type]);
  const obbyPlatforms: Array<[number, number, number, string]> = [
    [-2.4, 0.15, 0, "#00A2FF"],
    [0, 0.45, -1.5, "#F5CD30"],
    [2.4, 0.75, -3, "#00B06B"],
    [0, 1.05, -4.5, "#E2231A"],
  ];

  return (
    <>
      <color attach="background" args={[color]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 10, 5]} intensity={1.6} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial
          color={
            type === "park"
              ? "#3CB371"
              : type === "room"
                ? "#C9A97A"
                : type === "beach"
                  ? "#EBCB82"
                  : type === "obby"
                    ? "#6B284E"
                    : type === "school" || type === "castle"
                      ? "#77808C"
                      : "#8B7355"
          }
        />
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
      {type === "school" && (
        <>
          <mesh position={[0, 2.5, -6]} receiveShadow>
            <boxGeometry args={[15, 6, 0.35]} />
            <meshStandardMaterial color="#E5C99A" />
          </mesh>
          <mesh position={[0, 2.2, -5.78]}>
            <boxGeometry args={[4.5, 1.8, 0.08]} />
            <meshStandardMaterial color="#176B55" />
          </mesh>
          {[-3, 0, 3].map((x) => (
            <group key={x} position={[x, 0, -2.6]}>
              <mesh position={[0, 0.8, 0]} castShadow>
                <boxGeometry args={[1.3, 0.12, 0.8]} />
                <meshStandardMaterial color="#C68542" />
              </mesh>
              <mesh position={[0, 0.42, 0]} castShadow>
                <boxGeometry args={[0.12, 0.75, 0.12]} />
                <meshStandardMaterial color="#70482D" />
              </mesh>
            </group>
          ))}
        </>
      )}
      {type === "obby" && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.44, -2]}>
            <planeGeometry args={[18, 18]} />
            <meshStandardMaterial color="#F04458" emissive="#B91438" emissiveIntensity={0.45} />
          </mesh>
          {obbyPlatforms.map(([x, y, z, platformColor], index) => (
            <mesh
              key={index}
              position={[x, y, z]}
              castShadow
            >
              <boxGeometry args={[1.6, 0.35, 1.6]} />
              <meshStandardMaterial color={platformColor} />
            </mesh>
          ))}
          <mesh position={[0, 2.2, -6]}>
            <torusGeometry args={[0.7, 0.12, 8, 20]} />
            <meshStandardMaterial color="#F5CD30" emissive="#F5CD30" emissiveIntensity={0.7} />
          </mesh>
        </>
      )}
      {type === "beach" && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, -5]}>
            <planeGeometry args={[30, 12]} />
            <meshStandardMaterial color="#27A9D2" />
          </mesh>
          <group position={[-4, 0, -2]}>
            <mesh position={[0, 1.25, 0]} rotation={[0, 0, -0.18]}>
              <cylinderGeometry args={[0.12, 0.2, 2.5, 6]} />
              <meshStandardMaterial color="#9B642F" />
            </mesh>
            <mesh position={[-0.3, 2.5, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[1.5, 0.18, 0.3]} />
              <meshStandardMaterial color="#168A57" />
            </mesh>
            <mesh position={[0.35, 2.45, 0]}>
              <boxGeometry args={[1.5, 0.18, 0.3]} />
              <meshStandardMaterial color="#25A96B" />
            </mesh>
          </group>
          <mesh position={[3, 0.1, -3]} castShadow>
            <boxGeometry args={[1.2, 0.25, 1.2]} />
            <meshStandardMaterial color="#FF8A3D" />
          </mesh>
        </>
      )}
      {type === "castle" && (
        <>
          {[-4, 4].map((x) => (
            <group key={x} position={[x, 0, -5]}>
              <mesh position={[0, 1.8, 0]} castShadow>
                <boxGeometry args={[2, 4, 2]} />
                <meshStandardMaterial color="#C5CBD3" />
              </mesh>
              <mesh position={[0, 4.1, 0]}>
                <coneGeometry args={[1.5, 1.3, 4]} />
                <meshStandardMaterial color={x < 0 ? "#E2231A" : "#00A2FF"} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.3, -6]} castShadow>
            <boxGeometry args={[6, 2.8, 1.8]} />
            <meshStandardMaterial color="#D9DEE5" />
          </mesh>
          <mesh position={[0, 0.3, -5.05]}>
            <boxGeometry args={[1.1, 1.6, 0.08]} />
            <meshStandardMaterial color="#68472E" />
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
  totalDuration,
  title,
  portrait,
  showCaptions,
  onCanvasReady,
}: RobloxSceneProps) {
  const activeCaption = showCaptions
    ? captions.find((c) => currentTime >= c.start && currentTime <= c.end)
    : undefined;
  const captionText =
    activeCaption?.text ||
    (showCaptions ? currentScene?.dialogue : undefined);
  const captionWords = captionText?.trim().split(/\s+/) || [];
  const activeWordIndex = activeCaption && activeCaption.end > activeCaption.start
    ? Math.min(
        captionWords.length - 1,
        Math.floor(
          ((currentTime - activeCaption.start) /
            (activeCaption.end - activeCaption.start)) *
            captionWords.length
        )
      )
    : -1;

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
  const reactionZoom = action === "jump" || action === "point" ? 0.88 : 1;
  const actionSticker: Partial<Record<Scene["characterAction"], string>> = {
    walk: "RUN!",
    jump: "NO WAY!",
    wave: "WAIT FOR IT!",
    point: "LOOK!",
  };

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-black">
      <Canvas
        shadows
        gl={{ preserveDrawingBuffer: true }}
        onCreated={({ gl }) => onCanvasReady(gl.domElement)}
      >
        <CinematicCamera
          position={cameraSettings.position}
          fov={cameraSettings.fov * reactionZoom}
        />
        <Background type={bg} />
        <BlockyCharacter action={action} position={[0, 0, 0]} color="#00A2FF" />
        <BlockyCharacter
          action={action === "jump" ? "wave" : "idle"}
          position={[1.45, 0, -1.5]}
          color="#E2231A"
          accessory="headphones"
        />
        {bg === "obby" && <RotatingHazard />}
        <ReactionSparks active={action === "jump" || action === "point"} />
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

      {actionSticker[action] && (
        <div className="absolute right-[8%] top-[35%] z-10 -rotate-6 rounded-full border-[3px] border-white bg-roblox-yellow px-4 py-2 text-sm font-black text-black shadow-[0_5px_0_#111] animate-bounce sm:text-lg">
          {actionSticker[action]}
        </div>
      )}

      {captionText && (
        <div
          aria-live="polite"
          aria-atomic="true"
          className="absolute bottom-[14%] left-0 right-0 z-20 flex justify-center px-4 pointer-events-none"
        >
          <div className="max-w-[92%] rounded-xl border-2 border-yellow-300 bg-black/90 px-4 py-3 text-center text-lg font-black leading-snug shadow-[0_4px_0_#111,0_0_20px_#000] [text-shadow:1px_2px_0_#111] sm:text-2xl">
            {captionWords.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className={index === activeWordIndex ? "text-yellow-300" : "text-white"}
              >
                {index > 0 ? " " : ""}
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {currentTime < 2 && title && (
        <div className="absolute top-[18%] left-0 right-0 z-10 flex justify-center px-4 pointer-events-none">
          <div className="max-w-[90%] -rotate-2 rounded-xl border-2 border-white bg-roblox-blue px-5 py-2 text-center text-lg font-black leading-tight text-white shadow-[0_5px_0_#07508a,0_10px_24px_#0008] sm:text-2xl">
            {title}
          </div>
        </div>
      )}

      {currentTime >= totalDuration - 2 && totalDuration > 0 && (
        <div className="absolute left-0 right-0 top-[24%] z-10 flex justify-center px-5 pointer-events-none">
          <div className="rounded-2xl border-2 border-white/90 bg-roblox-yellow px-5 py-3 text-center text-base font-black text-black shadow-[0_6px_0_#111] sm:text-xl">
            YOUR TURN: WHAT HAPPENS NEXT?
          </div>
        </div>
      )}
    </div>
  );
}
