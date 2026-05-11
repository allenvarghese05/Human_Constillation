"use client";

// app/auth/page.tsx
// Auth page — email input for magic link
// "Where should we send your signal?"

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");

  // Check URL for error params (from callback)
  const params =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const callbackError = params?.get("error");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send");
      }

      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#030308",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "400px", padding: "2rem" }}>
        <AnimatePresence mode="wait">
          {status === "sent" ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0, 0, 0.2, 1] }}
            >
              <h1
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: "1.5rem",
                  fontWeight: 600,
                  color: "#f0f0fa",
                  marginBottom: "1rem",
                }}
              >
                Check your email.
              </h1>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "1rem",
                  color: "#8888aa",
                }}
              >
                Your entry awaits.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* Error from callback */}
              {callbackError && (
                <p
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.85rem",
                    color: "#ff4d6d",
                    marginBottom: "1.5rem",
                  }}
                >
                  {callbackError === "invalid_code"
                    ? "That link expired. Enter your email again."
                    : "Something went wrong. Try again."}
                </p>
              )}

              <h1
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: "clamp(1.5rem, 3vw, 2rem)",
                  fontWeight: 600,
                  color: "#f0f0fa",
                  lineHeight: 1.2,
                  marginBottom: "2rem",
                }}
              >
                Where should we send your signal?
              </h1>

              <form onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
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
                    transition: "border-color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
                    textAlign: "center",
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderBottomColor = "#6c8eff")
                  }
                  onBlur={(e) =>
                    (e.target.style.borderBottomColor = "#3d55cc")
                  }
                />

                <button
                  type="submit"
                  disabled={status === "sending"}
                  style={{
                    marginTop: "2rem",
                    padding: "0.875rem 2.5rem",
                    background: status === "sending" ? "#3d55cc" : "#6c8eff",
                    color: "#ffffff",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "1rem",
                    fontWeight: 500,
                    letterSpacing: "0.02em",
                    border: "none",
                    borderRadius: "4px",
                    cursor: status === "sending" ? "wait" : "pointer",
                    transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  {status === "sending" ? "Sending..." : "Send Link"}
                </button>
              </form>

              <p
                style={{
                  marginTop: "1.5rem",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.8rem",
                  color: "#44445a",
                }}
              >
                We&apos;ll send you a magic link. No password needed.
              </p>

              {status === "error" && (
                <p
                  style={{
                    marginTop: "1rem",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.85rem",
                    color: "#ff4d6d",
                  }}
                >
                  {errorMessage}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
