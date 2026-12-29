import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

export type Period = "month" | "year";

/**
 * Per maand or per jaar, above the cards (ARCHITECTUUR 3.22). Two buttons in a group: the chosen one
 * is pressed. Per jaar carries a badge with how much less a year costs.
 */
export function PeriodSwitch({
  period,
  onChange,
  percent,
}: {
  period: Period;
  onChange: (period: Period) => void;
  percent: string;
}) {
  const text = useText();
  const option = (value: Period, label: string, badge?: string) => (
    <button
      type="button"
      aria-pressed={period === value}
      onClick={() => onChange(value)}
      className={cx(
        "flex h-10 cursor-pointer items-center gap-2 rounded-full border-0 px-4 text-[14px] font-medium transition-colors duration-150",
        period === value
          ? "bg-surface-raised text-text-primary shadow-pick"
          : "bg-transparent text-text-secondary hover:text-text-primary",
        focusRing,
      )}
    >
      {label}
      {badge && (
        <span
          data-discount=""
          className="rounded-full bg-interactive px-2 py-0.5 text-[12px] leading-4 font-semibold text-on-interactive"
        >
          {badge}
        </span>
      )}
    </button>
  );
  return (
    <div
      role="group"
      aria-label={text("site.pricing.period.label")}
      data-period={period}
      className="inline-flex gap-1 rounded-full border border-border-subtle bg-surface-sunken p-1"
    >
      {option("month", text("site.pricing.period.month"))}
      {option(
        "year",
        text("site.pricing.period.year"),
        text("site.pricing.period.discount", { percent }),
      )}
    </div>
  );
}
