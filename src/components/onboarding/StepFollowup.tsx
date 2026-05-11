"use client";

// components/onboarding/StepFollowup.tsx
// Step 2: AI-generated follow-up question

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface StepFollowupProps {
  obsession: string;
  onComplete: (question: string, answer: string) => void;
}

export default function StepFollowup({
  obsession,
  onComplete,
}: StepFollowupProps) {
  const [question, setQuestion] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchQuestion() {
      try {
        const res = await fetch("/api/onboarding/followup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ obsession }),
        });
        const data = await res.json();
        setQuestion(data.question);
      } catch {
        setQuestion(
          "What draws you to it — the process or the outcome?"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchQuestion();
  }, [obsession]);

  const handleSubmit = () => {
    const trimmed = answer.trim();
    if (trimmed.length > 0 && question) {
      onComplete(question, trimmed);
    }
  };

  return (
    <div style={{ textAlign: "center", maxWidth: "600px" }}>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "center",
              padding: "2rem",
            }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "#6c8eff",
                }}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="question"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0, 0, 0.2, 1] }}
          >
            <h2
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                fontWeight: 600,
                color: "#f0f0fa",
                lineHeight: 1.2,
                marginBottom: "2.5rem",
              }}
            >
              {question}
            </h2>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.15,
                ease: [0, 0, 0.2, 1],
              }}
            >
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="take your time"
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
