import { CONFIG } from "./config.js";
import type { Features, IconKey, Roast, ScoreKey, Scores } from "./types.js";

type Topic = "activity" | "impact" | "repos" | "reach" | "dsa" | "cp" | "age";

export interface RoastRule {
  id: string;
  topic: Topic;
  icon: IconKey;
  priority: number;
  when: (f: Features) => boolean;
  text: (f: Features) => string;
}

const R = CONFIG.roasts;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const solved = (f: Features) => (f.lc ? f.lc.easy + f.lc.medium + f.lc.hard : 0);

export const ROASTS: RoastRule[] = [
  {
    id: "sahara", topic: "activity", icon: "graph", priority: 95,
    when: (f) => f.activeWeeks === 0,
    text: () => "contribution graph looks like the Sahara",
  },
  {
    id: "quiet-weeks", topic: "activity", icon: "graph", priority: 74,
    when: (f) => f.activeWeeks > 0 && f.activeWeeks <= R.quietWeeks,
    text: (f) => `active ${f.activeWeeks} of the last ${CONFIG.weeks} weeks. the contribution graph has commitment issues`,
  },
  {
    id: "gym-membership", topic: "activity", icon: "graph", priority: 25,
    when: (f) => f.activeWeeks > R.quietWeeks && f.activeWeeks < R.steadyWeeks,
    text: (f) => `active ${f.activeWeeks} of ${CONFIG.weeks} weeks. consistent like a gym membership in February`,
  },
  {
    id: "steady", topic: "activity", icon: "graph", priority: 28,
    when: (f) => f.activeWeeks >= R.steadyWeeks && f.activeWeeks < R.busyWeeks,
    text: (f) => `active ${f.activeWeeks} of ${CONFIG.weeks} weeks. low and slow, the proper way to cook`,
  },
  {
    id: "touch-grass", topic: "activity", icon: "graph", priority: 80,
    when: (f) => f.activeWeeks >= R.busyWeeks,
    text: () => "touch grass? never heard of her",
  },

  {
    id: "solo-arc", topic: "impact", icon: "code", priority: 90,
    when: (f) => f.mergedExternalPRs === 0,
    text: () => "0 merged PRs outside your own repos. solo career arc",
  },
  {
    id: "some-prs", topic: "impact", icon: "code", priority: 35,
    when: (f) => f.mergedExternalPRs != null && f.mergedExternalPRs > 0 && f.mergedExternalPRs < R.knownByMaintainers,
    text: (f) => `${plural(f.mergedExternalPRs!, "merged PR")} in other people's repos. guest appearance energy`,
  },
  {
    id: "maintainers-know", topic: "impact", icon: "trophy", priority: 85,
    when: (f) => f.mergedExternalPRs != null && f.mergedExternalPRs >= R.knownByMaintainers,
    text: () => "maintainers know your name. respect",
  },

  {
    id: "fork-collector", topic: "repos", icon: "repo", priority: 88,
    when: (f) => f.forkRatio > R.forkRatio && f.forks + f.originalRepos >= R.minReposForForkRoast,
    text: (f) => `${f.forks} of your ${f.forks + f.originalRepos} repos are forks. collector, not builder 💀`,
  },
  {
    id: "zero-readmes", topic: "repos", icon: "repo", priority: 82,
    when: (f) => f.reposWithReadme === 0 && f.originalRepos > 0,
    text: (f) => `${plural(f.originalRepos, "repo")}, zero READMEs. mysterious`,
  },
  {
    id: "great-trailers", topic: "repos", icon: "repo", priority: 65,
    when: (f) => f.substantialRepos === 0 && f.reposWithReadme !== 0 && f.originalRepos > 0 && !f.reposTruncated,
    text: (f) =>
      f.originalRepos === 1
        ? "1 repo, still in its pilot episode. we'd like a season two"
        : `${f.originalRepos} repos, none past the pilot episode. great trailers, no movie`,
  },
  {
    id: "no-repos", topic: "repos", icon: "repo", priority: 75,
    when: (f) => f.originalRepos === 0 && f.forks === 0,
    text: () => "0 public repos. stealth startup or a very clean desk",
  },
  {
    id: "suspiciously-employable", topic: "repos", icon: "repo", priority: 55,
    when: (f) => f.substantialRepos != null && f.substantialRepos >= R.manyProjects,
    text: (f) => `${f.substantialRepos} real projects with READMEs. suspiciously employable`,
  },
  {
    id: "one-language", topic: "repos", icon: "code", priority: 30,
    when: (f) =>
      f.topLanguage != null &&
      f.topLanguage.of >= R.monoLanguageMinRepos &&
      f.topLanguage.count / f.topLanguage.of >= R.monoLanguageShare,
    text: (f) => `${f.topLanguage!.count} of ${f.topLanguage!.of} repos are ${f.topLanguage!.name}. it's okay to see other languages`,
  },

  {
    id: "hidden-gems", topic: "reach", icon: "trophy", priority: 40,
    when: (f) => f.starsFromOthers === 0 && f.originalRepos >= 3 && !f.reposTruncated,
    text: (f) => `${f.originalRepos} repos, 0 stars. hidden gems. extremely hidden`,
  },
  {
    id: "stars", topic: "reach", icon: "trophy", priority: 60,
    when: (f) => f.starsFromOthers >= R.manyStars,
    text: (f) => `${plural(f.starsFromOthers, "star")}. strangers on the internet like your code`,
  },

  {
    id: "comfort-zone", topic: "dsa", icon: "code", priority: 86,
    when: (f) => f.lc != null && f.lc.hard === 0 && f.lc.easy >= R.lcComfortEasies,
    text: () => `${R.lcComfortEasies}+ easies, 0 hards. comfort zone much?`,
  },
  {
    id: "many-hards", topic: "dsa", icon: "trophy", priority: 70,
    when: (f) => f.lc != null && f.lc.hard >= R.lcManyHards,
    text: (f) => `${f.lc!.hard} LeetCode hards solved. blink twice if the algorithm is holding you hostage`,
  },
  {
    id: "free-trial", topic: "dsa", icon: "code", priority: 68,
    when: (f) => f.lc != null && solved(f) < R.lcFewSolved,
    text: (f) => `${solved(f)} LeetCode solved. still on the free trial`,
  },

  {
    id: "warm-up", topic: "cp", icon: "trophy", priority: 72,
    when: (f) => f.cfRating != null && f.cfRating < R.cfWarmup,
    text: () => "Codeforces rating still in warm-up mode",
  },
  {
    id: "peaked", topic: "cp", icon: "trophy", priority: 78,
    when: (f) => f.cfRating != null && f.cfMaxRating != null && f.cfMaxRating - f.cfRating >= R.cfDrop,
    text: (f) =>
      f.cfPeakYear != null
        ? `peaked in ${f.cfPeakYear}? your max rating misses you`
        : `${f.cfMaxRating! - f.cfRating!} points off your Codeforces peak. your max rating misses you`,
  },
  {
    id: "cf-strong", topic: "cp", icon: "trophy", priority: 69,
    when: (f) => f.cfRating != null && f.cfRating >= R.cfStrong,
    text: (f) => `Codeforces ${f.cfRating}. binary search is scared of you`,
  },

  {
    id: "account-age", topic: "age", icon: "graph", priority: 1,
    when: () => true,
    text: (f) => {
      const years = Math.floor(f.accountAgeDays / 365);
      return years >= 1
        ? `${plural(years, "year")} on GitHub. slow-cooked, low heat`
        : "less than a year on GitHub. still has that new-repo smell";
    },
  },
];

export function pickRoasts(f: Features): Roast[] {
  const picked: RoastRule[] = [];
  for (const rule of ROASTS.filter((r) => r.when(f)).sort((a, b) => b.priority - a.priority)) {
    if (picked.length >= R.max) break;
    if (rule.topic === "age" && picked.length >= 2) continue;
    if (!picked.some((p) => p.topic === rule.topic)) picked.push(rule);
  }
  return picked.map((r) => ({ id: r.id, icon: r.icon, text: r.text(f) }));
}

const FIXES: Record<ScoreKey, string> = {
  consistency: "ship something small every week for a month. green squares compound",
  impact: "get one PR merged in a real open-source repo this month",
  projects: "pick your best repo, give it a README, and keep building past day one",
  reach: "put one project where people can try it. one good demo beats ten quiet repos",
  cp: "do one Codeforces round a week, then solve the problem that beat you",
  dsa: "two LeetCode mediums a day. a month of that and interviews feel different",
};

export function pickFix(scores: Scores): string {
  const ranked = (Object.entries(scores) as [ScoreKey, number | null][])
    .filter((e): e is [ScoreKey, number] => e[1] != null)
    .sort((a, b) => a[1] - b[1] || CONFIG.weights[b[0]] - CONFIG.weights[a[0]]);
  const weakest = ranked[0];
  if (!weakest || weakest[1] >= 0.85) return "nothing, honestly. close this tab and go apply";
  return FIXES[weakest[0]];
}
