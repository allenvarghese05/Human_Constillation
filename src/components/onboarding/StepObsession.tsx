"use client";

// components/onboarding/StepObsession.tsx
// Step 1: "What are you most obsessed with right now?"

import { useState } from "react";
import { motion } from "framer-motion";

interface StepObsessionProps {
  onComplete: (obsession: string) => void;
}

export default function StepObsession({ onComplete }: StepObsessionProps) {
  const [answer, setAnswer] = useState("");

  const handleSubmit = () => {
    const trimmed = answer.trim();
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
          fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
          fontWeight: 600,
          color: "#f0f0fa",
          lineHeight: 1.2,
          marginBottom: "2.5rem",
        }}
      >
        What are you most obsessed with right now?
      </motion.h2>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: [0, 0, 0.2, 1] }}
      >
        <input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="don't overthink it"
          autoFocus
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
            transition: "border-color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onFocus={(e) => (e.target.style.borderBottomColor = "#6c8eff")}
          onBlur={(e) => (e.target.style.borderBottomColor = "#3d55cc")}
        />
      </motion.div>
    </div>
  );
}
