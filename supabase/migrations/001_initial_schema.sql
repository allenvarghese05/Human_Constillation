-- Human Constellations — Full Database Schema
-- Run this in the Supabase SQL Editor (or as a migration)
-- Prerequisites: Supabase project created

-- =============================================================================
-- 1. Enable pgvector extension
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS vector;

-- =============================================================================
-- 2. Table: profiles
-- =============================================================================
CREATE TABLE profiles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id       UUID UNIQUE,             -- NULL for seeded users; real users link to auth.users.id
  display_name  TEXT NOT NULL,
  bio           TEXT,
  interests     TEXT[],
  personality   JSONB,
  is_seeded     BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- personality JSONB structure:
-- {
--   "q1": "bookshelf"   | "knows_everyone",
--   "q2": "late_night"  | "early_morning",
--   "q3": "the_feeling" | "the_idea"         (NOT "the_sound")
-- }

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are publicly readable"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = auth_id);

CREATE POLICY "Profiles inserted by service role"
  ON profiles FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 3. Table: onboarding_data
-- =============================================================================
CREATE TABLE onboarding_data (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES profiles(id) ON DELETE CASCADE,
  display_name    TEXT,
  obsession       TEXT,
  followup_q      TEXT,
  followup_a      TEXT,
  interests       TEXT[],
  personality     JSONB,
  bio             TEXT,
  completed_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE onboarding_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own onboarding data"
  ON onboarding_data FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = onboarding_data.user_id
        AND p.auth_id = auth.uid()
    )
  );

-- Insert via service role only
CREATE POLICY "Onboarding data inserted by service role"
  ON onboarding_data FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 4. Table: user_embeddings
-- =============================================================================
CREATE TABLE user_embeddings (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES profiles(id) ON DELETE CASCADE,
  bio_embedding       vector(1536),
  profile_embedding   vector(1536),
  combined_embedding  vector(1536),   -- L2-normalized: normalize((0.4 * bio) + (0.6 * profile))
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- IVFFlat index for fast cosine similarity search
-- Note: requires at least ~100 rows to be effective; for small datasets it still works, just slower
CREATE INDEX ON user_embeddings
  USING ivfflat (combined_embedding vector_cosine_ops)
  WITH (lists = 100);

ALTER TABLE user_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Embeddings not publicly readable"
  ON user_embeddings FOR SELECT USING (false);

-- Insert via service role only
CREATE POLICY "Embeddings inserted by service role"
  ON user_embeddings FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 5. Table: edges
-- =============================================================================
CREATE TABLE edges (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a            UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_b            UUID REFERENCES profiles(id) ON DELETE CASCADE,
  signal_type       TEXT NOT NULL CHECK (signal_type IN ('interest', 'personality')),
  signal_value      TEXT NOT NULL,
  is_primary_driver BOOLEAN DEFAULT FALSE,
  pair_similarity   FLOAT NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- One row per unique signal per ordered pair (A↔B treated same as B↔A)
-- Must use a unique INDEX (not CONSTRAINT) because expressions like LEAST/GREATEST
-- are not allowed in UNIQUE constraints — only in indexes.
CREATE UNIQUE INDEX no_duplicate_signals ON edges (
  LEAST(user_a::text, user_b::text),
  GREATEST(user_a::text, user_b::text),
  signal_type,
  signal_value
);

CREATE INDEX edges_user_a_idx ON edges(user_a);
CREATE INDEX edges_user_b_idx ON edges(user_b);
CREATE INDEX edges_pair_idx ON edges (
  LEAST(user_a::text, user_b::text),
  GREATEST(user_a::text, user_b::text)
);

ALTER TABLE edges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Edges are publicly readable"
  ON edges FOR SELECT USING (true);

-- Insert via service role only
CREATE POLICY "Edges inserted by service role"
  ON edges FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 6. RPC: find_neighbors (embedding similarity lookup)
-- =============================================================================
-- Used to get embedding similarity scores for ALL users (no threshold, no limit cap)
-- These scores feed into pair_similarity computation alongside interest + personality ratios
-- Edges are NOT determined by this score — they come from shared signals only
CREATE OR REPLACE FUNCTION find_neighbors(
  query_embedding vector(1536),
  match_count int,
  min_similarity float,
  exclude_user_id uuid
)
RETURNS TABLE (user_id uuid, similarity float) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ue.user_id,
    1 - (ue.combined_embedding <=> query_embedding) AS similarity
  FROM user_embeddings ue
  WHERE ue.user_id != exclude_user_id
    AND 1 - (ue.combined_embedding <=> query_embedding) >= min_similarity
  ORDER BY ue.combined_embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 7. Helper: compute_combined_embedding (optional — can also do in app code)
-- =============================================================================
CREATE OR REPLACE FUNCTION compute_combined_embedding(
  bio_emb vector(1536),
  profile_emb vector(1536)
) RETURNS vector(1536) AS $$
BEGIN
  RETURN (bio_emb * 0.4) + (profile_emb * 0.6);
END;
$$ LANGUAGE plpgsql;
