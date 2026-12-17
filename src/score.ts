import { CONFIG, type Tier } from "./config.js";
import { pickFix, pickRoasts } from "./roasts.js";
import type { Features, Roast, ScoreKey, Scores } from "./types.js";

export { CONFIG };

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const sat = (x: number, k: number) => 1 - Math.exp(-x / k);

export function computeScores(f: Features): Scores {
  const { k, cf, lcPoints: p } = CONFIG;
  return {
    consistency: clamp(f.activeWeeks / CONFIG.fullConsistencyWeeks),
    impact: f.mergedExternalPRs != null ? sat(f.mergedExternalPRs, k.impact) : null,
    projects: f.substantialRepos != null ? sat(f.substantialRepos, k.projects) : null,
    reach: sat(Math.log1p(f.starsFromOthers), k.reach),
    cp: f.cfRating != null ? clamp((f.cfRating - cf.floor) / cf.range) : null,
    dsa: f.lc != null ? sat(p.easy * f.lc.easy + p.medium * f.lc.medium + p.hard * f.lc.hard, k.dsa) : null,
  };
}

export function computeCooked(scores: Scores): number {
  let sum = 0;
  let weight = 0;
  const add = (key: ScoreKey) => {
    sum += scores[key]! * CONFIG.weights[key];
    weight += CONFIG.weights[key];
  };
  const available = (Object.keys(CONFIG.weights) as ScoreKey[]).filter((k) => scores[k] != null);
  const bonus = available.filter((k) => CONFIG.onlyHelps.includes(k)).sort((a, b) => scores[b]! - scores[a]!);

  available.filter((k) => !bonus.includes(k)).forEach(add);
  for (const key of bonus) if (weight === 0 || scores[key]! > sum / weight) add(key);

  const readiness = weight > 0 ? sum / weight : 0;
  return Math.round((1 - readiness) * 100);
}

export function tierFor(cooked: number): Tier {
  return CONFIG.tiers.find((t) => cooked <= t.max) ?? CONFIG.tiers[CONFIG.tiers.length - 1]!;
}

export function isFresh(f: Features): boolean {
  if (f.mergedExternalPRs || f.cfRating != null || f.lc || f.originalRepos > 0) return false;
  return (f.activeWeeks === 0 && f.forks === 0) || f.accountAgeDays < CONFIG.freshAccountDays;
}

export interface Verdict {
  cooked: number;
  tier: Tier;
  fresh: boolean;
  scores: Scores;
  roasts: Roast[];
  fix: string;
}

export function judge(f: Features): Verdict {
  const scores = computeScores(f);
  const cooked = computeCooked(scores);
  const fresh = isFresh(f);
  return {
    cooked,
    tier: tierFor(cooked),
    fresh,
    scores,
    roasts: fresh ? [] : pickRoasts(f),
    fix: fresh ? "make one tiny project this weekend and push it. that's the whole recipe" : pickFix(scores),
  };
}
