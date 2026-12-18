"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BlockyCharacterProps {
  action?: "idle" | "walk" | "jump" | "wave" | "look" | "point";
  position?: [number, number, number];
  color?: string;
}

export function BlockyCharacter({
  action = "idle",
  position = [0, 0, 0],
  color = "#00A2FF",
}: BlockyCharacterProps) {
  const group = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Mesh>(null);
  const rightArm = useRef<THREE.Mesh>(null);
  const leftLeg = useRef<THREE.Mesh>(null);
  const rightLeg = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;

    // Reset
    if (leftArm.current) leftArm.current.rotation.x = 0;
    if (rightArm.current) rightArm.current.rotation.x = 0;
    if (leftLeg.current) leftLeg.current.rotation.x = 0;
    if (rightLeg.current) rightLeg.current.rotation.x = 0;
    group.current.position.y = position[1];

    switch (action) {
      case "idle":
        group.current.rotation.y = Math.sin(t * 0.5) * 0.1;
        break;
      case "walk":
        if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * 6) * 0.6;
        if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * 6 + Math.PI) * 0.6;
        if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * 6 + Math.PI) * 0.4;
        if (rightArm.current) rightArm.current.rotation.x = Math.sin(t * 6) * 0.4;
        break;
      case "jump":
        group.current.position.y = position[1] + Math.abs(Math.sin(t * 4)) * 1.2;
        break;
      case "wave":
        if (rightArm.current) {
          rightArm.current.rotation.z = -Math.PI / 2 + Math.sin(t * 8) * 0.5;
        }
        break;
      case "look":
        group.current.rotation.y = Math.sin(t * 1.5) * 0.8;
        break;
      case "point":
        if (rightArm.current) {
          rightArm.current.rotation.x = -Math.PI / 2.2;
          rightArm.current.rotation.z = -0.3;
        }
        break;
    }
  });

  return (
    <group ref={group} position={position}>
      {/* Head */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[0.7, 0.7, 0.7]} />
        <meshStandardMaterial color="#FFDBAC" />
      </mesh>

      {/* Face details */}
      <mesh position={[-0.15, 1.7, 0.36]}>
        <boxGeometry args={[0.12, 0.12, 0.05]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.15, 1.7, 0.36]}>
        <boxGeometry args={[0.12, 0.12, 0.05]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 1.5, 0.36]}>
        <boxGeometry args={[0.25, 0.08, 0.05]} />
        <meshStandardMaterial color="#E85D75" />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.9, 1.0, 0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArm} position={[-0.6, 0.9, 0]} castShadow>
        <boxGeometry args={[0.3, 0.9, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh ref={rightArm} position={[0.6, 0.9, 0]} castShadow>
        <boxGeometry args={[0.3, 0.9, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLeg} position={[-0.25, 0.15, 0]} castShadow>
        <boxGeometry args={[0.35, 0.7, 0.35]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
      <mesh ref={rightLeg} position={[0.25, 0.15, 0]} castShadow>
        <boxGeometry args={[0.35, 0.7, 0.35]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
    </group>
  );
}
