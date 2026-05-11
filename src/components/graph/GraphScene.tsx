"use client";

// components/graph/GraphScene.tsx
// Full 3D scene assembly — nodes, edges, environment, camera
// This is the core visual component of the entire product

import { useRef, useCallback, useEffect, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Sparkles } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import GraphNode from "./GraphNode";
import GraphEdges, { EdgeMode } from "./GraphEdges";
import {
  fakeNodes,
  fakeEdges,
  CURRENT_USER_ID,
  getConnectedNodeIds,
  getEdgesBetween,
  getPairSimilarity,
} from "@/lib/fake-data";
import { GraphEdge } from "@/types/database";

interface GraphSceneProps {
  edgeMode: EdgeMode;
  landingMode?: boolean;
  onHoveredNode?: (data: {
    id: string;
    name: string;
    edges: GraphEdge[];
    pairSimilarity: number;
  } | null) => void;
}

// Camera controller — handles initial GSAP drift then hands off to OrbitControls
function CameraController({ landingMode }: { landingMode: boolean }) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    // Start position
    camera.position.set(0, 30, 80);
    camera.lookAt(0, 0, 0);

    // Disable controls during intro
    if (controlsRef.current) {
      controlsRef.current.enabled = false;
    }

    // GSAP drift toward graph over 3 seconds
    const targetPos = landingMode
      ? { x: 0, y: 15, z: 60 }
      : { x: 0, y: 8, z: 45 };

    gsap.to(camera.position, {
      ...targetPos,
      duration: 3,
      ease: "power2.inOut",
      onUpdate: () => {
        camera.lookAt(0, 0, 0);
      },
      onComplete: () => {
        // Hand off to OrbitControls
        if (controlsRef.current) {
          controlsRef.current.enabled = true;
        }
      },
    });
  }, [camera, landingMode]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={10}
      maxDistance={200}
      autoRotate={landingMode}
      autoRotateSpeed={0.3}
      enablePan={!landingMode}
    />
  );
}

export default function GraphScene({
  edgeMode,
  landingMode = false,
  onHoveredNode,
}: GraphSceneProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Pre-compute connection counts for node sizing
  const connectionCounts = useRef(
    new Map<string, number>(
      fakeNodes.map((node) => [
        node.id,
        fakeEdges.filter(
          (e) => e.source === node.id || e.target === node.id
        ).length,
      ])
    )
  );

  // Pre-compute which nodes are connected to the current user
  const connectedToCurrentUser = useRef(getConnectedNodeIds(CURRENT_USER_ID));

  const handleHoverStart = useCallback(
    (id: string) => {
      if (landingMode) {
        setHoveredNodeId(id);
        return;
      }
      setHoveredNodeId(id);

      // If hovered node is connected to current user, report edges
      if (
        id !== CURRENT_USER_ID &&
        connectedToCurrentUser.current.has(id)
      ) {
        const edges = getEdgesBetween(CURRENT_USER_ID, id);
        const pairSimilarity = getPairSimilarity(CURRENT_USER_ID, id);
        const node = fakeNodes.find((n) => n.id === id);
        onHoveredNode?.({
          id,
          name: node?.display_name ?? "",
          edges,
          pairSimilarity,
        });
      } else {
        onHoveredNode?.(null);
      }
    },
    [landingMode, onHoveredNode]
  );

  const handleHoverEnd = useCallback(() => {
    setHoveredNodeId(null);
    onHoveredNode?.(null);
  }, [onHoveredNode]);

  return (
    <>
      {/* Environment */}
      <color attach="background" args={["#030308"]} />
      <fog attach="fog" args={["#030308", 80, 200]} />

      {/* Lighting */}
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 0]} intensity={2} color="#6c8eff" />

      {/* Background */}
      <Stars
        radius={150}
        depth={60}
        count={3000}
        factor={4}
        saturation={0.3}
        fade
      />
      <Sparkles
        count={200}
        scale={[100, 100, 100]}
        size={0.3}
        speed={0.2}
        color="#6c8eff"
        opacity={0.3}
      />

      {/* Camera */}
      <CameraController landingMode={landingMode} />

      {/* Edges (rendered behind nodes) */}
      <GraphEdges
        nodes={fakeNodes}
        edges={fakeEdges}
        hoveredNodeId={hoveredNodeId}
        currentUserId={CURRENT_USER_ID}
        edgeMode={edgeMode}
      />

      {/* Nodes */}
      {fakeNodes.map((node) => (
        <GraphNode
          key={node.id}
          id={node.id}
          position={[node.x, node.y, node.z]}
          displayName={node.display_name}
          isCurrentUser={node.isCurrentUser}
          connectionCount={connectionCounts.current.get(node.id) ?? 0}
          isHovered={hoveredNodeId === node.id}
          isConnectedToHovered={
            hoveredNodeId !== null &&
            (getEdgesBetween(node.id, hoveredNodeId).length > 0 ||
              node.id === hoveredNodeId)
          }
          onHoverStart={handleHoverStart}
          onHoverEnd={handleHoverEnd}
          landingMode={landingMode}
        />
      ))}
    </>
  );
}
