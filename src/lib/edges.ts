// lib/edges.ts
// Edge computation logic — creates per-signal edge rows for user pairs

import { PersonalityAnswers, SignalType } from "@/types/database";

interface EdgeInput {
  userAId: string;
  userBId: string;
  userAInterests: string[];
  userBInterests: string[];
  userAPersonality: PersonalityAnswers;
  userBPersonality: PersonalityAnswers;
  embeddingSimilarity: number; // cosine similarity of combined embeddings
  signalFrequencies: Record<string, number>; // what % of all users have each signal
}

interface EdgeRow {
  user_a: string;
  user_b: string;
  signal_type: SignalType;
  signal_value: string;
  is_primary_driver: boolean;
  pair_similarity: number;
}

const PRIMARY_DRIVER_THRESHOLD = 0.3; // signal shared by < 30% of users = primary driver

/**
 * Computes all per-signal edge rows for a pair of users.
 * Each shared interest and each shared personality answer creates its own edge row.
 * pair_similarity = (embedding_sim × 0.33) + (interest_ratio × 0.33) + (personality_ratio × 0.33)
 */
export function computeEdgesForPair(input: EdgeInput): EdgeRow[] {
  const {
    userAId,
    userBId,
    userAInterests,
    userBInterests,
    userAPersonality,
    userBPersonality,
    embeddingSimilarity,
    signalFrequencies,
  } = input;

  // Compute pair_similarity (composite, never shown to user)
  const sharedInterests = userAInterests.filter((i) =>
    userBInterests.includes(i)
  );
  const unionInterests = new Set([...userAInterests, ...userBInterests]);
  const interestRatio =
    unionInterests.size > 0 ? sharedInterests.length / unionInterests.size : 0;

  const personalityKeys: Array<keyof PersonalityAnswers> = ["q1", "q2", "q3"];
  const sharedPersonality = personalityKeys.filter(
    (k) => userAPersonality[k] === userBPersonality[k]
  );
  const personalityRatio = sharedPersonality.length / 3;

  const pairSimilarity =
    embeddingSimilarity * 0.33 +
    interestRatio * 0.33 +
    personalityRatio * 0.33;

  const edges: EdgeRow[] = [];

  // Interest edges
  for (const interest of sharedInterests) {
    const frequency = signalFrequencies[`interest:${interest}`] ?? 1;
    edges.push({
      user_a: userAId,
      user_b: userBId,
      signal_type: "interest",
      signal_value: interest,
      is_primary_driver: frequency < PRIMARY_DRIVER_THRESHOLD,
      pair_similarity: pairSimilarity,
    });
  }

  // Personality edges
  for (const key of sharedPersonality) {
    const value = userAPersonality[key];
    const frequency = signalFrequencies[`personality:${value}`] ?? 1;
    edges.push({
      user_a: userAId,
      user_b: userBId,
      signal_type: "personality",
      signal_value: value,
      is_primary_driver: frequency < PRIMARY_DRIVER_THRESHOLD,
      pair_similarity: pairSimilarity,
    });
  }

  return edges;
}

/**
 * Computes signal frequencies across all profiles.
 * Returns a map like { "interest:Entrepreneurship": 0.18, "personality:late_night": 0.45 }
 * Used to determine primary drivers (signals shared by < 30% of users).
 */
export function computeSignalFrequencies(
  allProfiles: Array<{
    interests: string[];
    personality: PersonalityAnswers;
  }>
): Record<string, number> {
  const counts: Record<string, number> = {};
  const total = allProfiles.length;

  for (const profile of allProfiles) {
    for (const interest of profile.interests) {
      const key = `interest:${interest}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    for (const [, value] of Object.entries(profile.personality)) {
      const key = `personality:${value}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
  }

  return Object.fromEntries(
    Object.entries(counts).map(([k, v]) => [k, v / total])
  );
}
