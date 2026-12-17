# How cooked are you?

Enter a GitHub username (plus optional Codeforces and LeetCode handles) and get a "73% cooked" placement-readiness score, a tier, a few roasts and a shareable card. Just for fun, not a hiring signal.

Vercel, Hono, Upstash Redis, @vercel/og. No framework on the client, about 5 KB of JavaScript.

## Run it locally

```sh
npm install
cp .env.example .env    # then put your GitHub token in it
npm run dev             # http://localhost:8787
npm test
npm run typecheck
```

Without Redis settings, results are cached in memory until you restart.

**The token:** create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with "Public repositories (read-only)" access and no extra permissions. It is only used to read public data.

## Deploy

1. `npx vercel link` creates the Vercel project.
2. In the project's **Storage** tab, add **Upstash for Redis** (free plan) and connect it. That sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. `npx vercel env add GITHUB_TOKEN production` and paste the token. `SOURCE_URL` is optional and shows a source link in the footer.
4. `npx vercel --prod`

Share the production address. Preview deployments sit behind a Vercel login, so link previews don't work there.

Worth knowing before sharing it widely:

- **GitHub search** allows 30 requests a minute per token, so that is the ceiling on new results scored with merged PRs. Past it, results skip that score, say so, and are retried after 10 minutes.
- **Plan limits:** Vercel's Hobby plan is for non-commercial use and has monthly caps, and so does Upstash's free plan. If Redis stops answering, the site keeps working without its cache and rate limit.
- **LeetCode** has no official API and may block the server. Set `leetcodeEnabled: false` in `src/config.ts` to hide it and show "LeetCode support coming soon".

Changed a font or emoji in `assets/`? Run `npm run embed`. TypeScript is pinned to 5.9 because Vercel's build fails with 7.0.

## How scoring works

`src/score.ts` is pure: features in, verdict out.

| Score | Weight | From |
|---|---|---|
| Consistency | .15 | weeks with a contribution, out of the last 26 (20 is full marks) |
| Open-source impact | .25 | merged PRs in repos you don't own |
| Projects | .20 | repos over 50 KB, with a README, pushed to more than a day after creation |
| Reach | .05 | stars on your own repos |
| Competitive programming | .15 | Codeforces rating, 800 to 2000 |
| DSA | .20 | LeetCode solved, medium counts 2x and hard 4x |

Anything unavailable is left out and the remaining weights are re-normalized. It never counts as zero. Codeforces and LeetCode count only when they raise the score, so adding a handle never hurts (`CONFIG.onlyHelps`). `cooked = round((1 - readiness) * 100)`.

Roasts are rules in `src/roasts.ts`, each with a priority and a topic; the top three from different topics are shown. Every claim has to be literally true of the data.

Details that differ from a naive reading of the data:

- READMEs are found by listing the repo root, so `readme.md` and `README.rst` count. At most 45 repos are checked, likeliest first. Stars are summed over the 100 most recently pushed repos.
- Only public repos are read, even for the token's owner.

## Tune it

Every constant is in `CONFIG` in `src/config.ts`. Change it, then compare against people whose readiness you know:

```sh
npm run tune -- torvalds gaearon:tourist:lee215    # github[:codeforces[:leetcode]]
npm run tune -- --file people.txt                  # one per line
```

It prints features, sub-scores, final score and roasts. Cached results live for 24 hours; bump the `v2` prefix in `cacheKey` (`src/query.ts`) when a scoring change should apply right away.

## Privacy

The only things stored are the result itself (24 hours) and a daily count and sum of scores. Rate limiting keeps a keyed hash of the visitor's IP for one minute. Nothing records who looked up whom.

## Credits

Fonts: Anton, Inter, JetBrains Mono (SIL OFL, licenses in `assets/fonts`). Emoji on the preview image: [Twemoji](https://github.com/jdecked/twemoji), CC-BY 4.0.
