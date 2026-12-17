import { compute, isPartial } from "./compute.js";
import { CONFIG } from "./config.js";
import { cacheKey } from "./query.js";
import type { Store } from "./store.js";
import type { ApiEnv, Query, Result } from "./types.js";

export class RateLimited extends Error {}

const DAY_S = 86_400;
const PARTIAL_S = 600;

async function safely<T>(what: string, work: Promise<T>, fallback: T): Promise<T> {
  try {
    return await work;
  } catch (e) {
    console.error(`storage: ${what} failed`, e);
    return fallback;
  }
}

export async function getResult(env: ApiEnv, store: Store, q: Query, visitor: string): Promise<Result> {
  const key = cacheKey(q);
  const cached = await safely("read", store.get<Result>(key), null);
  if (cached) return cached;

  const { max, windowSeconds } = CONFIG.rateLimit;
  if ((await safely("rate limit", store.hit(`limit:${visitor}`, windowSeconds), 0)) > max) throw new RateLimited();

  const result = await compute(env, q);
  await Promise.all([
    safely("write", store.set(key, result, isPartial(result) ? PARTIAL_S : DAY_S), undefined),
    result.fresh ? null : safely("tally", store.addToTally(statsKey(), result.cooked, 2 * DAY_S), undefined),
  ]);
  return result;
}

const statsKey = () => `stats:${new Date().toISOString().slice(0, 10)}`;
const STATS_MIN = 50;

export async function todayStats(store: Store): Promise<{ count: number; average: number } | null> {
  const { n, sum } = await safely("stats", store.tally(statsKey()), { n: 0, sum: 0 });
  return n >= STATS_MIN ? { count: n, average: Math.round(sum / n) } : null;
}
