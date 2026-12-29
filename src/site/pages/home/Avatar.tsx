import { cx } from "~/core/ui";
import { type Tone, initials } from "./fixtures";

const tones: Record<Tone, string> = {
  brand: "bg-interactive-subtle text-interactive",
  blue: "bg-accent-sky-bg text-accent-sky-fg",
  grey: "bg-surface-sunken text-text-secondary",
};

/** The letters of a name in a circle, as in the windows of the app (a-av). */
export function Avatar({ name, tone = "brand" }: { name: string; tone?: Tone }) {
  return (
    <span aria-hidden="true" className={cx("grid size-[30px] flex-none place-items-center rounded-full text-[11px] font-bold", tones[tone])}>
      {initials(name)}
    </span>
  );
}
