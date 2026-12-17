import { createHmac } from "node:crypto";
import { Hono, type Context } from "hono";
import { ogError, ogImage } from "./og.js";
import { landingPage } from "./pages/landing.js";
import type { PageContext } from "./pages/layout.js";
import { brokenPage, invalidPage, lostPage, notFoundPage, rateLimitedPage } from "./pages/message.js";
import { resultPage } from "./pages/result.js";
import { isPartial } from "./compute.js";
import { parseQuery, queryString } from "./query.js";
import { RateLimited, getResult, todayStats } from "./result.js";
import { UserNotFound } from "./sources/github.js";
import { createStore } from "./store.js";

type App = { Variables: { nonce: string } };
type C = Context<App>;
const app = new Hono<App>();
const env = process.env;
const store = createStore(env);

app.use(async (c, next) => {
  const nonce = crypto.randomUUID();
  c.set("nonce", nonce);
  await next();
  if (!c.res.headers.get("Content-Type")?.startsWith("text/html")) return;
  c.header(
    "Content-Security-Policy",
    `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self' data: https://avatars.githubusercontent.com; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
  );
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("X-Content-Type-Options", "nosniff");
});

function publicUrl(c: C): URL {
  const url = new URL(c.req.url);
  const host = c.req.header("X-Forwarded-Host");
  const proto = c.req.header("X-Forwarded-Proto");
  if (host) url.host = host;
  if (proto) url.protocol = proto;
  return url;
}
const pageContext = (c: C): PageContext => ({
  origin: publicUrl(c).origin,
  nonce: c.get("nonce"),
  sourceUrl: env.SOURCE_URL ?? "",
});
const visitor = (c: C) =>
  createHmac("sha256", env.GITHUB_TOKEN ?? "local")
    .update(c.req.header("X-Real-IP") ?? "local")
    .digest("base64url")
    .slice(0, 22);

app.get("/", async (c) => c.html(landingPage(pageContext(c), await todayStats(store))));

app.get("/go", (c) => {
  const q = parseQuery(c.req.query("gh"), c.req.query("cf"), c.req.query("lc"));
  return q ? c.redirect(`/u/${q.gh}${queryString(q)}`) : c.html(invalidPage(pageContext(c)), 400);
});

app.get("/u/:github", async (c) => {
  const q = parseQuery(c.req.param("github"), c.req.query("cf"), c.req.query("lc"));
  if (!q) return c.html(invalidPage(pageContext(c)), 404);
  try {
    return c.html(resultPage(pageContext(c), await getResult(env, store, q, visitor(c)), q));
  } catch (e) {
    if (e instanceof UserNotFound) return c.html(notFoundPage(pageContext(c), q.gh), 404);
    if (e instanceof RateLimited) return c.html(rateLimitedPage(pageContext(c)), 429, { "Retry-After": "60" });
    console.error("result failed", e);
    return c.html(brokenPage(pageContext(c)), 502);
  }
});

app.get("/api/score", async (c) => {
  const q = parseQuery(c.req.query("gh"), c.req.query("cf"), c.req.query("lc"));
  if (!q) return c.json({ error: "invalid_username" }, 400);
  try {
    return c.json(await getResult(env, store, q, visitor(c)));
  } catch (e) {
    if (e instanceof UserNotFound) return c.json({ error: "user_not_found" }, 404);
    if (e instanceof RateLimited) return c.json({ error: "rate_limited" }, 429, { "Retry-After": "60" });
    console.error("api failed", e);
    return c.json({ error: "github_unavailable" }, 502);
  }
});

app.get("/og/:file{.+\\.png}", async (c) => {
  const { host } = publicUrl(c);
  const png = (body: ArrayBuffer, maxAge: number) =>
    c.body(body, 200, { "Content-Type": "image/png", "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}` });

  const q = parseQuery(c.req.param("file").slice(0, -4), c.req.query("cf"), c.req.query("lc"));
  try {
    if (!q) throw new UserNotFound();
    const result = await getResult(env, store, q, visitor(c));
    const card = await ogImage(result, host);
    return png(card.png, isPartial(result) || !card.complete ? 600 : 86_400);
  } catch (e) {
    const missing = e instanceof UserNotFound;
    if (!missing && !(e instanceof RateLimited)) console.error("og failed", e);
    const line = missing ? "We couldn't find that GitHub user." : "This one's still in the oven. Try again in a minute.";
    return png(await ogError(line, host), 60);
  }
});

app.notFound((c) => c.html(lostPage(pageContext(c)), 404));
app.onError((e, c) => {
  console.error("unhandled", e);
  return c.text("The oven's broken. Try again in a minute.", 500);
});

export default app;
