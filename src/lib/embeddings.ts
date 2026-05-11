// lib/embeddings.ts
// Embedding generation and utility functions

import { PersonalityAnswers } from "@/types/database";

/**
 * Builds a natural-language profile string from onboarding data.
 * This string gets embedded via text-embedding-3-small to produce the "profile embedding".
 */
export function buildProfileString(data: {
  obsession: string;
  followup_a: string;
  interests: string[];
  personality: PersonalityAnswers;
  bio: string;
}): string {
  const personalityMap = {
    q1: {
      bookshelf: "introverted",
      knows_everyone: "extroverted",
    } as const,
    q2: {
      late_night: "night owl",
      early_morning: "morning person",
    } as const,
    q3: {
      the_feeling: "feeling-oriented",
      the_idea: "idea-oriented",
    } as const,
  };

  return [
    `Obsession: ${data.obsession}.`,
    `Reflection: ${data.followup_a}.`,
    `Interests: ${data.interests.join(", ")}.`,
    `Personality: ${personalityMap.q1[data.personality.q1]}, ${personalityMap.q2[data.personality.q2]}, ${personalityMap.q3[data.personality.q3]}.`,
    `Bio: ${data.bio}.`,
  ].join("\n");
}

/**
 * Computes a weighted average of two embedding vectors.
 * Used to combine bio (40%) and profile (60%) embeddings.
 */
export function weightedAverage(
  vec1: number[],
  vec2: number[],
  weight1: number,
  weight2: number
): number[] {
  return vec1.map((v, i) => v * weight1 + vec2[i] * weight2);
}

/**
 * L2-normalizes a vector (unit length).
 * Required for IVFFlat index performance — cosine distance on normalized vectors
 * is equivalent to inner product, which the index is optimized for.
 */
export function normalizeVector(vec: number[]): number[] {
  const magnitude = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (magnitude === 0) return vec;
  return vec.map((v) => v / magnitude);
}
