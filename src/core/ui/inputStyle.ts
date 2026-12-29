/**
 * The shared look of a text field and a select (KORDIS-DESIGN 4.5). The read-only look is only for an input
 * and a textarea: a select always matches :read-only in CSS, so with a bare read-only: every Select looked
 * locked. A locked Select is disabled through its Field and gets the disabled look.
 */
// In the style of E (O.7): as high and as round as a button, 36 and 9. Focus is the ring of 2 with 1 space.
export const inputClass = [
  "w-full rounded-md border border-border-default bg-surface text-[14px] text-text-primary",
  "transition-[color,border-color] duration-[120ms] ease-out hover:border-border-strong",
  "aria-invalid:border-danger-fg",
  "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted",
  "[&:is(input,textarea):read-only]:bg-surface-sunken [&:is(input,textarea):read-only]:text-text-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus-ring",
].join(" ");
