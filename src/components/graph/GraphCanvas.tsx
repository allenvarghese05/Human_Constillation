"use client";

// components/graph/GraphCanvas.tsx
// R3F Canvas wrapper — configures WebGL context and provides the Canvas element

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import GraphScene from "./GraphScene";
import { EdgeMode } from "./GraphEdges";
import { GraphEdge } from "@/types/database";

interface GraphCanvasProps {
  edgeMode: EdgeMode;
  landingMode?: boolean;
  onHoveredNode?: (data: {
    id: string;
    name: string;
    edges: GraphEdge[];
    pairSimilarity: number;
  } | null) => void;
}

export default function GraphCanvas({
  edgeMode,
  landingMode = false,
  onHoveredNode,
}: GraphCanvasProps) {
  return (
    <Canvas
      camera={{
        position: [0, 30, 80],
        fov: 60,
        near: 0.1,
        far: 500,
      }}
      style={{
        width: "100%",
        height: "100%",
        cursor: landingMode ? "crosshair" : "grab",
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      dpr={[1, 2]} // Cap pixel ratio for performance
    >
      <Suspense fallback={null}>
        <GraphScene
          edgeMode={edgeMode}
          landingMode={landingMode}
          onHoveredNode={onHoveredNode}
        />
      </Suspense>
    </Canvas>
  );
}
