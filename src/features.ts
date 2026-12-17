import { CONFIG } from "./config.js";
import type { CodeforcesData, Features, GithubData, LeetcodeData, RawRepo } from "./types.js";

const DAY = 86_400_000;

export function isCandidateRepo(r: RawRepo): boolean {
  return (
    r.diskUsage > CONFIG.repo.minDiskKb &&
    r.pushedAt != null &&
    Date.parse(r.pushedAt) > Date.parse(r.createdAt) + CONFIG.repo.minLifeDays * DAY
  );
}

export function countActiveWeeks(days: GithubData["days"]): number {
  const recent = [...days].sort((a, b) => b.date.localeCompare(a.date)).slice(0, CONFIG.weeks * 7);
  let active = 0;
  for (let i = 0; i < recent.length; i += 7) {
    if (recent.slice(i, i + 7).some((d) => d.count > 0)) active++;
  }
  return active;
}

export function extractFeatures(
  gh: GithubData,
  cf: CodeforcesData | null,
  lc: LeetcodeData | null,
  now = new Date(),
): Features {
  const total = gh.originalRepos + gh.forks;
  const allChecked = gh.originalRepos === gh.repos.length && gh.repos.every((r) => r.hasReadme != null);

  const langs = new Map<string, number>();
  for (const r of gh.repos) if (r.language) langs.set(r.language, (langs.get(r.language) ?? 0) + 1);
  const top = [...langs].sort((a, b) => b[1] - a[1])[0];

  return {
    accountAgeDays: Math.max(0, Math.floor((now.getTime() - Date.parse(gh.createdAt)) / DAY)),
    followers: gh.followers,
    activeWeeks: countActiveWeeks(gh.days),
    mergedExternalPRs: gh.mergedExternalPRs,
    substantialRepos: gh.readmesOk ? gh.repos.filter((r) => isCandidateRepo(r) && r.hasReadme).length : null,
    originalRepos: gh.originalRepos,
    forks: gh.forks,
    forkRatio: total ? gh.forks / total : 0,
    reposWithReadme: allChecked ? gh.repos.filter((r) => r.hasReadme).length : null,
    starsFromOthers: gh.repos.reduce((n, r) => n + r.stars, 0),
    reposTruncated: gh.originalRepos > gh.repos.length,
    topLanguage: top ? { name: top[0], count: top[1], of: gh.repos.length } : null,
    cfRating: cf?.rating ?? null,
    cfMaxRating: cf?.maxRating ?? null,
    cfPeakYear: cf?.peakYear ?? null,
    lc,
  };
}
