"use client";

// app/graph/page.tsx
// Main graph view — full-screen 3D constellation

import { useState, useCallback } from "react";
import GraphCanvas from "@/components/graph/GraphCanvas";
import ConnectionCard from "@/components/graph/ConnectionCard";
import { GraphEdge } from "@/types/database";
import { fakeNodes } from "@/lib/fake-data";

interface HoveredNodeData {
  id: string;
  name: string;
  edges: GraphEdge[];
  pairSimilarity: number;
}

export default function GraphPage() {
  const [hoveredData, setHoveredData] = useState<HoveredNodeData | null>(null);

  const handleHoveredNode = useCallback(
    (data: HoveredNodeData | null) => {
      setHoveredData(data);
    },
    []
  );

  const nodeCount = fakeNodes.length;

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {/* Full-screen graph */}
      <GraphCanvas
        edgeMode="offset"
        onHoveredNode={handleHoveredNode}
      />

      {/* Connection card overlay */}
      <ConnectionCard
        hoveredNodeName={hoveredData?.name ?? ""}
        edges={hoveredData?.edges ?? []}
        pairSimilarity={hoveredData?.pairSimilarity ?? 0}
        visible={hoveredData !== null}
      />

      {/* HUD — bottom left: wordmark */}
      <div
        style={{
          position: "fixed",
          bottom: "1.5rem",
          left: "1.5rem",
          fontFamily: "'Syne', sans-serif",
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "rgba(240, 240, 250, 0.3)",
          letterSpacing: "0.05em",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        Human Constellations
      </div>

      {/* HUD — bottom right: node count */}
      <div
        style={{
          position: "fixed",
          bottom: "1.5rem",
          right: "1.5rem",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.7rem",
          color: "rgba(240, 240, 250, 0.25)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {nodeCount} souls mapped
      </div>
    </div>
  );
}
