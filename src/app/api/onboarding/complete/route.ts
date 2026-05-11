// app/api/onboarding/complete/route.ts
// Submit all onboarding answers: create profile, generate embeddings, compute edges

import { createClient } from "@/lib/supabase/server";
import OpenAI from "openai";
import {
  buildProfileString,
  weightedAverage,
  normalizeVector,
} from "@/lib/embeddings";
import {
  computeEdgesForPair,
  computeSignalFrequencies,
} from "@/lib/edges";
import { PersonalityAnswers } from "@/types/database";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // 1. Check for existing profile
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("auth_id", user.id)
    .single();

  if (existing) {
    return Response.json({ error: "Profile already exists" }, { status: 409 });
  }

  try {
    // 2. Insert profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .insert({
        auth_id: user.id,
        display_name: body.display_name || user.email?.split("@")[0],
        bio: body.bio,
        interests: body.interests,
        personality: body.personality,
      })
      .select("id")
      .single();

    if (profileError || !profile) {
      console.error("Profile insert error:", profileError);
      return Response.json(
        { error: "Failed to create profile" },
        { status: 500 }
      );
    }

    const profileId = profile.id;

    // 3. Insert onboarding data
    await supabase.from("onboarding_data").insert({
      user_id: profileId,
      display_name: body.display_name,
      obsession: body.obsession,
      followup_q: body.followup_q,
      followup_a: body.followup_a,
      interests: body.interests,
      personality: body.personality,
      bio: body.bio,
    });

    // 4. Build profile string for embedding
    const profileString = buildProfileString(body);

    // 5. Generate embeddings (parallel calls)
    const openai = new OpenAI();
    const [bioEmbed, profileEmbed] = await Promise.all([
      openai.embeddings.create({
        model: "text-embedding-3-small",
        input: body.bio,
      }),
      openai.embeddings.create({
        model: "text-embedding-3-small",
        input: profileString,
      }),
    ]);

    const bioVec = bioEmbed.data[0].embedding;
    const profileVec = profileEmbed.data[0].embedding;
    const raw = weightedAverage(bioVec, profileVec, 0.4, 0.6);
    const combinedVec = normalizeVector(raw);

    // 6. Store embeddings
    await supabase.from("user_embeddings").insert({
      user_id: profileId,
      bio_embedding: JSON.stringify(bioVec),
      profile_embedding: JSON.stringify(profileVec),
      combined_embedding: JSON.stringify(combinedVec),
    });

    // 7. Compute per-signal edges with all existing users
    const { data: allProfiles } = await supabase
      .from("profiles")
      .select("id, interests, personality")
      .neq("id", profileId);

    if (allProfiles && allProfiles.length > 0) {
      // Get embedding similarities via RPC
      const { data: neighbors } = await supabase.rpc("find_neighbors", {
        query_embedding: JSON.stringify(combinedVec),
        match_count: 1000,
        min_similarity: 0.0,
        exclude_user_id: profileId,
      });

      const similarityMap = new Map<string, number>();
      if (neighbors) {
        for (const n of neighbors) {
          similarityMap.set(n.user_id, n.similarity);
        }
      }

      // Compute signal frequencies
      const profilesForFreq = allProfiles
        .filter((p) => p.interests && p.personality)
        .map((p) => ({
          interests: p.interests as string[],
          personality: p.personality as PersonalityAnswers,
        }));

      // Include new user in frequency calc
      profilesForFreq.push({
        interests: body.interests,
        personality: body.personality,
      });

      const signalFrequencies = computeSignalFrequencies(profilesForFreq);

      // Compute edges for each existing user
      const allEdgeRows = [];
      for (const otherProfile of allProfiles) {
        if (!otherProfile.interests || !otherProfile.personality) continue;

        const embeddingSim = similarityMap.get(otherProfile.id) ?? 0;
        const edges = computeEdgesForPair({
          userAId: profileId,
          userBId: otherProfile.id,
          userAInterests: body.interests,
          userBInterests: otherProfile.interests as string[],
          userAPersonality: body.personality,
          userBPersonality: otherProfile.personality as PersonalityAnswers,
          embeddingSimilarity: embeddingSim,
          signalFrequencies,
        });
        allEdgeRows.push(...edges);
      }

      // Bulk insert edges
      if (allEdgeRows.length > 0) {
        const { error: edgeError } = await supabase
          .from("edges")
          .insert(allEdgeRows);
        if (edgeError) {
          console.error("Edge insert error:", edgeError);
        }
      }
    }

    return Response.json({ success: true, user_id: profileId });
  } catch (err) {
    console.error("Onboarding complete error:", err);
    return Response.json(
      { error: "Failed to create profile" },
      { status: 500 }
    );
  }
}
