import { Redis } from "@upstash/redis";

export interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  hit(key: string, windowSeconds: number): Promise<number>;
  addToTally(key: string, amount: number, ttlSeconds: number): Promise<void>;
  tally(key: string): Promise<{ n: number; sum: number }>;
}

export function redisStore(redis: Redis): Store {
  return {
    get: (key) => redis.get(key),
    set: async (key, value, ttl) => void (await redis.set(key, value, { ex: ttl })),
    async hit(key, window) {
      const [count] = await redis.multi().incr(key).expire(key, window, "NX").exec<[number, number]>();
      return count;
    },
    async addToTally(key, amount, ttl) {
      await redis.multi().hincrby(key, "n", 1).hincrby(key, "sum", amount).expire(key, ttl).exec();
    },
    async tally(key) {
      const t = await redis.hgetall<{ n: number; sum: number }>(key);
      return { n: Number(t?.n ?? 0), sum: Number(t?.sum ?? 0) };
    },
  };
}

export function memoryStore(): Store {
  const data = new Map<string, { value: unknown; expires: number }>();
  const read = (key: string) => {
    const e = data.get(key);
    if (e && e.expires > Date.now()) return e;
    data.delete(key);
    return null;
  };
  const write = (key: string, value: unknown, ttl: number) => {
    if (data.size > 1000) data.delete(data.keys().next().value!);
    data.set(key, { value, expires: Date.now() + ttl * 1000 });
  };
  const tally = (key: string) => (read(key)?.value as { n: number; sum: number } | undefined) ?? { n: 0, sum: 0 };
  return {
    get: async <T>(key: string) => (read(key)?.value as T | undefined) ?? null,
    set: async (key, value, ttl) => write(key, value, ttl),
    async hit(key, window) {
      const e = read(key);
      if (e) return (e.value = (e.value as number) + 1);
      write(key, 1, window);
      return 1;
    },
    async addToTally(key, amount, ttl) {
      const t = tally(key);
      write(key, { n: t.n + 1, sum: t.sum + amount }, ttl);
    },
    tally: async (key) => tally(key),
  };
}

export function createStore(env: NodeJS.ProcessEnv): Store {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStore(new Redis({ url, token }));
  if (env.VERCEL) console.warn("No Redis configured: caching and rate limits only work per instance");
  return memoryStore();
}
