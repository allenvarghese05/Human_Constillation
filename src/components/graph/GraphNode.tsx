"use client";

// components/graph/GraphNode.tsx
// Individual node — glowing sphere with pulse animation and hover spring scale

import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useSpring, animated } from "@react-spring/three";
import * as THREE from "three";

interface GraphNodeProps {
  id: string;
  position: [number, number, number];
  displayName: string;
  isCurrentUser: boolean;
  connectionCount: number;
  isHovered: boolean;
  isConnectedToHovered: boolean;
  onHoverStart: (id: string) => void;
  onHoverEnd: () => void;
  landingMode?: boolean; // Landing page: subtle glow only, no tooltips
}

export default function GraphNode({
  id,
  position,
  displayName,
  isCurrentUser,
  connectionCount,
  isHovered,
  isConnectedToHovered,
  onHoverStart,
  onHoverEnd,
  landingMode = false,
}: GraphNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  // Node size: more connections = slightly larger, capped at 1.2
  const baseRadius = 0.4;
  const nodeRadius = Math.min(1.2, baseRadius + connectionCount * 0.02);

  // Random pulse offset so nodes don't all pulse in sync (0–3s)
  const pulseOffset = useMemo(() => Math.random() * 3, []);

  // Colors
  const nodeColor = isCurrentUser ? "#fff8e7" : "#6c8eff";
  const emissiveColor = isCurrentUser ? "#fff8e7" : "#6c8eff";
  const glowColor = isCurrentUser ? "#fff8e7" : "#6c8eff";

  // Spring animation for hover scale
  const { scale } = useSpring({
    scale: isHovered ? 1.4 : isConnectedToHovered ? 1.15 : 1,
    config: { stiffness: 300, damping: 30 },
  });

  // Pulse animation via useFrame
  useFrame((state) => {
    if (!meshRef.current || !glowRef.current) return;

    const t = state.clock.elapsedTime + pulseOffset;
    const pulse = Math.sin(t * ((2 * Math.PI) / 3)) * 0.5 + 0.5; // 3s period

    // Opacity pulse: 0.8 → 1.0
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.8 + pulse * 0.2;
    mat.emissiveIntensity = 0.4 + pulse * 0.3;

    // Glow pulse
    const glowMat = glowRef.current.material as THREE.MeshBasicMaterial;
    glowMat.opacity = 0.04 + pulse * 0.02;

    // Brighten if hovered
    if (isHovered) {
      mat.emissiveIntensity = 1.0;
      glowMat.opacity = 0.12;
    }
  });

  return (
    <animated.group position={position} scale={scale}>
      {/* Core sphere */}
      <mesh
        ref={meshRef}
        onPointerEnter={(e) => {
          e.stopPropagation();
          onHoverStart(id);
        }}
        onPointerLeave={(e) => {
          e.stopPropagation();
          onHoverEnd();
        }}
      >
        <sphereGeometry args={[nodeRadius, 16, 16]} />
        <meshStandardMaterial
          color={nodeColor}
          emissive={emissiveColor}
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[nodeRadius * 2.5, 8, 8]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Name tooltip — only on hover, not in landing mode */}
      {isHovered && !landingMode && (
        <Html
          distanceFactor={10}
          position={[0, nodeRadius + 0.8, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: "rgba(7, 7, 26, 0.9)",
              border: "1px solid rgba(108, 142, 255, 0.3)",
              borderRadius: "2px",
              padding: "4px 10px",
              color: "#f0f0fa",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.75rem",
              whiteSpace: "nowrap",
              backdropFilter: "blur(8px)",
              pointerEvents: "none",
            }}
          >
            {isCurrentUser ? "You" : displayName}
          </div>
        </Html>
      )}
    </animated.group>
  );
}
