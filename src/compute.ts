import { CONFIG } from "./config.js";
import { extractFeatures, isCandidateRepo } from "./features.js";
import { judge } from "./score.js";
import { fetchCodeforces } from "./sources/codeforces.js";
import { fetchGithub } from "./sources/github.js";
import { fetchLeetcode } from "./sources/leetcode.js";
import type { ApiEnv, Optional, Query, Result } from "./types.js";

export async function compute(env: ApiEnv, q: Query): Promise<Result> {
  const [gh, cf, lc] = await Promise.all([
    fetchGithub(env, q.gh, isCandidateRepo),
    fetchCodeforces(env, q.cf, CONFIG.roasts.cfDrop),
    fetchLeetcode(env, q.lc),
  ]);

  const features = extractFeatures(
    gh,
    cf.status === "ok" ? cf.data : null,
    lc.status === "ok" ? lc.data : null,
  );
  const verdict = judge(features);

  const notes: string[] = [];
  const note = (name: string, handle: string, source: Optional<unknown>) => {
    if (source.status === "unavailable") notes.push(`Couldn't reach ${name}, scored without it.`);
    if (source.status === "not_found") notes.push(`Couldn't find ${handle} on ${name}, scored without it.`);
  };
  note("Codeforces", q.cf, cf);
  note("LeetCode", q.lc, lc);
  if (cf.status === "ok" && cf.data.rating == null) notes.push("No Codeforces rating yet, scored without it.");
  if (features.mergedExternalPRs == null) notes.push("GitHub search is busy, scored without merged PRs.");
  if (features.substantialRepos == null) notes.push("Couldn't check your READMEs, scored without projects.");

  return {
    github: gh.login,
    avatarUrl: gh.avatarUrl,
    cooked: verdict.cooked,
    tier: verdict.tier.key,
    fresh: verdict.fresh,
    scores: verdict.scores,
    features,
    roasts: verdict.roasts,
    fix: verdict.fix,
    sources: { cf: cf.status, lc: lc.status },
    notes,
    computedAt: new Date().toISOString(),
  };
}

export const isPartial = (r: Result) =>
  r.sources.cf === "unavailable" ||
  r.sources.lc === "unavailable" ||
  r.features.mergedExternalPRs == null ||
  r.features.substantialRepos == null;
