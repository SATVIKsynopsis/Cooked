import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONFIG } from "../src/config.js";
import app from "../src/index.js";
import { memoryStore } from "../src/store.js";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
let upstream = 0;

beforeEach(() => {
  upstream = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    upstream++;
    const body = init?.body ? JSON.parse(init.body as string) : {};
    const login = body.variables?.login ?? body.variables?.owner;
    if (url.includes("/search/")) return json({ total_count: 3 });
    if (login === "nobody") return json({ data: { user: null }, errors: [{ type: "NOT_FOUND", message: "" }] });
    if (login === "down") return json({}, 502);
    if (url.includes("leetcode")) return json({ data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: ["Easy", "Medium", "Hard"].map((difficulty) => ({ difficulty, count: 9 })) } } } });
    if (body.query?.includes("contributionCalendar"))
      return json({ data: { user: { login, avatarUrl: "https://x/a", createdAt: "2020-01-01T00:00:00Z", followers: { totalCount: 1 }, contributionsCollection: { contributionCalendar: { weeks: [] } } } } });
    return json({ data: { user: { repositories: { totalCount: 0, nodes: [] }, forks: { totalCount: 5 } } } });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  CONFIG.leetcodeEnabled = true;
});

const get = (path: string, ip = path) => app.request(path, { headers: { "X-Real-IP": ip, "X-Forwarded-Host": "cooked.test", "X-Forwarded-Proto": "https" } });

describe("routes", () => {
  it("renders a result with absolute public URLs, then serves it from cache", async () => {
    const res = await get("/u/ada");
    const body = await res.text();
    expect(res.status).toBe(200);
    expect(body).toContain('property="og:image" content="https://cooked.test/og/ada.png"');
    expect(res.headers.get("Content-Security-Policy")).toContain("nonce-");
    const calls = upstream;
    await get("/u/ADA");
    expect(upstream).toBe(calls);
  });

  it("maps failures to friendly pages", async () => {
    expect((await get("/u/nobody")).status).toBe(404);
    expect((await get("/u/a%20b")).status).toBe(404);
    expect((await get("/u/down")).status).toBe(502);
    expect((await get("/api/score?gh=")).status).toBe(400);
  });

  it("rate limits uncached results only", async () => {
    const codes: number[] = [];
    for (let i = 0; i <= CONFIG.rateLimit.max; i++) codes.push((await get(`/u/user${i}`, "spammer")).status);
    expect(codes.at(-2)).toBe(200);
    expect(codes.at(-1)).toBe(429);
    expect((await get("/u/user0", "spammer")).status).toBe(200);
  });

  it("draws PNGs, including for errors", async () => {
    for (const path of ["/og/ada.png", "/og/nobody.png"]) {
      const res = await get(path);
      expect(res.headers.get("Content-Type")).toBe("image/png");
      expect(new Uint8Array(await res.arrayBuffer()).slice(1, 4)).toEqual(new TextEncoder().encode("PNG"));
    }
  });
});

describe("leetcodeEnabled", () => {
  it("shows LeetCode when on", async () => {
    expect(await (await get("/")).text()).toContain('name="lc"');
    expect(await (await get("/u/ada?lc=someone")).text()).toContain("27 solved");
  });
  it("hides it everywhere when off", async () => {
    CONFIG.leetcodeEnabled = false;
    const home = await (await get("/")).text();
    expect(home).toContain("LeetCode support coming soon");
    expect(home).not.toContain('name="lc"');
    const result = await (await get("/u/ada?lc=someone")).text();
    expect(result).not.toMatch(/LeetCode|DSA|LC \d/);
  });
});

describe("memoryStore", () => {
  it("expires, counts and tallies", async () => {
    vi.useFakeTimers();
    const s = memoryStore();
    await s.set("a", 1, 10);
    expect([await s.hit("h", 60), await s.hit("h", 60)]).toEqual([1, 2]);
    await s.addToTally("t", 40, 60);
    await s.addToTally("t", 60, 60);
    expect(await s.tally("t")).toEqual({ n: 2, sum: 100 });
    vi.advanceTimersByTime(61_000);
    expect(await s.get("a")).toBeNull();
    expect(await s.hit("h", 60)).toBe(1);
    vi.useRealTimers();
  });
});
