"use client";

// components/onboarding/StepProcessing.tsx
// Step 6: Cinematic processing animation (GSAP timeline, minimum 6 seconds)

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";

interface StepProcessingProps {
  apiPromise: Promise<{ success: boolean; user_id?: string }>;
}

export default function StepProcessing({ apiPromise }: StepProcessingProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [apiError, setApiError] = useState(false);
  const apiDoneRef = useRef(false);
  const timelineDoneRef = useRef(false);

  // Single check — redirect when both conditions met
  const tryRedirect = () => {
    if (apiDoneRef.current && timelineDoneRef.current) {
      router.push("/graph");
    }
  };

  // Track API completion
  useEffect(() => {
    apiPromise
      .then((result) => {
        if (result.success) {
          apiDoneRef.current = true;
          tryRedirect();
        } else {
          setApiError(true);
        }
      })
      .catch(() => {
        setApiError(true);
      });
  }, [apiPromise]); // eslint-disable-line react-hooks/exhaustive-deps

  // GSAP timeline
  useEffect(() => {
    if (!containerRef.current || !textRef.current || !glowRef.current) return;

    const tl = gsap.timeline();
    const textEl = textRef.current;
    const glowEl = glowRef.current;

    // Helper to change text with fade
    const changeText = (text: string, time: number) => {
      tl.to(textEl, { opacity: 0, duration: 0.3 }, time);
      tl.call(() => {
        textEl.textContent = text;
      }, [], time + 0.3);
      tl.to(textEl, { opacity: 1, duration: 0.4 }, time + 0.35);
    };

    // 0.0s — Black screen (already black)
    // 0.3s — Faint glow appears
    tl.to(glowEl, {
      opacity: 0.6,
      scale: 1,
      duration: 0.5,
      ease: "power2.out",
    }, 0.3);

    // 0.8s — Text fades in
    tl.call(() => {
      textEl.textContent = "Mapping your signal...";
    }, [], 0.7);
    tl.to(textEl, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.8);

    // 1.5s — Glow pulses
    tl.to(glowEl, {
      scale: 1.5,
      opacity: 0.8,
      duration: 1,
      ease: "power1.inOut",
    }, 1.5);

    // 2.8s — Text changes
    changeText("Finding your place...", 2.6);

    // 3.5s — Glow intensifies
    tl.to(glowEl, {
      scale: 2,
      opacity: 1,
      duration: 1.2,
      ease: "power2.inOut",
    }, 3.5);

    // 4.2s — Text changes
    changeText("You are not alone in this.", 4.0);

    // 5.0s — Glow settles
    tl.to(glowEl, {
      scale: 1.8,
      opacity: 0.7,
      duration: 0.8,
      ease: "power2.out",
    }, 5.0);

    // 5.8s — Fade out current text
    tl.to(textEl, { opacity: 0, duration: 0.3 }, 5.6);

    // 6.2s — Final text
    tl.call(() => {
      textEl.textContent = "Your constellation is ready.";
    }, [], 6.0);
    tl.to(textEl, { opacity: 1, duration: 0.4, ease: "power2.out" }, 6.2);

    // 6.8s — Mark timeline done
    tl.call(() => {
      timelineDoneRef.current = true;
      tryRedirect();
    }, [], 6.8);

    return () => {
      tl.kill();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Error timeout — show error after 15 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!apiDoneRef.current && !apiError) {
        setApiError(true);
      }
    }, 15000);
    return () => clearTimeout(timer);
  }, [apiError]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100vw",
        height: "100vh",
        background: "#030308",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Center glow */}
      <div
        ref={glowRef}
        style={{
          position: "absolute",
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(108, 142, 255, 0.4) 0%, rgba(108, 142, 255, 0) 70%)",
          opacity: 0,
          transform: "scale(0.5)",
        }}
      />

      {/* Text */}
      <div
        ref={textRef}
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "clamp(1.2rem, 3vw, 1.8rem)",
          fontWeight: 600,
          color: "#f0f0fa",
          opacity: 0,
          textAlign: "center",
          zIndex: 1,
          position: "relative",
        }}
      />

      {/* Error state */}
      {apiError && timelineDoneRef.current && (
        <div
          style={{
            position: "absolute",
            bottom: "3rem",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "0.9rem",
            color: "#ff4d6d",
            textAlign: "center",
          }}
        >
          Something went wrong. We&apos;re saving your data — try again.
        </div>
      )}
    </div>
  );
}
