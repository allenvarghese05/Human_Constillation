"use client";

// components/onboarding/StepInterests.tsx
// Step 3: Interest chip selection — 14 categories, min 2, + custom chip

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { INTEREST_CATEGORIES } from "@/types/database";

interface StepInterestsProps {
  onComplete: (interests: string[]) => void;
}

export default function StepInterests({ onComplete }: StepInterestsProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [customInput, setCustomInput] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const toggleInterest = (interest: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(interest)) {
        next.delete(interest);
      } else {
        next.add(interest);
      }
      return next;
    });
  };

  const addCustom = () => {
    const trimmed = customInput.trim();
    if (trimmed && !selected.has(trimmed)) {
      setSelected((prev) => new Set(prev).add(trimmed));
      setCustomInput("");
      setShowCustom(false);
    }
  };

  const handleContinue = () => {
    if (selected.size >= 2) {
      onComplete(Array.from(selected));
    }
  };

  // Stagger animation container
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.04,
      },
    },
  };

  const chipVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.3, ease: [0, 0, 0.2, 1] as [number, number, number, number] },
    },
  };

  return (
    <div style={{ textAlign: "center", maxWidth: "640px" }}>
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
        Pick everything that pulls at you.
      </motion.h2>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          justifyContent: "center",
          marginBottom: "2rem",
        }}
      >
        {INTEREST_CATEGORIES.map((interest) => {
          const isSelected = selected.has(interest);
          return (
            <motion.button
              key={interest}
              variants={chipVariants}
              onClick={() => toggleInterest(interest)}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: "0.6rem 1.2rem",
                borderRadius: "100px",
                border: `1px solid ${isSelected ? "#6c8eff" : "rgba(108, 142, 255, 0.25)"}`,
                background: isSelected
                  ? "rgba(108, 142, 255, 0.15)"
                  : "transparent",
                color: isSelected ? "#6c8eff" : "#8888aa",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                cursor: "pointer",
                transition: "all 150ms cubic-bezier(0.4, 0, 0.2, 1)",
                userSelect: "none",
                boxShadow: isSelected
                  ? "0 0 12px rgba(108, 142, 255, 0.15)"
                  : "none",
                transform: isSelected ? "scale(1.03)" : "scale(1)",
              }}
            >
              {interest}
            </motion.button>
          );
        })}

        {/* Custom interests that were added */}
        {Array.from(selected)
          .filter(
            (s) =>
              !INTEREST_CATEGORIES.includes(
                s as (typeof INTEREST_CATEGORIES)[number]
              )
          )
          .map((custom) => (
            <motion.button
              key={custom}
              variants={chipVariants}
              onClick={() => toggleInterest(custom)}
              style={{
                padding: "0.6rem 1.2rem",
                borderRadius: "100px",
                border: "1px solid #6c8eff",
                background: "rgba(108, 142, 255, 0.15)",
                color: "#6c8eff",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                cursor: "pointer",
                userSelect: "none",
                boxShadow: "0 0 12px rgba(108, 142, 255, 0.15)",
              }}
            >
              {custom}
            </motion.button>
          ))}

        {/* Add your own chip */}
        <motion.div variants={chipVariants}>
          {showCustom ? (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustom()}
                placeholder="type here"
                autoFocus
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "100px",
                  border: "1px solid #6c8eff",
                  background: "rgba(108, 142, 255, 0.08)",
                  color: "#f0f0fa",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.9rem",
                  outline: "none",
                  width: "140px",
                  caretColor: "#6c8eff",
                }}
              />
              <button
                onClick={addCustom}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "100px",
                  border: "1px solid rgba(108, 142, 255, 0.25)",
                  background: "transparent",
                  color: "#8888aa",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                }}
              >
                add
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowCustom(true)}
              style={{
                padding: "0.6rem 1.2rem",
                borderRadius: "100px",
                border: "1px dashed rgba(108, 142, 255, 0.25)",
                background: "transparent",
                color: "#44445a",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              + Add your own
            </button>
          )}
        </motion.div>
      </motion.div>

      {/* Continue button */}
      <AnimatePresence>
        {selected.size >= 2 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
            onClick={handleContinue}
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
            Continue
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
