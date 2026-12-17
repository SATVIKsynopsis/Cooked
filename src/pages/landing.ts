import { html } from "hono/html";
import { CONFIG } from "../config.js";
import { icons } from "./icons.js";
import { layout, type Html, type PageContext } from "./layout.js";

const TITLE = "How cooked are you for placements?";

export const landingPage = (ctx: PageContext, stats: { count: number; average: number } | null): Html => {
  const leetcode = CONFIG.leetcodeEnabled;
  const PITCH = `We read your ${leetcode ? "GitHub, Codeforces and LeetCode" : "GitHub and Codeforces"}. Then we roast you. Lovingly.`;
  return layout(ctx, {
    title: TITLE,
    page: "landing",
    head: html`<meta name="description" content="${PITCH}">
<meta property="og:type" content="website">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${PITCH}">
<meta property="og:url" content="${ctx.origin}/">
<meta property="og:image" content="${ctx.origin}/og-home.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`,
    body: html`<main class="col">
<h1 class="hero">How <span class="hot">cooked</span> are you for placements?</h1>
<p class="sub">${PITCH}</p>
<form id="check" action="/go" method="get" data-go>
<label class="vh" for="gh">GitHub username</label>
<div class="field big"><span class="prefix">${icons.github}<span>github.com/</span></span><input id="gh" name="gh" type="text" required autofocus maxlength="100" autocapitalize="none" autocorrect="off" autocomplete="username" spellcheck="false" enterkeyhint="go" aria-describedby="gh-error"></div>
<p class="field-error" id="gh-error" role="alert" hidden></p>
<button class="toggle" type="button" aria-expanded="false" aria-controls="extra">${icons.plus}add Codeforces${leetcode ? " / LeetCode" : ""} (optional)</button>
<div class="extra" id="extra"><div>
<label for="cf">Codeforces handle</label>
<div class="field"><input id="cf" name="cf" type="text" maxlength="100" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false"></div>
${
  leetcode
    ? html`<label for="lc">LeetCode username</label>
<div class="field"><input id="lc" name="lc" type="text" maxlength="100" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false"></div>`
    : html`<p class="soon">LeetCode support coming soon</p>`
}
</div></div>
<button class="btn primary wide" id="go" type="submit">Check how cooked I am 🔥</button>
</form>
${
  stats
    ? html`<p class="proof"><b>${stats.count.toLocaleString("en-US")}</b> people checked today · average: <b>${stats.average}%</b> cooked</p>`
    : ""
}
</main>`,
  });
};
