import { html, raw } from "hono/html";
import type { HtmlEscapedString } from "hono/utils/html";
import { CONFIG } from "../config.js";
import css from "../styles.js";
import { flame, icons, pan } from "./icons.js";

export type Html = HtmlEscapedString | Promise<HtmlEscapedString>;

export interface PageContext {
  origin: string;
  nonce: string;
  sourceUrl: string;
}

export const DEFAULT_HEAT = CONFIG.tiers.find((t) => t.key === "well")!.heat;

export const layout = (
  ctx: PageContext,
  p: { title: string; heat?: string; head?: unknown; body: unknown; page: string },
): Html => html`<!DOCTYPE html>
<html lang="en" style="--heat:${p.heat ?? DEFAULT_HEAT}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="theme-color" content="#0E0B0A">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
${p.head ?? ""}
<style>${raw(css)}</style>
<noscript><style>.extra{grid-template-rows:1fr}.extra>div{visibility:visible}.toggle{display:none}</style></noscript>
<script src="/app.js" defer></script>
</head>
<body class="${p.page}">
<header class="top"><a class="wordmark" href="/">${flame()}how cooked?</a></header>
${p.body}
<footer class="foot"><p>Just for fun. Not a real hiring signal.</p><p>built by <a href="https://x.com/idontcompile" rel="noopener">@idontcompile</a>${
  ctx.sourceUrl ? html` · <a href="${ctx.sourceUrl}" rel="noopener">source</a>` : ""
}</p></footer>
<div class="loader" id="loader" role="status" hidden>${pan}<p id="loader-line">preheating the oven…</p></div>
</body>
</html>`;

export const quickForm = (label: string, button: string): Html => html`<form class="quick" action="/go" method="get" data-go>
<label for="quick-gh">${label}</label>
<div class="quick-row">
<div class="field"><span class="prefix">${icons.github}</span><input id="quick-gh" name="gh" type="text" placeholder="github username" required maxlength="100" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false"></div>
<button class="btn primary" type="submit" aria-label="${button}">${icons.arrow}</button>
</div>
<p class="field-error" role="alert" hidden></p>
</form>`;
