"use client";

// app/page.tsx — Landing Page
// Full-screen animated graph behind headline + CTA
// Graph is interactive (subtle hover glow) but no tooltips or connection cards

import { useState } from "react";
import Link from "next/link";
import GraphCanvas from "@/components/graph/GraphCanvas";

export default function LandingPage() {
  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {/* Full-screen graph background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
        }}
      >
        <GraphCanvas edgeMode="overlap" landingMode />
      </div>

      {/* Content overlay */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          textAlign: "center",
          padding: "2rem",
          pointerEvents: "none",
        }}
      >
        {/* Headline */}
        <h1
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
            color: "#f0f0fa",
            maxWidth: "800px",
            marginBottom: "1.5rem",
          }}
        >
          Discover where you exist in the constellation of people.
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "1.125rem",
            color: "#8888aa",
            maxWidth: "500px",
            lineHeight: 1.6,
            marginBottom: "2.5rem",
          }}
        >
          An AI maps your identity into a living universe of connections.
        </p>

        {/* CTA Button */}
        <Link
          href="/auth"
          style={{
            pointerEvents: "auto",
            display: "inline-block",
            padding: "0.875rem 2.5rem",
            background: "#6c8eff",
            color: "#ffffff",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "1rem",
            fontWeight: 500,
            letterSpacing: "0.02em",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            textDecoration: "none",
            transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow =
              "0 8px 24px rgba(108, 142, 255, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          Enter the Network
        </Link>
      </div>
    </div>
  );
}
