"use client";

// components/onboarding/StepPersonality.tsx
// Step 4: Three personality scenario questions, auto-advance on selection

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PersonalityAnswers } from "@/types/database";

interface StepPersonalityProps {
  onComplete: (personality: PersonalityAnswers) => void;
}

interface ScenarioQuestion {
  prompt: string;
  options: [
    { label: string; value: string },
    { label: string; value: string },
  ];
  key: keyof PersonalityAnswers;
}

const questions: ScenarioQuestion[] = [
  {
    prompt: "At a party, you're the one who...",
    options: [
      {
        label: "Finds the host's bookshelf and disappears into it",
        value: "bookshelf",
      },
      {
        label: "Knows everyone's name by midnight",
        value: "knows_everyone",
      },
    ],
    key: "q1",
  },
  {
    prompt: "Your best ideas come...",
    options: [
      { label: "At 2am with headphones in", value: "late_night" },
      { label: "In the middle of a conversation", value: "early_morning" },
    ],
    key: "q2",
  },
  {
    prompt: "When you discover something new, you're more drawn to...",
    options: [
      { label: "The feeling of it", value: "the_feeling" },
      { label: "The idea behind it", value: "the_idea" },
    ],
    key: "q3",
  },
];

export default function StepPersonality({
  onComplete,
}: StepPersonalityProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Partial<PersonalityAnswers>>({});
  const [selectedValue, setSelectedValue] = useState<string | null>(null);

  const handleSelect = (value: string) => {
    const question = questions[currentQ];
    setSelectedValue(value);

    const newAnswers = { ...answers, [question.key]: value };
    setAnswers(newAnswers);

    // Auto-advance after 500ms
    setTimeout(() => {
      setSelectedValue(null);
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        onComplete(newAnswers as PersonalityAnswers);
      }
    }, 500);
  };

  const question = questions[currentQ];

  return (
    <div style={{ textAlign: "center", maxWidth: "600px" }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.4, ease: [0, 0, 0.2, 1] }}
        >
          <h2
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "clamp(1.3rem, 3vw, 1.8rem)",
              fontWeight: 600,
              color: "#f0f0fa",
              lineHeight: 1.3,
              marginBottom: "2.5rem",
            }}
          >
            {question.prompt}
          </h2>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              alignItems: "center",
            }}
          >
            {question.options.map((option) => {
              const isSelected = selectedValue === option.value;
              const isOther =
                selectedValue !== null && selectedValue !== option.value;

              return (
                <motion.button
                  key={option.value}
                  onClick={() =>
                    !selectedValue && handleSelect(option.value)
                  }
                  whileHover={!selectedValue ? { scale: 1.02 } : {}}
                  whileTap={!selectedValue ? { scale: 0.98 } : {}}
                  animate={{
                    opacity: isOther ? 0.3 : 1,
                    borderColor: isSelected
                      ? "#6c8eff"
                      : "rgba(108, 142, 255, 0.2)",
                    boxShadow: isSelected
                      ? "0 0 20px rgba(108, 142, 255, 0.3)"
                      : "none",
                  }}
                  transition={{ duration: 0.15 }}
                  style={{
                    width: "100%",
                    maxWidth: "450px",
                    padding: "1.25rem 1.5rem",
                    background: isSelected
                      ? "rgba(108, 142, 255, 0.1)"
                      : "rgba(14, 14, 36, 0.6)",
                    border: "1px solid rgba(108, 142, 255, 0.2)",
                    borderRadius: "4px",
                    color: "#f0f0fa",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "1rem",
                    cursor: selectedValue ? "default" : "pointer",
                    textAlign: "left",
                    transition:
                      "background 150ms cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>

          {/* Progress dots */}
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "center",
              marginTop: "2rem",
            }}
          >
            {questions.map((_, i) => (
              <div
                key={i}
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background:
                    i <= currentQ
                      ? "#6c8eff"
                      : "rgba(108, 142, 255, 0.2)",
                  transition: "background 300ms",
                }}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
