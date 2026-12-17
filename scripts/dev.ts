import { existsSync } from "node:fs";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";

if (existsSync(".env")) process.loadEnvFile(".env");
const { default: app } = await import("../src/index.js");

const port = Number(process.env.PORT ?? 8787);
const local = new Hono().use(serveStatic({ root: "./public" })).route("/", app);
local.notFound((c) => app.fetch(c.req.raw));
serve({ fetch: local.fetch, port }, () => console.log(`http://localhost:${port}`));
