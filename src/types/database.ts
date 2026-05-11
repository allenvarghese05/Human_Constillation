// types/database.ts
// All TypeScript types for Human Constellations — source of truth from 04_DATA_MODEL.md

export interface Profile {
  id: string;
  auth_id: string | null; // null for seeded users
  display_name: string;
  bio: string | null;
  interests: string[];
  personality: PersonalityAnswers | null;
  is_seeded: boolean;
  created_at: string;
  updated_at: string;
}

export interface PersonalityAnswers {
  q1: "bookshelf" | "knows_everyone";
  q2: "late_night" | "early_morning";
  q3: "the_feeling" | "the_idea"; // NOT "the_sound"
}

export interface OnboardingData {
  id: string;
  user_id: string;
  display_name: string | null;
  obsession: string;
  followup_q: string;
  followup_a: string;
  interests: string[];
  personality: PersonalityAnswers;
  bio: string;
  completed_at: string;
}

export type SignalType = "interest" | "personality";

export interface Edge {
  id: string;
  user_a: string;
  user_b: string;
  signal_type: SignalType;
  signal_value: string; // e.g. "Entrepreneurship" or "late_night"
  is_primary_driver: boolean; // true = render in warm accent color
  pair_similarity: number; // 0–1, drives visual weight — never shown to user
  created_at: string;
}

// Grouped edges for a specific user pair — used by the hover card
export interface PairConnection {
  other_user_id: string;
  pair_similarity: number;
  shared_interests: Array<{ value: string; is_primary_driver: boolean }>;
  shared_personality: Array<{ value: string; is_primary_driver: boolean }>;
}

// Graph-specific types (computed from DB data, used in the frontend)
export interface GraphNode {
  id: string;
  display_name: string;
  bio: string | null;
  interests: string[];
  x: number;
  y: number;
  z: number;
  isCurrentUser: boolean;
  isSeeded: boolean;
}

export interface GraphEdge {
  source: string; // user id
  target: string; // user id
  signal_type: "interest" | "personality";
  signal_value: string; // e.g. "Music" or "late_night"
  is_primary_driver: boolean;
  pair_similarity: number; // composite score for visual weight
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// Interest categories — 14 total (see 02_SYSTEM_REQUIREMENTS.md FR-02)
export const INTEREST_CATEGORIES = [
  "Music",
  "Film",
  "Tech",
  "Design",
  "Sports",
  "Food",
  "Fashion",
  "Gaming",
  "Books",
  "Fitness",
  "Entrepreneurship",
  "Art",
  "Science",
  "Travel",
] as const;

export type InterestCategory = (typeof INTEREST_CATEGORIES)[number];
