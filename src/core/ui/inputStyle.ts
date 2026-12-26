import { focusRing } from "./focus";

/**
 * The shared look of a text field and a select (KORDIS-DESIGN 4.5). The read-only look is only for an input
 * and a textarea: a select always matches :read-only in CSS, so with a bare read-only: every Select looked
 * locked. A locked Select is disabled through its Field and gets the disabled look.
 */
export const inputClass = [
  "w-full rounded-md border border-border-default bg-surface text-[14px] text-text-primary",
  "transition-[color,border-color,box-shadow] duration-[120ms] ease-out hover:border-border-strong",
  "focus-visible:border-interactive focus-visible:shadow-[0_0_0_3px_var(--interactive-subtle)]",
  "aria-invalid:border-alert-br",
  "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted",
  "[&:is(input,textarea):read-only]:bg-surface-sunken [&:is(input,textarea):read-only]:text-text-muted",
  focusRing,
].join(" ");
