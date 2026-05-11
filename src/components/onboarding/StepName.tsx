"use client";

// components/onboarding/StepName.tsx
// Step 0: "What should we call you in the universe?"

import { useState } from "react";
import { motion } from "framer-motion";

interface StepNameProps {
  onComplete: (name: string) => void;
}

export default function StepName({ onComplete }: StepNameProps) {
  const [name, setName] = useState("");
  const [showQuestion, setShowQuestion] = useState(false);

  // Show intro first, then question after 1.5s
  useState(() => {
    const timer = setTimeout(() => setShowQuestion(true), 1500);
    return () => clearTimeout(timer);
  });

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed.length >= 2 && trimmed.length <= 30) {
      onComplete(trimmed);
    }
  };

  return (
    <div style={{ textAlign: "center", maxWidth: "600px" }}>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] }}
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "1rem",
          color: "#8888aa",
          marginBottom: "2rem",
        }}
      >
        Before we place you in the universe, we need to understand you.
      </motion.p>

      {showQuestion && (
        <>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0, 0, 0.2, 1] }}
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
              fontWeight: 600,
              color: "#f0f0fa",
              lineHeight: 1.2,
              marginBottom: "2.5rem",
            }}
          >
            What should we call you in the universe?
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0, 0, 0.2, 1] }}
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="first name is fine"
              autoFocus
              maxLength={30}
              style={{
                background: "transparent",
                border: "none",
                borderBottom: "1px solid #3d55cc",
                color: "#f0f0fa",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "1.25rem",
                padding: "0.75rem 0",
                width: "100%",
                maxWidth: "400px",
                outline: "none",
                caretColor: "#6c8eff",
                textAlign: "center",
                transition:
                  "border-color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onFocus={(e) =>
                (e.target.style.borderBottomColor = "#6c8eff")
              }
              onBlur={(e) =>
                (e.target.style.borderBottomColor = "#3d55cc")
              }
            />
          </motion.div>
        </>
      )}
    </div>
  );
}
