import { existsSync, readFileSync } from "node:fs";
import { compute } from "../src/compute.js";
import type { ApiEnv } from "../src/types.js";

const args = process.argv.slice(2);
const fileAt = args.indexOf("--file");
const people =
  fileAt >= 0
    ? readFileSync(args[fileAt + 1] ?? "", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    : args;

if (!people.length) {
  console.error("usage: npm run tune -- github[:codeforces[:leetcode]] ...   or   --file people.txt");
  process.exit(1);
}

if (existsSync(".env")) process.loadEnvFile(".env");
const env: ApiEnv = process.env;
if (!env.GITHUB_TOKEN) {
  console.error("GITHUB_TOKEN is not set (export it or put it in .env)");
  process.exit(1);
}

const features: Record<string, unknown>[] = [];
const scores: Record<string, unknown>[] = [];
const lines: string[] = [];
const pct = (n: number | null) => (n == null ? "-" : Math.round(n * 100));

for (const person of people) {
  const [gh = "", cf = "", lc = ""] = person.split(":");
  try {
    const r = await compute(env, { gh, cf, lc });
    const f = r.features;
    features.push({
      user: gh, weeks: f.activeWeeks, PRs: f.mergedExternalPRs ?? "-", substantial: f.substantialRepos ?? "-",
      original: f.originalRepos, forks: f.forks, stars: f.starsFromOthers, cf: f.cfRating ?? "-",
      lc: f.lc ? `${f.lc.easy}/${f.lc.medium}/${f.lc.hard}` : "-",
    });
    const s = r.scores;
    scores.push({
      user: gh, consistency: pct(s.consistency), impact: pct(s.impact), projects: pct(s.projects),
      reach: pct(s.reach), cp: pct(s.cp), dsa: pct(s.dsa), "COOKED %": r.cooked, tier: r.fresh ? "fresh" : r.tier,
    });
    lines.push(`\n${gh}`, ...r.roasts.map((x) => `  - ${x.text}`), `  fix: ${r.fix}`, ...r.notes.map((n) => `  (${n})`));
  } catch (e) {
    lines.push(`\n${gh}\n  FAILED: ${e instanceof Error ? e.constructor.name + " " + e.message : e}`);
  }
}

console.log("\nFeatures");
console.table(features);
console.log("\nScores (0-100, higher = more ready)");
console.table(scores);
console.log(lines.join("\n"));
