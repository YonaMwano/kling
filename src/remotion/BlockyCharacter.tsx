"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BlockyCharacterProps {
  action?: "idle" | "walk" | "jump" | "wave" | "look" | "point";
  position?: [number, number, number];
  color?: string;
  accessory?: "cap" | "crown" | "headphones";
}

export function BlockyCharacter({
  action = "idle",
  position = [0, 0, 0],
  color = "#00A2FF",
  accessory = "cap",
}: BlockyCharacterProps) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const walking = action === "walk" ? Math.sin(t * 7) * 0.65 : 0;

    if (leftArm.current) leftArm.current.rotation.set(walking * -0.65, 0, 0.04);
    if (rightArm.current) rightArm.current.rotation.set(walking * 0.65, 0, -0.04);
    if (leftLeg.current) leftLeg.current.rotation.x = walking;
    if (rightLeg.current) rightLeg.current.rotation.x = -walking;
    if (head.current) head.current.rotation.set(0, 0, 0);
    group.current.position.y = position[1] + (action === "jump" ? Math.abs(Math.sin(t * 5)) * 1.15 : Math.sin(t * 2) * 0.035);
    group.current.rotation.y = action === "idle" ? Math.sin(t * 0.7) * 0.08 : 0;

    switch (action) {
      case "wave":
        if (rightArm.current) rightArm.current.rotation.z = 2.3 + Math.sin(t * 10) * 0.22;
        break;
      case "look":
        if (head.current) head.current.rotation.y = Math.sin(t * 2) * 0.65;
        break;
      case "point":
        if (rightArm.current) rightArm.current.rotation.set(-1.25, 0, -0.5);
        break;
    }
  });

  return (
    <group ref={group} position={position}>
      <group ref={head} position={[0, 1.35, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
          <meshStandardMaterial color="#FFDBAC" />
        </mesh>
        <mesh position={[-0.16, 0.32, 0.37]}>
          <boxGeometry args={[0.13, 0.15, 0.05]} />
          <meshStandardMaterial color="#20252B" />
        </mesh>
        <mesh position={[0.16, 0.32, 0.37]}>
          <boxGeometry args={[0.13, 0.15, 0.05]} />
          <meshStandardMaterial color="#20252B" />
        </mesh>
        <mesh position={[0, 0.08, 0.38]}>
          <boxGeometry args={[0.24, 0.07, 0.05]} />
          <meshStandardMaterial color="#B94755" />
        </mesh>
        {accessory === "cap" && (
          <>
            <mesh position={[0, 0.65, 0]} castShadow>
              <boxGeometry args={[0.76, 0.2, 0.76]} />
              <meshStandardMaterial color="#E2231A" />
            </mesh>
            <mesh position={[0, 0.55, 0.42]}>
              <boxGeometry args={[0.82, 0.08, 0.32]} />
              <meshStandardMaterial color="#C51B15" />
            </mesh>
          </>
        )}
        {accessory === "crown" && (
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.36, 0.24, 5]} />
            <meshStandardMaterial color="#F5CD30" metalness={0.45} roughness={0.35} />
          </mesh>
        )}
        {accessory === "headphones" && (
          <>
            <mesh position={[-0.41, 0.26, 0]}>
              <boxGeometry args={[0.16, 0.42, 0.3]} />
              <meshStandardMaterial color="#262B35" />
            </mesh>
            <mesh position={[0.41, 0.26, 0]}>
              <boxGeometry args={[0.16, 0.42, 0.3]} />
              <meshStandardMaterial color="#262B35" />
            </mesh>
            <mesh position={[0, 0.58, 0]}>
              <boxGeometry args={[0.68, 0.1, 0.16]} />
              <meshStandardMaterial color="#262B35" />
            </mesh>
          </>
        )}
      </group>

      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.9, 1.0, 0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.42, -0.31]} castShadow>
        <boxGeometry args={[0.58, 0.64, 0.28]} />
        <meshStandardMaterial color="#7B5237" />
      </mesh>
      <mesh position={[0, 0.25, 0.27]}>
        <boxGeometry args={[0.8, 0.12, 0.06]} />
        <meshStandardMaterial color="#F5CD30" />
      </mesh>

      <group ref={leftArm} position={[-0.57, 1.27, 0]}>
        <mesh position={[0, -0.43, 0]} castShadow>
          <boxGeometry args={[0.3, 0.86, 0.32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, -0.82, 0]}>
          <boxGeometry args={[0.3, 0.18, 0.32]} />
          <meshStandardMaterial color="#FFDBAC" />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.57, 1.27, 0]}>
        <mesh position={[0, -0.43, 0]} castShadow>
          <boxGeometry args={[0.3, 0.86, 0.32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, -0.82, 0]}>
          <boxGeometry args={[0.3, 0.18, 0.32]} />
          <meshStandardMaterial color="#FFDBAC" />
        </mesh>
      </group>

      <group ref={leftLeg} position={[-0.24, 0.5, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.35, 0.68, 0.36]} />
          <meshStandardMaterial color="#2C3E50" />
        </mesh>
        <mesh position={[0, -0.66, 0.08]}>
          <boxGeometry args={[0.39, 0.16, 0.52]} />
          <meshStandardMaterial color="#171B22" />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.24, 0.5, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.35, 0.68, 0.36]} />
          <meshStandardMaterial color="#2C3E50" />
        </mesh>
        <mesh position={[0, -0.66, 0.08]}>
          <boxGeometry args={[0.39, 0.16, 0.52]} />
          <meshStandardMaterial color="#171B22" />
        </mesh>
      </group>
    </group>
  );
}
