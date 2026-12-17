export interface ApiEnv {
  GITHUB_TOKEN?: string;
  GITHUB_API?: string;
  CODEFORCES_API?: string;
  LEETCODE_API?: string;
}

export interface Query {
  gh: string;
  cf: string;
  lc: string;
}

export interface RawRepo {
  name: string;
  stars: number;
  diskUsage: number;
  pushedAt: string | null;
  createdAt: string;
  language: string | null;
  hasReadme: boolean | null;
}

export interface GithubData {
  login: string;
  avatarUrl: string;
  createdAt: string;
  followers: number;
  days: { date: string; count: number }[];
  repos: RawRepo[];
  originalRepos: number;
  forks: number;
  readmesOk: boolean;
  mergedExternalPRs: number | null;
}

export interface CodeforcesData {
  rating: number | null;
  maxRating: number | null;
  rank: string | null;
  peakYear: number | null;
}

export interface LeetcodeData {
  easy: number;
  medium: number;
  hard: number;
}

export type Optional<T> =
  | { status: "ok"; data: T }
  | { status: "skipped" | "not_found" | "unavailable" };

export interface Features {
  accountAgeDays: number;
  followers: number;
  activeWeeks: number;
  mergedExternalPRs: number | null;
  substantialRepos: number | null;
  originalRepos: number;
  forks: number;
  forkRatio: number;
  reposWithReadme: number | null;
  starsFromOthers: number;
  reposTruncated: boolean;
  topLanguage: { name: string; count: number; of: number } | null;
  cfRating: number | null;
  cfMaxRating: number | null;
  cfPeakYear: number | null;
  lc: LeetcodeData | null;
}

export type ScoreKey = "consistency" | "impact" | "projects" | "reach" | "cp" | "dsa";
export type Scores = Record<ScoreKey, number | null>;
export type TierKey = "raw" | "medium" | "well" | "charcoal";
export type IconKey = "repo" | "graph" | "trophy" | "code";

export interface Roast {
  id: string;
  icon: IconKey;
  text: string;
}

export interface Result {
  github: string;
  avatarUrl: string;
  cooked: number;
  tier: TierKey;
  fresh: boolean;
  scores: Scores;
  features: Features;
  roasts: Roast[];
  fix: string;
  sources: { cf: Optional<unknown>["status"]; lc: Optional<unknown>["status"] };
  notes: string[];
  computedAt: string;
}
