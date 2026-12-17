import { request } from "../http.js";
import type { ApiEnv, CodeforcesData, Optional } from "../types.js";

interface CfResponse<T> {
  status: "OK" | "FAILED";
  comment?: string;
  result?: T;
}

export async function fetchCodeforces(
  env: ApiEnv,
  handle: string,
  peakDropWorthYear: number,
): Promise<Optional<CodeforcesData>> {
  if (!handle) return { status: "skipped" };
  const api = env.CODEFORCES_API || "https://codeforces.com/api";
  const h = encodeURIComponent(handle);
  try {
    const res = await request(`${api}/user.info?handles=${h}`);
    const body = (await res.json()) as CfResponse<{ rating?: number; maxRating?: number; rank?: string }[]>;
    if (body.status === "FAILED" && /not found/i.test(body.comment ?? "")) return { status: "not_found" };
    const user = body.status === "OK" ? body.result?.[0] : undefined;
    if (!user) return { status: "unavailable" };

    const rating = user.rating ?? null;
    const maxRating = user.maxRating ?? null;
    let peakYear: number | null = null;
    if (rating != null && maxRating != null && maxRating - rating >= peakDropWorthYear) {
      peakYear = await fetchPeakYear(`${api}/user.rating?handle=${h}`);
    }
    return { status: "ok", data: { rating, maxRating, rank: user.rank ?? null, peakYear } };
  } catch {
    return { status: "unavailable" };
  }
}

async function fetchPeakYear(url: string): Promise<number | null> {
  try {
    const body = (await (await request(url)).json()) as CfResponse<
      { newRating: number; ratingUpdateTimeSeconds: number }[]
    >;
    if (body.status !== "OK" || !body.result?.length) return null;
    const peak = body.result.reduce((a, b) => (b.newRating > a.newRating ? b : a));
    return new Date(peak.ratingUpdateTimeSeconds * 1000).getUTCFullYear();
  } catch {
    return null;
  }
}
