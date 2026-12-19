import { focusRing } from "./focus";

/** The shared look of a text field (KORDIS-DESIGN 4.5). */
export const inputClass = [
  "w-full rounded-md border border-border-default bg-surface text-[15px] text-text-primary",
  "transition-colors duration-[120ms] ease-out hover:border-border-strong",
  "aria-invalid:border-alert-br",
  "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted",
  "read-only:bg-surface-sunken read-only:text-text-muted",
  focusRing,
].join(" ");
