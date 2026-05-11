"use client";

// components/onboarding/StepBio.tsx
// Step 5: "Describe yourself. One sentence."

import { useState } from "react";
import { motion } from "framer-motion";

interface StepBioProps {
  onComplete: (bio: string) => void;
}

export default function StepBio({ onComplete }: StepBioProps) {
  const [bio, setBio] = useState("");

  const handleSubmit = () => {
    const trimmed = bio.trim();
    if (trimmed.length > 0) {
      onComplete(trimmed);
    }
  };

  return (
    <div style={{ textAlign: "center", maxWidth: "600px" }}>
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0, 0, 0.2, 1] }}
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "clamp(1.3rem, 3vw, 2rem)",
          fontWeight: 600,
          color: "#f0f0fa",
          lineHeight: 1.3,
          marginBottom: "2.5rem",
        }}
      >
        Describe yourself. One sentence. No pressure to be impressive.
      </motion.h2>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: [0, 0, 0.2, 1] }}
      >
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="I'm a _______ obsessed with _______ and _______."
          rows={3}
          style={{
            background: "rgba(14, 14, 36, 0.4)",
            border: "1px solid #3d55cc",
            borderRadius: "4px",
            color: "#f0f0fa",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "1.1rem",
            padding: "1rem",
            width: "100%",
            maxWidth: "500px",
            outline: "none",
            caretColor: "#6c8eff",
            resize: "none",
            lineHeight: 1.6,
            transition: "border-color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#6c8eff")}
          onBlur={(e) => (e.target.style.borderColor = "#3d55cc")}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: bio.trim().length > 0 ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ marginTop: "2rem" }}
      >
        <button
          onClick={handleSubmit}
          disabled={bio.trim().length === 0}
          style={{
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
            transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          Enter the Universe
        </button>
      </motion.div>
    </div>
  );
}
