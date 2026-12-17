import { CONFIG } from "./config.js";
import type { Query } from "./types.js";

const GITHUB = /^[a-z\d][a-z\d_-]{0,38}$/i;
const CODEFORCES = /^[\w.-]{2,32}$/;
const LEETCODE = /^[\w.-]{1,40}$/;

const tidy = (s: string | undefined) =>
  (s ?? "")
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?(github\.com|codeforces\.com\/profile|leetcode\.com(\/u)?)\//i, "")
    .replace(/^@/, "")
    .replace(/\/$/, "");

export function parseQuery(gh?: string, cf?: string, lc?: string): Query | null {
  const q = { gh: tidy(gh), cf: tidy(cf), lc: tidy(lc) };
  if (!GITHUB.test(q.gh)) return null;
  return { gh: q.gh, cf: CODEFORCES.test(q.cf) ? q.cf : "", lc: CONFIG.leetcodeEnabled && LEETCODE.test(q.lc) ? q.lc : "" };
}

export function queryString({ cf, lc }: Pick<Query, "cf" | "lc">): string {
  const p = new URLSearchParams();
  if (cf) p.set("cf", cf);
  if (lc) p.set("lc", lc);
  return p.size ? `?${p}` : "";
}

export const cacheKey = (q: Query) => `v2:${q.gh}:${q.cf}:${q.lc}`.toLowerCase();
