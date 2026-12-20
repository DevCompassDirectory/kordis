// Cleaning a report of an error (ARCHITECTUUR 3.37), without zod, so the browser can use it without
// making every page of the site heavier. clientError.ts adds the schema for the function.

export const referencePattern = /^[A-Z0-9]{8}$/;

/** Text without what could point to a person or open something: addresses, numbers, tokens, queries. */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/(https?:\/\/[^\s?#)]*)[?#][^\s)]*/g, "$1")
    .replace(/\b[A-Za-z0-9_-]{24,}\b/g, "[token]")
    .replace(/\d{6,}/g, "[number]");
}

/** The lines of a stack that say where in the code, each without host or query, and at most 2000 characters. */
export function cleanStack(stack: string | null): string | null {
  if (!stack) return null;
  const lines = stack
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("at ") || line.includes("@"))
    .map((line) => scrub(line.replace(/https?:\/\/[^/\s]+/g, "").replace(/[?#][^:\s)]*(?=:\d)/g, "")))
    .slice(0, 20);
  const joined = lines.join("\n").slice(0, 2_000);
  return joined || null;
}
