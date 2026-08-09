import type { AssistantUsageMetric, CacheUsageTotals } from "./types.js";

/**
 * Prompt-cache TTL: idle gaps longer than this are worth mentioning as the
 * likely cause of a miss. Anthropic's default cache TTL is 5 minutes.
 */
export const CACHE_TTL_MS = 5 * 60 * 1000;

/** True when the gap to the previous turn exceeds the cache TTL. */
export function isIdleExpired(idleMs: number | undefined): boolean {
  return idleMs !== undefined && idleMs > CACHE_TTL_MS;
}

/**
 * Canonical cache-hit % formula.
 *
 * Denominator = full prompt size sent on the turn.
 * Anthropic-style: input excludes newly-cached tokens, which arrive in
 * cacheWrite — so both must be included.
 * OpenAI-style: cacheWrite is 0, so this is backwards-compatible.
 */
export function computeCacheHitPercent(input: number, cacheRead: number, cacheWrite: number): number {
  const denominator = input + cacheRead + cacheWrite;
  if (denominator <= 0) return 0;
  return (cacheRead / denominator) * 100;
}

export function emptyTotals(): CacheUsageTotals {
  return {
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    totalTokens: 0,
    assistantMessages: 0,
  };
}

export function addToTotals(totals: CacheUsageTotals, message: AssistantUsageMetric): void {
  totals.input += message.input;
  totals.output += message.output;
  totals.cacheRead += message.cacheRead;
  totals.cacheWrite += message.cacheWrite;
  totals.totalTokens += message.totalTokens;
  totals.assistantMessages += 1;
}
