"use client";

// components/graph/ConnectionCard.tsx
// 2D fixed-position overlay showing shared signals between current user and hovered node
// Positioned relative to the viewport, not in 3D space

import { useMemo, useEffect, useState } from "react";
import { GraphEdge } from "@/types/database";

interface ConnectionCardProps {
  hoveredNodeName: string;
  edges: GraphEdge[]; // All edges between current user and hovered node
  pairSimilarity: number;
  visible: boolean;
}

function getCopy(name: string, similarity: number): string {
  if (similarity >= 0.75) return `You and ${name} move in the same orbit.`;
  if (similarity >= 0.5) return `You and ${name} share some of the same sky.`;
  return `You and ${name} cross paths here.`;
}

export default function ConnectionCard({
  hoveredNodeName,
  edges,
  pairSimilarity,
  visible,
}: ConnectionCardProps) {
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      setIsAnimatingOut(false);
    } else if (shouldRender) {
      // Delay unmount by 300ms for fade-out
      setIsAnimatingOut(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsAnimatingOut(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [visible, shouldRender]);

  // Separate personality and interest signals
  const { personalitySignals, interestSignals } = useMemo(() => {
    const personality: Array<{
      value: string;
      isPrimary: boolean;
    }> = [];
    const interests: Array<{ value: string; isPrimary: boolean }> = [];

    // Deduplicate by signal_value
    const seen = new Set<string>();
    for (const edge of edges) {
      const key = `${edge.signal_type}:${edge.signal_value}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const entry = {
        value: edge.signal_value,
        isPrimary: edge.is_primary_driver,
      };
      if (edge.signal_type === "personality") {
        personality.push(entry);
      } else {
        interests.push(entry);
      }
    }

    // Sort: primary drivers first
    personality.sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
    interests.sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));

    return { personalitySignals: personality, interestSignals: interests };
  }, [edges]);

  if (!shouldRender || edges.length === 0) return null;

  const copy = getCopy(hoveredNodeName, pairSimilarity);

  return (
    <div
      style={{
        position: "fixed",
        right: "2rem",
        top: "50%",
        transform: "translateY(-50%)",
        background: "rgba(7, 7, 26, 0.92)",
        border: "1px solid rgba(108, 142, 255, 0.25)",
        borderRadius: "2px",
        padding: "1.25rem 1.5rem",
        minWidth: "220px",
        maxWidth: "280px",
        backdropFilter: "blur(12px)",
        pointerEvents: "none",
        zIndex: 50,
        animation: isAnimatingOut
          ? "card-exit 300ms cubic-bezier(0.4, 0, 1, 1) forwards"
          : "card-enter 150ms cubic-bezier(0, 0, 0.2, 1) forwards",
      }}
    >
      {/* Copy */}
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "0.9rem",
          fontWeight: 600,
          color: "#f0f0fa",
          lineHeight: 1.35,
          marginBottom: "1rem",
        }}
      >
        {copy}
      </div>

      {/* Personality section */}
      {personalitySignals.length > 0 && (
        <div style={{ marginBottom: "0.75rem" }}>
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.65rem",
              fontWeight: 500,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#44445a",
              marginBottom: "0.4rem",
            }}
          >
            how you think
          </div>
          {personalitySignals.map((s) => (
            <div
              key={s.value}
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.8rem",
                color: s.isPrimary ? "#ffb347" : "#8888aa",
                lineHeight: 1.8,
              }}
            >
              {s.isPrimary ? "✦" : "·"} {formatSignalValue(s.value)}
            </div>
          ))}
        </div>
      )}

      {/* Interest section */}
      {interestSignals.length > 0 && (
        <div>
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.65rem",
              fontWeight: 500,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#44445a",
              marginBottom: "0.4rem",
            }}
          >
            what you&apos;re into
          </div>
          {interestSignals.map((s) => (
            <div
              key={s.value}
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.8rem",
                color: s.isPrimary ? "#ffb347" : "#8888aa",
                lineHeight: 1.8,
              }}
            >
              {s.isPrimary ? "✦" : "·"} {s.value}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatSignalValue(value: string): string {
  const map: Record<string, string> = {
    bookshelf: "the bookshelf type",
    knows_everyone: "the connector",
    late_night: "late night",
    early_morning: "early morning",
    the_feeling: "the feeling",
    the_idea: "the idea",
  };
  return map[value] ?? value;
}
