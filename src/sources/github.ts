import { request } from "../http.js";
import type { ApiEnv, GithubData, RawRepo } from "../types.js";

export class UserNotFound extends Error {}
export class GithubUnavailable extends Error {}

const PROFILE = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    avatarUrl(size: 240)
    createdAt
    followers { totalCount }
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

const REPOS = `query ($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
      nodes { name stargazerCount diskUsage pushedAt createdAt primaryLanguage { name } }
    }
    forks: repositories(ownerAffiliations: OWNER, isFork: true, privacy: PUBLIC) { totalCount }
  }
}`;

const README_BATCH = 15;
const README_MAX = 45;

interface GqlResponse<T> {
  data?: T | null;
  errors?: { type?: string; message: string }[];
}

async function graphql<T>(env: ApiEnv, query: string, variables: Record<string, string>): Promise<T> {
  let body: GqlResponse<T>;
  try {
    const res = await request(`${base(env)}/graphql`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    body = (await res.json()) as GqlResponse<T>;
  } catch (e) {
    throw new GithubUnavailable(`GitHub GraphQL: ${e instanceof Error ? e.message : e}`);
  }
  if (body.errors?.some((e) => e.type === "NOT_FOUND")) throw new UserNotFound();
  if (body.errors?.length || !body.data) {
    throw new GithubUnavailable(`GitHub GraphQL: ${body.errors?.[0]?.message ?? "empty response"}`);
  }
  return body.data;
}

const base = (env: ApiEnv) => env.GITHUB_API || "https://api.github.com";

interface ProfileData {
  user: {
    login: string;
    avatarUrl: string;
    createdAt: string;
    followers: { totalCount: number };
    contributionsCollection: {
      contributionCalendar: {
        weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
      };
    };
  };
}

interface ReposData {
  user: {
    repositories: {
      totalCount: number;
      nodes: {
        name: string;
        stargazerCount: number;
        diskUsage: number | null;
        pushedAt: string | null;
        createdAt: string;
        primaryLanguage: { name: string } | null;
      }[];
    };
    forks: { totalCount: number };
  };
}

export async function fetchGithub(
  env: ApiEnv,
  login: string,
  isCandidate: (r: RawRepo) => boolean,
  now = new Date(),
): Promise<GithubData> {
  const from = new Date(now.getTime() - 26 * 7 * 86_400_000);
  const [profile, repoData, mergedExternalPRs] = await Promise.all([
    graphql<ProfileData>(env, PROFILE, { login, from: from.toISOString(), to: now.toISOString() }),
    graphql<ReposData>(env, REPOS, { login }),
    fetchMergedPRs(env, login),
  ]);

  const { user } = profile;
  const repos: RawRepo[] = repoData.user.repositories.nodes.map((r) => ({
    name: r.name,
    stars: r.stargazerCount,
    diskUsage: r.diskUsage ?? 0,
    pushedAt: r.pushedAt,
    createdAt: r.createdAt,
    language: r.primaryLanguage?.name ?? null,
    hasReadme: null,
  }));
  const readmesOk = await checkReadmes(env, user.login, repos, isCandidate);

  return {
    login: user.login,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    days: user.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
    ),
    repos,
    originalRepos: repoData.user.repositories.totalCount,
    forks: repoData.user.forks.totalCount,
    readmesOk,
    mergedExternalPRs,
  };
}

async function checkReadmes(
  env: ApiEnv,
  owner: string,
  repos: RawRepo[],
  isCandidate: (r: RawRepo) => boolean,
): Promise<boolean> {
  const ordered = [...repos.filter(isCandidate), ...repos.filter((r) => !isCandidate(r))].slice(0, README_MAX);
  const batches: RawRepo[][] = [];
  for (let i = 0; i < ordered.length; i += README_BATCH) batches.push(ordered.slice(i, i + README_BATCH));

  const outcomes = await Promise.all(
    batches.map(async (batch) => {
      const fields = batch.map(
        (r, i) =>
          `r${i}: repository(owner: $owner, name: ${JSON.stringify(r.name)}) { object(expression: "HEAD:") { ... on Tree { entries { name } } } }`,
      );
      try {
        const data = await graphql<Record<string, { object: { entries?: { name: string }[] } | null } | null>>(
          env,
          `query ($owner: String!) { ${fields.join(" ")} }`,
          { owner },
        );
        batch.forEach((r, i) => {
          r.hasReadme = data[`r${i}`]?.object?.entries?.some((e) => /^readme(\.|$)/i.test(e.name)) ?? false;
        });
        return true;
      } catch {
        return false;
      }
    }),
  );
  return outcomes.every(Boolean);
}

async function fetchMergedPRs(env: ApiEnv, login: string): Promise<number | null> {
  const q = encodeURIComponent(`is:pr is:merged author:${login} -user:${login}`);
  try {
    const res = await request(`${base(env)}/search/issues?q=${q}&per_page=1`, {
      headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { total_count?: unknown };
    return typeof body.total_count === "number" ? body.total_count : null;
  } catch {
    return null;
  }
}
