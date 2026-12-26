/** Joins class names and leaves out the empty ones. */
export function cx(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * The one visible focus of Kordis (KORDIS-DESIGN 3.3): 2px in --focus-ring with 2px offset,
 * only when the keyboard is used. Every primitive that can take focus uses this class.
 */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring";

/** The same ring around a wrapper, when the focus is on the native control inside it. */
export const focusWithinRing =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus-ring";
