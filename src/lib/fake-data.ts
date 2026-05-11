// lib/fake-data.ts
// Phase 1 — 80 fake user nodes across 6 clusters, 150-200 edges with signal data
// This data is replaced with real Supabase data in Phase 3

import { GraphNode, GraphEdge } from "@/types/database";

// ── Cluster definitions ──────────────────────────────────────────────
// Each cluster is centered at a position in 3D space with some spread
interface ClusterDef {
  name: string;
  center: [number, number, number];
  interests: string[];
  personalityBias: {
    q1: "bookshelf" | "knows_everyone";
    q2: "late_night" | "early_morning";
    q3: "the_feeling" | "the_idea";
  };
}

const clusters: ClusterDef[] = [
  {
    name: "Tech & Startups",
    center: [25, 5, -15],
    interests: ["Tech", "Entrepreneurship", "Science", "Design"],
    personalityBias: { q1: "bookshelf", q2: "late_night", q3: "the_idea" },
  },
  {
    name: "Creative Arts",
    center: [-20, 10, 20],
    interests: ["Art", "Design", "Music", "Film"],
    personalityBias: { q1: "bookshelf", q2: "late_night", q3: "the_feeling" },
  },
  {
    name: "Music & Culture",
    center: [-10, -15, -25],
    interests: ["Music", "Film", "Fashion", "Books"],
    personalityBias: {
      q1: "knows_everyone",
      q2: "late_night",
      q3: "the_feeling",
    },
  },
  {
    name: "Fitness & Sports",
    center: [30, -10, 15],
    interests: ["Fitness", "Sports", "Food", "Travel"],
    personalityBias: {
      q1: "knows_everyone",
      q2: "early_morning",
      q3: "the_idea",
    },
  },
  {
    name: "Travel & Food",
    center: [-25, -5, -10],
    interests: ["Travel", "Food", "Books", "Art"],
    personalityBias: {
      q1: "knows_everyone",
      q2: "early_morning",
      q3: "the_feeling",
    },
  },
  {
    name: "Gaming & Tech",
    center: [5, 20, 25],
    interests: ["Gaming", "Tech", "Film", "Science"],
    personalityBias: { q1: "bookshelf", q2: "late_night", q3: "the_idea" },
  },
];

// ── Seeded random for deterministic output ───────────────────────────
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seededRandom(42);

function randomInRange(min: number, max: number): number {
  return min + rand() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => rand() - 0.5);
  return shuffled.slice(0, n);
}

// ── Generate names ───────────────────────────────────────────────────
const firstNames = [
  "Marcus",
  "Aisha",
  "Kai",
  "Elena",
  "Jordan",
  "Priya",
  "Liam",
  "Zoe",
  "Atlas",
  "Luna",
  "Nico",
  "Sage",
  "River",
  "Nova",
  "Orion",
  "Mika",
  "Aria",
  "Soren",
  "Cleo",
  "Jasper",
  "Wren",
  "Rowan",
  "Freya",
  "Leo",
  "Iris",
  "Felix",
  "Stella",
  "Theo",
  "Maya",
  "Ezra",
  "Lyra",
  "Quinn",
  "Dante",
  "Noa",
  "Suki",
  "Bodhi",
  "Kira",
  "Remy",
  "Indigo",
  "Ash",
  "Vesper",
  "Sol",
  "Ember",
  "Juno",
  "Cruz",
  "Wilder",
  "Celeste",
  "Zara",
  "Idris",
  "Maren",
  "Caspian",
  "Rue",
  "Tate",
  "Nyx",
  "Callum",
  "Elodie",
  "Silas",
  "Yara",
  "Otis",
  "Leona",
  "Pax",
  "Hana",
  "Ren",
  "Thalia",
  "Beck",
  "Amara",
  "Kit",
  "Veda",
  "Nash",
  "Io",
  "Lark",
  "Petra",
  "Flynn",
  "Sable",
  "Jett",
  "Opal",
  "Reed",
  "Zinnia",
  "Gray",
  "Faye",
];

const bios = [
  "building things that don't exist yet",
  "obsessed with how music shapes memory",
  "designer who thinks in systems",
  "forever chasing the perfect sunset",
  "code by day, canvas by night",
  "believe everything is connected",
  "finding patterns in chaos",
  "the quiet one with loud ideas",
  "running toward something I can't name",
  "making the invisible visible",
  "curious about everything, expert in nothing",
  "lost in books and found in conversations",
  "turning caffeine into creativity",
  "somewhere between logic and magic",
  "collecting experiences, not things",
  "the person who asks why five times",
  "half scientist, half dreamer",
  "moving through the world with intention",
  "building bridges between ideas",
  "chasing the feeling of the first time",
];

// ── The current user (you) ───────────────────────────────────────────
export const CURRENT_USER_ID = "user-self";

// ── Generate nodes ───────────────────────────────────────────────────
function generateNodes(): GraphNode[] {
  const nodes: GraphNode[] = [];

  // Current user — placed between Tech & Creative clusters
  nodes.push({
    id: CURRENT_USER_ID,
    display_name: "You",
    bio: "startup-obsessed designer who thinks in systems",
    interests: ["Tech", "Design", "Music", "Entrepreneurship", "Science"],
    x: 0,
    y: 0,
    z: 0,
    isCurrentUser: true,
    isSeeded: false,
  });

  // 79 other nodes spread across 6 clusters
  const nodesPerCluster = [14, 13, 13, 13, 13, 13];

  let nameIdx = 0;
  clusters.forEach((cluster, ci) => {
    const count = nodesPerCluster[ci];
    for (let i = 0; i < count; i++) {
      const spread = 12;
      const x = cluster.center[0] + randomInRange(-spread, spread);
      const y = cluster.center[1] + randomInRange(-spread, spread);
      const z = cluster.center[2] + randomInRange(-spread, spread);

      // Pick 2-5 interests, biased toward the cluster's interests
      const numInterests = Math.floor(randomInRange(2, 6));
      const interests: string[] = [];
      // Always include 1-2 from cluster interests
      const clusterPicks = pickN(cluster.interests, Math.min(2, numInterests));
      interests.push(...clusterPicks);
      // Fill rest from all categories
      const allCategories = [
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
      ];
      while (interests.length < numInterests) {
        const candidate = pick(allCategories);
        if (!interests.includes(candidate)) {
          interests.push(candidate);
        }
      }

      // Personality: biased toward cluster but with some variation
      const personality = {
        q1:
          rand() < 0.7
            ? cluster.personalityBias.q1
            : cluster.personalityBias.q1 === "bookshelf"
              ? "knows_everyone"
              : "bookshelf",
        q2:
          rand() < 0.7
            ? cluster.personalityBias.q2
            : cluster.personalityBias.q2 === "late_night"
              ? "early_morning"
              : "late_night",
        q3:
          rand() < 0.7
            ? cluster.personalityBias.q3
            : cluster.personalityBias.q3 === "the_feeling"
              ? "the_idea"
              : "the_feeling",
      };

      nodes.push({
        id: `user-${nameIdx}`,
        display_name: firstNames[nameIdx % firstNames.length],
        bio: bios[nameIdx % bios.length],
        interests,
        x,
        y,
        z,
        isCurrentUser: false,
        isSeeded: true,
      });

      nameIdx++;
    }
  });

  return nodes;
}

// ── Generate edges ───────────────────────────────────────────────────
function generateEdges(nodes: GraphNode[]): GraphEdge[] {
  const edges: GraphEdge[] = [];

  // Compute signal frequencies for primary driver calculation
  const signalCounts: Record<string, number> = {};
  for (const node of nodes) {
    for (const interest of node.interests) {
      const key = `interest:${interest}`;
      signalCounts[key] = (signalCounts[key] ?? 0) + 1;
    }
  }

  const totalNodes = nodes.length;

  // For each pair of nodes that are close enough, create edges for shared signals
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];

      // Distance-based probability — closer nodes more likely to connect
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dz = a.z - b.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      // Only consider pairs within a reasonable distance
      if (dist > 40) continue;

      // Find shared interests
      const sharedInterests = a.interests.filter((int) =>
        b.interests.includes(int)
      );
      if (sharedInterests.length === 0) continue;

      // Connection probability increases with shared interests and proximity
      const connectProbability = Math.min(
        0.8,
        (sharedInterests.length * 0.15 + (1 - dist / 40) * 0.3)
      );
      if (rand() > connectProbability) continue;

      // Fake pair_similarity based on shared interests ratio
      const unionSize = new Set([...a.interests, ...b.interests]).size;
      const interestRatio = sharedInterests.length / unionSize;
      const fakePairSimilarity = 0.2 + interestRatio * 0.6 + rand() * 0.2;

      // Create an edge per shared interest
      for (const interest of sharedInterests) {
        const freq = (signalCounts[`interest:${interest}`] ?? 1) / totalNodes;
        edges.push({
          source: a.id,
          target: b.id,
          signal_type: "interest",
          signal_value: interest,
          is_primary_driver: freq < 0.3,
          pair_similarity: Math.min(1, fakePairSimilarity),
        });
      }

      // Also add personality edges for nodes that share personality answers
      // (we don't store personality on GraphNode, so simulate it)
      if (rand() < 0.4) {
        const personalitySignals = ["late_night", "bookshelf", "the_feeling"];
        const signal = pick(personalitySignals);
        edges.push({
          source: a.id,
          target: b.id,
          signal_type: "personality",
          signal_value: signal,
          is_primary_driver: rand() < 0.3,
          pair_similarity: Math.min(1, fakePairSimilarity),
        });
      }
    }
  }

  return edges;
}

// ── Export generated data ────────────────────────────────────────────
export const fakeNodes = generateNodes();
export const fakeEdges = generateEdges(fakeNodes);

// Pre-compute edges grouped by pair for quick lookup
export function getEdgesBetween(
  nodeAId: string,
  nodeBId: string
): GraphEdge[] {
  return fakeEdges.filter(
    (e) =>
      (e.source === nodeAId && e.target === nodeBId) ||
      (e.source === nodeBId && e.target === nodeAId)
  );
}

// Get all nodes connected to a given node
export function getConnectedNodeIds(nodeId: string): Set<string> {
  const connected = new Set<string>();
  for (const edge of fakeEdges) {
    if (edge.source === nodeId) connected.add(edge.target);
    if (edge.target === nodeId) connected.add(edge.source);
  }
  return connected;
}

// Get the average pair_similarity for edges between two nodes
export function getPairSimilarity(
  nodeAId: string,
  nodeBId: string
): number {
  const edges = getEdgesBetween(nodeAId, nodeBId);
  if (edges.length === 0) return 0;
  return edges[0].pair_similarity; // All edges in a pair share the same pair_similarity
}
