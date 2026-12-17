import type { Features } from "../src/types.js";

export const features = (over: Partial<Features> = {}): Features => ({
  accountAgeDays: 900,
  followers: 5,
  activeWeeks: 12,
  mergedExternalPRs: 2,
  substantialRepos: 3,
  originalRepos: 8,
  forks: 2,
  forkRatio: 0.2,
  reposWithReadme: 4,
  starsFromOthers: 6,
  reposTruncated: false,
  topLanguage: { name: "Python", count: 3, of: 8 },
  cfRating: null,
  cfMaxRating: null,
  cfPeakYear: null,
  lc: null,
  ...over,
});
