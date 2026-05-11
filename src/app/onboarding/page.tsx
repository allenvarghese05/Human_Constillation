"use client";

// app/onboarding/page.tsx
// Onboarding state machine — orchestrates 7 steps with Framer Motion transitions
// No progress bar, no form chrome. Just the question.

import { useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import StepName from "@/components/onboarding/StepName";
import StepObsession from "@/components/onboarding/StepObsession";
import StepFollowup from "@/components/onboarding/StepFollowup";
import StepInterests from "@/components/onboarding/StepInterests";
import StepPersonality from "@/components/onboarding/StepPersonality";
import StepBio from "@/components/onboarding/StepBio";
import StepProcessing from "@/components/onboarding/StepProcessing";
import { PersonalityAnswers } from "@/types/database";

// Collected onboarding data
interface OnboardingData {
  display_name: string;
  obsession: string;
  followup_q: string;
  followup_a: string;
  interests: string[];
  personality: PersonalityAnswers | null;
  bio: string;
}

const initialData: OnboardingData = {
  display_name: "",
  obsession: "",
  followup_q: "",
  followup_a: "",
  interests: [],
  personality: null,
  bio: "",
};

// Transition variants — fade + slight upward slide
const stepVariants = {
  enter: { opacity: 0, y: 20 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const stepTransition = {
  duration: 0.45,
  ease: [0, 0, 0.2, 1] as const,
};

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(initialData);
  const apiPromiseRef = useRef<Promise<{ success: boolean; user_id?: string }> | null>(null);

  const advance = useCallback(() => setStep((s) => s + 1), []);

  // Step handlers
  const handleName = useCallback(
    (name: string) => {
      setData((d) => ({ ...d, display_name: name }));
      advance();
    },
    [advance]
  );

  const handleObsession = useCallback(
    (obsession: string) => {
      setData((d) => ({ ...d, obsession }));
      advance();
    },
    [advance]
  );

  const handleFollowup = useCallback(
    (question: string, answer: string) => {
      setData((d) => ({ ...d, followup_q: question, followup_a: answer }));
      advance();
    },
    [advance]
  );

  const handleInterests = useCallback(
    (interests: string[]) => {
      setData((d) => ({ ...d, interests }));
      advance();
    },
    [advance]
  );

  const handlePersonality = useCallback(
    (personality: PersonalityAnswers) => {
      setData((d) => ({ ...d, personality }));
      advance();
    },
    [advance]
  );

  const handleBio = useCallback(
    (bio: string) => {
      // Fire the API call BEFORE advancing to StepProcessing
      const payload = {
        display_name: data.display_name,
        obsession: data.obsession,
        followup_q: data.followup_q,
        followup_a: data.followup_a,
        interests: data.interests,
        personality: data.personality,
        bio,
      };

      apiPromiseRef.current = fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to complete onboarding");
        return json;
      });

      setData((d) => ({ ...d, bio }));
      advance();
    },
    [data, advance]
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#030308",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        overflow: "hidden",
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={stepVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={stepTransition}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {step === 0 && <StepName onComplete={handleName} />}
          {step === 1 && <StepObsession onComplete={handleObsession} />}
          {step === 2 && (
            <StepFollowup
              obsession={data.obsession}
              onComplete={handleFollowup}
            />
          )}
          {step === 3 && <StepInterests onComplete={handleInterests} />}
          {step === 4 && <StepPersonality onComplete={handlePersonality} />}
          {step === 5 && <StepBio onComplete={handleBio} />}
          {step === 6 && apiPromiseRef.current && (
            <StepProcessing apiPromise={apiPromiseRef.current} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
