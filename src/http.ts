export const USER_AGENT = "how-cooked/1.0";
export const TIMEOUT_MS = 5000;

export function request(url: string, init: RequestInit & { headers?: Record<string, string> } = {}, timeoutMs = TIMEOUT_MS) {
  return fetch(url, {
    ...init,
    headers: { "User-Agent": USER_AGENT, ...init.headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
}
