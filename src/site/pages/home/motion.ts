// The two moving parts of Home (O.17): when they move, and a fixed row of chance numbers.

/** The tour follows the scroll on a large screen with motion. The same query as the variant tour: in index.css. */
export const TOUR_QUERY = "(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";
/** The board in depth follows the scroll from 620 high. The same query as the variant depth: in index.css. */
export const DEPTH_QUERY = "(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** A fixed row of chance numbers from a seed (mulberry32, as in home-E.js), so every visit looks the same. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
