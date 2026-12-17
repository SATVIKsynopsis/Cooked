import { request } from "../http.js";
import type { ApiEnv, LeetcodeData, Optional } from "../types.js";

const QUERY = `query ($username: String!) {
  matchedUser(username: $username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
}`;

export async function fetchLeetcode(env: ApiEnv, username: string): Promise<Optional<LeetcodeData>> {
  if (!username) return { status: "skipped" };
  try {
    const res = await request(env.LEETCODE_API || "https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com/" },
      body: JSON.stringify({ query: QUERY, variables: { username } }),
    });
    if (!res.ok) return { status: "unavailable" };
    const body = (await res.json()) as {
      data?: {
        matchedUser?: { submitStatsGlobal?: { acSubmissionNum?: { difficulty: string; count: number }[] } } | null;
      };
    };
    if (body.data?.matchedUser === null) return { status: "not_found" };
    const rows = body.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
    const count = (d: string) => rows?.find((r) => r.difficulty === d)?.count;
    const easy = count("Easy");
    const medium = count("Medium");
    const hard = count("Hard");
    if (![easy, medium, hard].every((n) => typeof n === "number")) return { status: "unavailable" };
    return { status: "ok", data: { easy: easy!, medium: medium!, hard: hard! } };
  } catch {
    return { status: "unavailable" };
  }
}
