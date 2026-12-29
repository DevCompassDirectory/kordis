import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import type { ESlot } from "./fixtures";

/** The pattern of an open place: thin stripes, the same on the board (a-slots .open). */
export const openStripes =
  "bg-[repeating-linear-gradient(135deg,var(--surface-sunken)_0_6px,var(--surface)_6px_12px)]";

/** A place on a shift (a-slots): Vast, Voorlopig, or an open place to drag someone to. `note` replaces the small line. */
export function MiniSlot({ slot, note }: { slot: ESlot; note?: string }) {
  const text = useText();
  return (
    <span
      data-slot={slot.state}
      className={cx(
        "flex min-w-0 flex-col gap-px overflow-hidden rounded-[9px] px-2.5 py-2 text-[13px] font-semibold",
        slot.state === "fixed" &&
          "border border-interactive bg-interactive-subtle",
        slot.state === "provisional" &&
          "border border-dashed border-border-tint bg-surface-tint",
        slot.state === "open" &&
          cx("border border-border-subtle text-text-muted", openStripes),
      )}
    >
      <span className="truncate">
        {slot.name ?? text("site.example.state.open")}
      </span>
      <i
        className={cx(
          "text-[11.5px] font-medium not-italic",
          slot.state === "open" ? "text-text-muted" : "text-interactive",
        )}
      >
        {note ??
          text(
            slot.state === "fixed"
              ? "site.example.state.fixed"
              : slot.state === "provisional"
                ? "site.example.state.provisional"
                : "site.example.slot.drop",
          )}
      </i>
    </span>
  );
}
