import { afterEach, describe, expect, it, vi } from "vitest";
import { countActiveWeeks, extractFeatures, isCandidateRepo } from "../src/features.js";
import { fetchCodeforces } from "../src/sources/codeforces.js";
import { GithubUnavailable, UserNotFound, fetchGithub } from "../src/sources/github.js";
import { fetchLeetcode } from "../src/sources/leetcode.js";
import { parseQuery } from "../src/query.js";

const env = { GITHUB_TOKEN: "t" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const mockFetch = (fn: (url: string, body: any) => Response | Promise<Response>) => {
  const mock = vi.fn(async (url: string, init?: RequestInit) => fn(url, init?.body ? JSON.parse(init.body as string) : null));
  vi.stubGlobal("fetch", mock);
  return mock;
};
afterEach(() => vi.unstubAllGlobals());

const profile = { user: { login: "Ada", avatarUrl: "a", createdAt: "2020-01-01T00:00:00Z", followers: { totalCount: 1 },
  contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ date: "2026-01-01", contributionCount: 2 }] }] } } } };
const repo = (name: string, over = {}) => ({ name, stargazerCount: 2, diskUsage: 80, createdAt: "2025-01-01T00:00:00Z", pushedAt: "2025-03-01T00:00:00Z", primaryLanguage: { name: "Go" }, ...over });

function github(over: { search?: () => Response; readme?: () => Response } = {}) {
  return mockFetch((url, body) => {
    if (url.includes("/search/")) return over.search?.() ?? json({ total_count: 4 });
    if (body.query.includes("contributionCalendar")) return json({ data: profile });
    if (body.query.includes("totalCount"))
      return json({ data: { user: { repositories: { totalCount: 2, nodes: [repo("tiny", { diskUsage: 3 }), repo("real")] }, forks: { totalCount: 2 } } } });
    return over.readme?.() ?? json({ data: { r0: { object: { entries: [{ name: "readme.md" }] } }, r1: { object: null } } });
  });
}

describe("github", () => {
  it("turns raw data into features", async () => {
    const mock = github();
    const f = extractFeatures(await fetchGithub(env, "ada", isCandidateRepo), null, null);
    expect(f).toMatchObject({ substantialRepos: 1, reposWithReadme: 1, originalRepos: 2, forks: 2, forkRatio: 0.5, starsFromOthers: 4, mergedExternalPRs: 4, activeWeeks: 1 });
    for (const [, init] of mock.mock.calls) {
      expect((init!.headers as Record<string, string>)["User-Agent"]).toBeTruthy();
      expect(init!.signal).toBeInstanceOf(AbortSignal);
    }
  });
  it("drops merged PRs when search is rate limited", async () => {
    github({ search: () => json({}, 403) });
    expect((await fetchGithub(env, "ada", isCandidateRepo)).mergedExternalPRs).toBeNull();
  });
  it("drops projects when README checks fail", async () => {
    github({ readme: () => json({}, 502) });
    const f = extractFeatures(await fetchGithub(env, "ada", isCandidateRepo), null, null);
    expect([f.substantialRepos, f.reposWithReadme]).toEqual([null, null]);
  });
  it("tells a missing user from an outage", async () => {
    mockFetch(() => json({ data: { user: null }, errors: [{ type: "NOT_FOUND", message: "" }] }));
    await expect(fetchGithub(env, "x", isCandidateRepo)).rejects.toBeInstanceOf(UserNotFound);
    mockFetch(() => json({}, 401));
    await expect(fetchGithub(env, "x", isCandidateRepo)).rejects.toBeInstanceOf(GithubUnavailable);
  });
});

describe("countActiveWeeks", () => {
  const days = (n: number, count: number) => Array.from({ length: n }, (_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), count }));
  it("never exceeds 26, even though the calendar spans 27 weeks", () => expect(countActiveWeeks(days(183, 1))).toBe(26));
  it("is 0 for an empty graph", () => expect(countActiveWeeks(days(183, 0))).toBe(0));
});

describe("codeforces", () => {
  it("handles missing handles, unrated users and outages", async () => {
    expect(await fetchCodeforces(env, "", 200)).toEqual({ status: "skipped" });
    mockFetch(() => json({ status: "FAILED", comment: "handles: User with handle x not found" }, 400));
    expect(await fetchCodeforces(env, "x", 200)).toEqual({ status: "not_found" });
    mockFetch(() => json({ status: "FAILED", comment: "Call limit exceeded" }, 400));
    expect(await fetchCodeforces(env, "x", 200)).toEqual({ status: "unavailable" });
    mockFetch(() => json({ status: "OK", result: [{ handle: "x" }] }));
    expect(await fetchCodeforces(env, "x", 200)).toMatchObject({ status: "ok", data: { rating: null } });
  });
  it("finds the peak year from rating history", async () => {
    mockFetch((url) =>
      url.includes("user.info")
        ? json({ status: "OK", result: [{ rating: 1200, maxRating: 1500, rank: "pupil" }] })
        : json({ status: "OK", result: [{ newRating: 1500, ratingUpdateTimeSeconds: Date.UTC(2023, 5) / 1000 }, { newRating: 1200, ratingUpdateTimeSeconds: Date.UTC(2025, 5) / 1000 }] }),
    );
    expect(await fetchCodeforces(env, "x", 200)).toMatchObject({ data: { peakYear: 2023 } });
  });
});

describe("leetcode", () => {
  it.each([
    ["non-200", () => new Response("no", { status: 403 }), "unavailable"],
    ["bad JSON", () => new Response("<html>"), "unavailable"],
    ["null user", () => json({ data: { matchedUser: null } }), "not_found"],
    ["changed shape", () => json({ data: { matchedUser: { stats: 1 } } }), "unavailable"],
    ["network error", () => { throw new Error("timeout"); }, "unavailable"],
  ])("survives %s", async (_n, respond, status) => {
    mockFetch(respond);
    expect(await fetchLeetcode(env, "x")).toEqual({ status });
  });
  it("reads counts", async () => {
    mockFetch(() => json({ data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: [{ difficulty: "All", count: 6 }, { difficulty: "Easy", count: 3 }, { difficulty: "Medium", count: 2 }, { difficulty: "Hard", count: 1 }] } } } }));
    expect(await fetchLeetcode(env, "x")).toEqual({ status: "ok", data: { easy: 3, medium: 2, hard: 1 } });
  });
});

describe("parseQuery", () => {
  it("accepts handles, @handles and pasted profile URLs", () => {
    expect(parseQuery("@Ada", "", "")).toEqual({ gh: "Ada", cf: "", lc: "" });
    expect(parseQuery("https://github.com/ada/", "https://codeforces.com/profile/t.x", "leetcode.com/u/lee_1/")).toEqual({ gh: "ada", cf: "t.x", lc: "lee_1" });
  });
  it("rejects junk, including search-query injection", () => {
    for (const bad of ["", "a b", "a+org:x", "<b>", "a/b/c", "x".repeat(60)]) expect(parseQuery(bad, "", "")).toBeNull();
  });
  it("ignores malformed optional handles", () => expect(parseQuery("ada", "a b", "<x>")).toEqual({ gh: "ada", cf: "", lc: "" }));
});
