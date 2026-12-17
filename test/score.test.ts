import { describe, expect, it } from "vitest";
import { ROASTS, pickFix, pickRoasts } from "../src/roasts.js";
import { CONFIG, clamp, computeCooked, computeScores, isFresh, judge, sat, tierFor } from "../src/score.js";
import type { Features, Scores } from "../src/types.js";
import { features } from "./fixtures.js";

const none: Scores = { consistency: null, impact: null, projects: null, reach: null, cp: null, dsa: null };

describe("math", () => {
  it("clamp and sat stay in 0..1", () => {
    expect(clamp(-3)).toBe(0);
    expect(clamp(9)).toBe(1);
    expect(sat(0, 5)).toBe(0);
    expect(sat(5, 5)).toBeCloseTo(0.632, 3);
    expect(sat(1e9, 5)).toBeLessThanOrEqual(1);
  });
});

describe("computeScores", () => {
  it("follows the spec formulas", () => {
    const s = computeScores(
      features({ activeWeeks: 10, mergedExternalPRs: 5, substantialRepos: 4, starsFromOthers: 0, cfRating: 1400, lc: { easy: 50, medium: 50, hard: 25 } }),
    );
    expect(s.consistency).toBe(0.5);
    expect(s.impact).toBeCloseTo(1 - Math.exp(-1));
    expect(s.projects).toBeCloseTo(1 - Math.exp(-1));
    expect(s.reach).toBe(0);
    expect(s.cp).toBe(0.5);
    expect(s.dsa).toBeCloseTo(1 - Math.exp(-1));
  });

  it("leaves missing inputs null instead of 0", () => {
    const s = computeScores(features({ mergedExternalPRs: null, substantialRepos: null }));
    expect([s.impact, s.projects, s.cp, s.dsa]).toEqual([null, null, null, null]);
  });
});

describe("computeCooked", () => {
  it("weights sum to 1", () => {
    expect(Object.values(CONFIG.weights).reduce((a, b) => a + b)).toBeCloseTo(1);
  });

  it("re-normalizes over the scores that exist", () => {
    expect(computeCooked({ ...none, consistency: 0.5, impact: 0.5, projects: 0.5, reach: 0.5 })).toBe(50);
    expect(computeCooked({ ...none, impact: 1, projects: 0 })).toBe(Math.round((1 - 0.25 / 0.45) * 100));
    expect(computeCooked({ ...none, dsa: 1 })).toBe(0);
  });

  it("distinguishes a missing score from a zero", () => {
    const base = { ...none, consistency: 1, impact: 1 };
    expect(computeCooked(base)).toBe(0);
    expect(computeCooked({ ...base, projects: 0 })).toBeGreaterThan(0);
  });

  it("never lets an optional source hurt, but lets it help", () => {
    const levels = [0, 0.2, 0.4, 0.6, 0.8, 1];
    for (const gh of levels)
      for (const cp of levels)
        for (const dsa of levels) {
          const base = { ...none, consistency: gh, impact: gh, projects: gh, reach: gh };
          const cooked = computeCooked(base);
          expect(computeCooked({ ...base, cp })).toBeLessThanOrEqual(cooked);
          expect(computeCooked({ ...base, cp, dsa })).toBeLessThanOrEqual(computeCooked({ ...base, cp }));
          if (cp > gh) expect(computeCooked({ ...base, cp })).toBeLessThan(cooked);
        }
  });

  it("is always an integer in 0..100", () => {
    const opts = [null, 0, 1, 50, 5000];
    for (const w of [0, 13, 26])
      for (const pr of opts)
        for (const sub of opts)
          for (const cf of [null, -50, 900, 4000])
            for (const n of opts) {
              const f = features({
                activeWeeks: w, mergedExternalPRs: pr, substantialRepos: sub, cfRating: cf, cfMaxRating: cf,
                starsFromOthers: n ?? 0, lc: n == null ? null : { easy: n, medium: n, hard: n },
              });
              const { cooked } = judge(f);
              expect(Number.isInteger(cooked) && cooked >= 0 && cooked <= 100).toBe(true);
            }
    expect(computeCooked(none)).toBe(100);
  });
});

describe("tiers", () => {
  it.each([
    [0, "raw"], [19, "raw"], [20, "medium"], [49, "medium"], [50, "well"], [79, "well"], [80, "charcoal"], [100, "charcoal"],
  ])("%i is %s", (cooked, key) => expect(tierFor(cooked).key).toBe(key));
});

describe("fresh profiles", () => {
  const empty = { activeWeeks: 0, mergedExternalPRs: 0, substantialRepos: 0, originalRepos: 0, forks: 0, forkRatio: 0, starsFromOthers: 0, topLanguage: null, reposWithReadme: 0 };
  it("spots empty and brand-new accounts", () => {
    expect(isFresh(features(empty))).toBe(true);
    expect(isFresh(features({ ...empty, activeWeeks: 1, forks: 1, accountAgeDays: 5 }))).toBe(true);
  });
  it("scores anyone who has something to show", () => {
    expect(isFresh(features({ ...empty, originalRepos: 1 }))).toBe(false);
    expect(isFresh(features({ ...empty, mergedExternalPRs: 1 }))).toBe(false);
    expect(isFresh(features({ ...empty, lc: { easy: 1, medium: 0, hard: 0 } }))).toBe(false);
    expect(isFresh(features({ ...empty, forks: 9, forkRatio: 1 }))).toBe(false);
  });
  it("does not roast them", () => expect(judge(features(empty)).roasts).toEqual([]));
});

describe("roasts", () => {
  const triggers: Record<string, Partial<Features>> = {
    sahara: { activeWeeks: 0 },
    "quiet-weeks": { activeWeeks: 3 },
    "gym-membership": { activeWeeks: 14 },
    steady: { activeWeeks: 18 },
    "touch-grass": { activeWeeks: 22 },
    "solo-arc": { mergedExternalPRs: 0 },
    "some-prs": { mergedExternalPRs: 1 },
    "maintainers-know": { mergedExternalPRs: 10 },
    "fork-collector": { forks: 8, originalRepos: 2, forkRatio: 0.8 },
    "zero-readmes": { reposWithReadme: 0, substantialRepos: 0 },
    "great-trailers": { substantialRepos: 0 },
    "no-repos": { originalRepos: 0, forks: 0, forkRatio: 0 },
    "suspiciously-employable": { substantialRepos: 8 },
    "one-language": { topLanguage: { name: "Java", count: 5, of: 5 } },
    "hidden-gems": { starsFromOthers: 0 },
    stars: { starsFromOthers: 100 },
    "comfort-zone": { lc: { easy: 100, medium: 5, hard: 0 } },
    "many-hards": { lc: { easy: 100, medium: 100, hard: 50 } },
    "free-trial": { lc: { easy: 5, medium: 0, hard: 0 } },
    "warm-up": { cfRating: 900, cfMaxRating: 950 },
    peaked: { cfRating: 1200, cfMaxRating: 1400, cfPeakYear: 2024 },
    "cf-strong": { cfRating: 1600, cfMaxRating: 1600 },
    "account-age": {},
  };

  it("has a trigger for every rule", () => {
    expect(Object.keys(triggers).sort()).toEqual(ROASTS.map((r) => r.id).sort());
  });

  it.each(ROASTS.map((r) => [r.id, r] as const))("%s fires on its trigger with clean text", (id, rule) => {
    const f = features(triggers[id]);
    expect(rule.when(f)).toBe(true);
    expect(rule.text(f)).not.toMatch(/undefined|null|NaN/);
  });

  it("never fires a rule whose data is missing", () => {
    const f = features({ mergedExternalPRs: null, substantialRepos: null, reposWithReadme: null, topLanguage: null });
    const fired = ROASTS.filter((r) => r.when(f)).map((r) => r.topic);
    expect(fired).not.toContain("impact");
    expect(fired).not.toContain("repos");
    expect(fired).not.toContain("cp");
    expect(fired).not.toContain("dsa");
  });

  it("only claims zero READMEs when every repo was checked", () => {
    const ids = (f: Features) => pickRoasts(f).map((r) => r.id);
    expect(ids(features({ substantialRepos: 0, reposWithReadme: null }))).not.toContain("zero-readmes");
    expect(ids(features({ substantialRepos: 0, reposWithReadme: 2 }))).not.toContain("zero-readmes");
  });

  it("drops the year when the peak year is unknown", () => {
    const rule = ROASTS.find((r) => r.id === "peaked")!;
    expect(rule.text(features({ cfRating: 1200, cfMaxRating: 1500 }))).toContain("300 points off");
  });

  it("returns 2-3, one per topic, highest priority first", () => {
    for (const over of Object.values(triggers)) {
      const r = pickRoasts(features(over));
      expect(r.length).toBeGreaterThanOrEqual(2);
      expect(r.length).toBeLessThanOrEqual(3);
      const rules = r.map((x) => ROASTS.find((y) => y.id === x.id)!);
      expect(new Set(rules.map((x) => x.topic)).size).toBe(r.length);
      expect(rules.map((x) => x.priority)).toEqual(rules.map((x) => x.priority).sort((a, b) => b - a));
    }
  });
});

describe("fix", () => {
  it("points at the weakest available score", () => {
    expect(pickFix({ ...none, consistency: 0.9, dsa: 0.1 })).toMatch(/LeetCode/);
    expect(pickFix({ ...none, consistency: 0.1, dsa: 0.9 })).toMatch(/every week/);
  });
  it("breaks ties by weight", () => expect(pickFix({ ...none, reach: 0, impact: 0 })).toMatch(/PR merged/));
  it("has nothing to add for strong profiles", () => expect(pickFix({ ...none, impact: 0.95 })).toMatch(/go apply/));
});
