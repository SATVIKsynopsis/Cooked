import type { ScoreKey, TierKey } from "./types.js";

export const CONFIG = {
  leetcodeEnabled: true,

  rateLimit: { max: 10, windowSeconds: 60 },

  weeks: 26,
  repo: { minDiskKb: 50, minLifeDays: 1 },

  k: { impact: 5, projects: 4, reach: 3, dsa: 250 },
  fullConsistencyWeeks: 20,
  cf: { floor: 800, range: 1200 },
  lcPoints: { easy: 1, medium: 2, hard: 4 },

  weights: {
    consistency: 0.15,
    impact: 0.25,
    projects: 0.2,
    reach: 0.05,
    cp: 0.15,
    dsa: 0.2,
  } satisfies Record<ScoreKey, number>,

  onlyHelps: ["cp", "dsa"] as ScoreKey[],

  tiers: [
    { key: "raw", max: 19, name: "Raw", emoji: "🥩", heat: "#FF6B81", tagline: "recruiters are scared of you" },
    { key: "medium", max: 49, name: "Medium rare", emoji: "🍖", heat: "#FF8A5B", tagline: "you'll be fine, probably" },
    { key: "well", max: 79, name: "Well done", emoji: "🍳", heat: "#FF6A1A", tagline: "time to lock in" },
    {
      key: "charcoal",
      max: 100,
      name: "Charcoal",
      emoji: "💀",
      heat: "#E5341C",
      tagline: "it's giving “last commit during the Mughal Empire”",
    },
  ] satisfies { key: TierKey; max: number; name: string; emoji: string; heat: string; tagline: string }[],

  freshAccountDays: 30,

  roasts: {
    max: 3,
    forkRatio: 0.7,
    minReposForForkRoast: 3,
    quietWeeks: 6,
    steadyWeeks: 16,
    busyWeeks: 22,
    knownByMaintainers: 10,
    manyProjects: 8,
    manyStars: 100,
    monoLanguageShare: 0.8,
    monoLanguageMinRepos: 5,
    lcComfortEasies: 100,
    lcManyHards: 50,
    lcFewSolved: 50,
    cfWarmup: 1000,
    cfStrong: 1600,
    cfDrop: 200,
  },
};

export type Tier = (typeof CONFIG.tiers)[number];
