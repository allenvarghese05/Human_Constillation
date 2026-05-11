"use client";

// components/graph/GraphEdges.tsx
// Renders all edges as lines between nodes
// Supports two modes: "overlap" (lines stack) and "offset" (parallel lines spread apart)
// Toggle via the `edgeMode` prop to compare

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { GraphEdge, GraphNode } from "@/types/database";

export type EdgeMode = "overlap" | "offset";

interface GraphEdgesProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  hoveredNodeId: string | null;
  currentUserId: string;
  edgeMode: EdgeMode;
}

interface EdgeRenderData {
  start: THREE.Vector3;
  end: THREE.Vector3;
  color: string;
  opacity: number;
  lineWidth: number;
  isHighlighted: boolean;
}

export default function GraphEdges({
  nodes,
  edges,
  hoveredNodeId,
  currentUserId,
  edgeMode,
}: GraphEdgesProps) {
  // Build a lookup map for node positions
  const nodeMap = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    for (const node of nodes) {
      map.set(node.id, new THREE.Vector3(node.x, node.y, node.z));
    }
    return map;
  }, [nodes]);

  // Group edges by pair for offset calculation
  const edgesByPair = useMemo(() => {
    const map = new Map<string, GraphEdge[]>();
    for (const edge of edges) {
      const key = [edge.source, edge.target].sort().join("::");
      const arr = map.get(key) ?? [];
      arr.push(edge);
      map.set(key, arr);
    }
    return map;
  }, [edges]);

  // Compute render data for each edge
  const renderData = useMemo(() => {
    const result: EdgeRenderData[] = [];

    for (const [pairKey, pairEdges] of edgesByPair) {
      const [idA, idB] = pairKey.split("::");
      const posA = nodeMap.get(idA);
      const posB = nodeMap.get(idB);
      if (!posA || !posB) continue;

      // Is this pair highlighted? (current user hovering a connected node)
      const isHighlighted =
        hoveredNodeId !== null &&
        ((idA === currentUserId && idB === hoveredNodeId) ||
          (idB === currentUserId && idA === hoveredNodeId));

      // Compute offset direction for this pair (perpendicular to the edge)
      let offsetDir = new THREE.Vector3();
      if (edgeMode === "offset" && pairEdges.length > 1) {
        const edgeDir = new THREE.Vector3()
          .subVectors(posB, posA)
          .normalize();
        // Find a perpendicular vector
        const up = new THREE.Vector3(0, 1, 0);
        offsetDir = new THREE.Vector3().crossVectors(edgeDir, up).normalize();
        // If edge is nearly vertical, use a different reference
        if (offsetDir.length() < 0.1) {
          const right = new THREE.Vector3(1, 0, 0);
          offsetDir = new THREE.Vector3()
            .crossVectors(edgeDir, right)
            .normalize();
        }
      }

      pairEdges.forEach((edge, edgeIdx) => {
        // Base visual weight from pair_similarity
        const baseOpacity = 0.05 + edge.pair_similarity * 0.35;
        const baseWidth = 0.3 + edge.pair_similarity * 0.5;

        // Primary driver boost
        const edgeColor = edge.is_primary_driver ? "#ffb347" : "#6c8eff";
        let opacity = edge.is_primary_driver
          ? baseOpacity * 1.6
          : baseOpacity;
        let lineWidth = edge.is_primary_driver
          ? baseWidth * 1.4
          : baseWidth;

        // Highlight on hover
        if (isHighlighted) {
          opacity = edge.is_primary_driver ? 0.9 : 0.7;
          lineWidth = edge.is_primary_driver
            ? baseWidth * 2.0
            : baseWidth * 1.6;
        }

        // Compute positions (with offset if in offset mode)
        let start = posA.clone();
        let end = posB.clone();

        if (edgeMode === "offset" && pairEdges.length > 1) {
          const totalEdges = pairEdges.length;
          const spacing = 0.25; // gap between parallel lines
          const offsetAmount =
            (edgeIdx - (totalEdges - 1) / 2) * spacing;
          const offset = offsetDir.clone().multiplyScalar(offsetAmount);
          start = start.add(offset.clone());
          end = end.add(offset.clone());
        }

        result.push({
          start,
          end,
          color: edgeColor,
          opacity: Math.min(1, opacity),
          lineWidth: Math.min(3, lineWidth),
          isHighlighted,
        });
      });
    }

    return result;
  }, [edgesByPair, nodeMap, hoveredNodeId, currentUserId, edgeMode]);

  return (
    <group>
      {renderData.map((edge, i) => (
        <Line
          key={i}
          points={[edge.start, edge.end]}
          color={edge.color}
          transparent
          opacity={edge.opacity}
          lineWidth={edge.lineWidth}
        />
      ))}
    </group>
  );
}
