import { html, raw } from "hono/html";
import { CONFIG } from "../config.js";
import { queryString } from "../query.js";
import { tierFor } from "../score.js";
import type { Features, Query, Result, ScoreKey } from "../types.js";
import { icons, roastIcon } from "./icons.js";
import { layout, quickForm, type Html, type PageContext } from "./layout.js";

const FRESH_HEAT = "#FF8A5B";

export const resultUrls = (origin: string, r: Result, q: Query) => {
  const qs = queryString(q);
  return { page: `${origin}/u/${r.github}${qs}`, image: `${origin}/og/${r.github}.png${qs}` };
};

const n = (x: number) => x.toLocaleString("en-US");
const count = (x: number, one: string, many = `${one}s`) => `${n(x)} ${x === 1 ? one : many}`;
const solved = (lc: NonNullable<Features["lc"]>) => lc.easy + lc.medium + lc.hard;

function breakdown(r: Result): { key: ScoreKey; label: string; stat: string }[] {
  const f = r.features;
  const missing = (s: string) => (s === "skipped" ? "not provided" : "unavailable");
  return [
    { key: "consistency", label: "Consistency", stat: `${f.activeWeeks}/${CONFIG.weeks} active weeks` },
    { key: "impact", label: "Open-source impact", stat: f.mergedExternalPRs != null ? count(f.mergedExternalPRs, "merged PR") : "unavailable" },
    { key: "projects", label: "Projects", stat: f.substantialRepos != null ? count(f.substantialRepos, "solid repo") : "unavailable" },
    { key: "reach", label: "Reach", stat: count(f.starsFromOthers, "star") },
    { key: "cp", label: "Competitive programming", stat: f.cfRating != null ? `${f.cfRating} rating` : r.sources.cf === "ok" ? "unrated" : missing(r.sources.cf) },
    ...(CONFIG.leetcodeEnabled
      ? [{ key: "dsa" as const, label: "DSA", stat: f.lc ? `${n(solved(f.lc))} solved` : missing(r.sources.lc) }]
      : []),
  ];
}

const COUNT_UP = `(function(){var e=document.getElementById("num"),t=+e.dataset.to,s;
if(matchMedia("(prefers-reduced-motion: reduce)").matches||!t||document.hidden)return;
e.textContent="0";requestAnimationFrame(function f(now){s=s||now;var p=Math.min(1,(now-s)/1200);
e.textContent=Math.round(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})})()`;

export function resultPage(ctx: PageContext, r: Result, q: Query): Html {
  const tier = tierFor(r.cooked);
  const url = resultUrls(ctx.origin, r, q);
  const title = r.fresh ? `${r.github} is fresh out the packet 🥚` : `${r.github} is ${r.cooked}% cooked ${tier.emoji}`;
  const shareText = r.fresh
    ? `I'm fresh out the packet 🥚 how cooked are you for placements? check yours → ${url.page}`
    : `I'm ${r.cooked}% cooked for placements ${tier.emoji} check yours → ${url.page}`;
  const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}`;
  const f = r.features;

  const shareX = html`<a class="btn primary" href="${xUrl}" target="_blank" rel="noopener">${icons.x}Share on X</a>`;
  const copy = html`<button class="btn outline" type="button" data-copy="${url.page}">${icons.link}<span>Copy link</span></button>`;

  const verdict = r.fresh
    ? html`<section class="fresh"><div class="glow" aria-hidden="true"></div>
<h1>Fresh out the packet 🥚</h1><p class="tagline">come back after your first project.</p></section>`
    : html`<section class="score" id="score"><div class="glow" aria-hidden="true"></div>
<h1><span class="vh">@${r.github} is ${r.cooked}% cooked</span><span class="number" aria-hidden="true"><span id="num" data-to="${r.cooked}">${r.cooked}</span>%</span><span class="word" aria-hidden="true">cooked</span></h1>
<script nonce="${ctx.nonce}">${raw(COUNT_UP)}</script>
<p class="tier"><span class="pill">${tier.name} ${tier.emoji}</span><span class="tagline">${tier.tagline}</span></p>
<div class="thermo" aria-hidden="true"><div class="thermo-bar"><i style="left:${r.cooked}%"></i></div>
<div class="thermo-labels">${CONFIG.tiers.map((t) => html`<span class="${t.key === tier.key ? "on" : ""}">${t.name}</span>`)}</div></div>
</section>`;

  return layout(ctx, {
    title,
    page: "result",
    heat: r.fresh ? FRESH_HEAT : tier.heat,
    head: html`<meta name="robots" content="noindex">
<meta name="description" content="How cooked are you for placements? Check yours.">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="How cooked are you for placements? Check yours.">
<meta property="og:url" content="${url.page}">
<meta property="og:image" content="${url.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">`,
    body: html`<main class="col">
<div class="who"><img src="${r.avatarUrl}" width="48" height="48" alt=""><div><p class="name">@${r.github}</p>
<ul class="chips"><li>GitHub</li>${f.cfRating != null ? html`<li>CF ${f.cfRating}</li>` : ""}${f.lc ? html`<li>LC ${solved(f.lc)}</li>` : ""}</ul></div></div>
${r.notes.length ? html`<div class="notes">${r.notes.map((t) => html`<p>${t}</p>`)}</div>` : ""}
${verdict}
<section class="roasts" aria-label="Your roast">
${r.roasts.map((x, i) => html`<p class="roast" style="--i:${i}">${roastIcon[x.icon]}<span>${x.text}</span></p>`)}
<p class="fix" style="--i:${r.roasts.length}"><b>fix:</b> ${r.fix}</p>
</section>
<section class="looked"><h2>What we looked at</h2>
${f.cfRating != null || f.lc ? html`<p class="hint">Codeforces${CONFIG.leetcodeEnabled ? " and LeetCode" : ""} can only help your score, never hurt it.</p>` : ""}
${breakdown(r).map(({ key, label, stat }) => {
  const s = r.scores[key];
  return html`<div class="bar${s == null ? " off" : ""}"><p><span>${label}</span><span class="stat">${stat}</span></p><div class="track"><i style="width:${Math.round((s ?? 0) * 100)}%"></i></div></div>`;
})}
</section>
<section class="share" id="share" aria-label="Share">${shareX}${copy}
<a class="btn plain" href="${url.image}" download="how-cooked-${r.github}.png">${icons.download}Download card</a></section>
${quickForm("Roast a friend", "Roast them")}
<p class="again"><a href="/">Try another</a></p>
</main>
<div class="dock" id="dock" inert><div>${shareX}${copy}</div></div>`,
  });
}
