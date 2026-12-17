import { Redis } from "@upstash/redis";
import { afterEach, expect, it, vi } from "vitest";
import { redisStore } from "../src/store.js";

afterEach(() => vi.unstubAllGlobals());

it("redisStore speaks Redis correctly", async () => {
  const data = new Map<string, any>();
  const sent: string[] = [];
  const run = ([cmd, key, ...a]: any[]): unknown => {
    sent.push([cmd, key, ...a].join(" ").toLowerCase());
    switch (String(cmd).toLowerCase()) {
      case "get": return data.get(key) ?? null;
      case "set": data.set(key, a[0]); return "OK";
      case "incr": data.set(key, (data.get(key) ?? 0) + 1); return data.get(key);
      case "expire": return 1;
      case "hincrby": { const h = data.get(key) ?? {}; h[a[0]] = String(Number(h[a[0]] ?? 0) + Number(a[1])); data.set(key, h); return Number(h[a[0]]); }
      case "hgetall": return Object.entries(data.get(key) ?? {}).flat();
    }
  };
  const b64 = (v: any): any => (typeof v === "string" ? (v === "OK" ? v : Buffer.from(v).toString("base64")) : Array.isArray(v) ? v.map(b64) : v);
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string);
    const encode = new Headers(init.headers).get("Upstash-Encoding") === "base64" ? b64 : (v: unknown) => v;
    const reply = Array.isArray(body[0]) ? body.map((c: any[]) => ({ result: encode(run(c)) })) : { result: encode(run(body)) };
    return new Response(JSON.stringify(reply));
  });

  const s = redisStore(new Redis({ url: "https://x.upstash.io", token: "t" }));
  expect(await s.get("v2:a::")).toBeNull();
  await s.set("v2:a::", { cooked: 5, fix: "naïve 💀" }, 86400);
  expect(await s.get("v2:a::")).toEqual({ cooked: 5, fix: "naïve 💀" });
  expect([await s.hit("limit:x", 60), await s.hit("limit:x", 60)]).toEqual([1, 2]);
  expect(await s.tally("stats:d")).toEqual({ n: 0, sum: 0 });
  await s.addToTally("stats:d", 40, 99);
  await s.addToTally("stats:d", 60, 99);
  expect(await s.tally("stats:d")).toEqual({ n: 2, sum: 100 });
  expect(sent).toContain("expire limit:x 60 nx");
  expect(sent.find((c) => c.startsWith("set "))).toMatch(/ ex 86400$/);
});
