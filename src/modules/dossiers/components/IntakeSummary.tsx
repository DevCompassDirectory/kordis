import { useText } from "~/core/i18n/useText";
import { formatDay } from "~/core/i18n/format";
import { cx } from "~/core/ui";
import type { IntakeSummary as Summary } from "~/modules/dossiers/completion";
import { wholeDates } from "~/core/i18n/wholeDates";

/**
 * The four lines of the intake at question 12 and 13 (DOSSIER 5). His own answers, never an answer here.
 * Bare in a card that already has a frame, such as the facts of the dossier; else a quiet box beside a question.
 */
export function IntakeSummary({
  name,
  intake,
  bare = false,
}: {
  name: string;
  intake: Summary;
  bare?: boolean;
}) {
  const text = useText();
  return (
    <div
      data-intake-summary=""
      className={cx(
        "flex flex-col gap-1",
        bare
          ? "text-[14px] leading-[22px]"
          : "rounded-md border border-border-subtle bg-surface-sunken p-3 text-[13px] leading-5",
      )}
    >
      {/* In a card the part has its own label above it, so the title is a plain line, not a second heading. */}
      <p className={cx("m-0", !bare && "font-medium")}>
        {wholeDates(
          text("intake.summary.title", {
            name,
            date: formatDay(intake.filledOn),
          }),
        )}
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-text-secondary">
        {intake.clients.length > 0 && (
          <li>
            {text("intake.summary.clients", {
              value: intake.clients.join(", "),
            })}
          </li>
        )}
        {intake.share.length > 0 && (
          <li>
            {text("intake.summary.share", { value: intake.share.join(", ") })}
          </li>
        )}
        {intake.acquisition.length > 0 && (
          <li>
            {text("intake.summary.acquisition", {
              value: intake.acquisition.join(", "),
            })}
          </li>
        )}
        {intake.declines.length > 0 && (
          <li>
            {text("intake.summary.declines", {
              value: intake.declines.join(", "),
            })}
          </li>
        )}
      </ul>
      <p
        className={cx(
          "m-0 text-text-muted",
          bare && "text-[12px] leading-[18px]",
        )}
      >
        {text("intake.summary.own", { name })}
      </p>
    </div>
  );
}
