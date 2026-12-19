// Limiting per sender, for the functions without a session (ARCHITECTUUR 4, migration 0005).
// Only a sha-256 print of the address is stored, never the address itself.

export type RateLimitHit = (keyHash: string, action: string, max: number, windowSeconds: number) => Promise<boolean>;

export async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The whole minutes until the window that `now` lies in ends, at least one. */
export function minutesLeft(now: Date, windowSeconds: number): number {
  const seconds = now.getTime() / 1000;
  const end = (Math.floor(seconds / windowSeconds) + 1) * windowSeconds;
  return Math.max(1, Math.ceil((end - seconds) / 60));
}

/**
 * Counts one attempt for every key. Returns the minutes to wait when one key is over its limit,
 * or null when the attempt may go on. Every key is counted, also when an earlier one is over.
 */
export async function limit(
  hit: RateLimitHit,
  keys: string[],
  action: string,
  max: number,
  windowSeconds: number,
  now: Date,
): Promise<number | null> {
  let over = false;
  for (const key of keys) {
    const allowed = await hit(await sha256(key), action, max, windowSeconds);
    if (!allowed) over = true;
  }
  return over ? minutesLeft(now, windowSeconds) : null;
}
