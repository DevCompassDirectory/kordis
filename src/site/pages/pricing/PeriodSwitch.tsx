import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

export type Period = "month" | "year";

/**
 * Per maand or per jaar, above the cards (ARCHITECTUUR 3.22), as the switch c-switch of E: two halves of the
 * same width in a sunken frame, 44 high, the chosen one white with a line. Per jaar carries how much less a
 * year costs. Both halves keep their width, so choosing never moves anything.
 */
export function PeriodSwitch({ period, onChange, percent }: { period: Period; onChange: (period: Period) => void; percent: string }) {
  const text = useText();
  const option = (value: Period, label: string, discount?: string) => (
    <button
      type="button"
      aria-pressed={period === value}
      onClick={() => onChange(value)}
      className={cx(
        "flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[9px] border-0 px-5 text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-200",
        period === value
          ? "bg-surface text-text-primary shadow-[0_1px_3px_rgba(23,21,43,0.1),0_0_0_1px_var(--color-border-subtle)]"
          : "bg-transparent text-text-secondary hover:text-text-primary",
        focusRing,
      )}
    >
      {label}
      {discount && (
        <span data-discount="" className="text-[13px] font-semibold text-interactive tabular-nums">
          {discount}
        </span>
      )}
    </button>
  );
  return (
    <div
      role="group"
      aria-label={text("site.pricing.period.label")}
      data-period={period}
      className="inline-grid w-full grid-cols-2 rounded-[12px] bg-surface-sunken p-1 ring-1 ring-border-subtle ring-inset sm:w-auto"
    >
      {option("month", text("site.pricing.period.month"))}
      {option("year", text("site.pricing.period.year"), text("site.pricing.period.discount", { percent }))}
    </div>
  );
}
