// The head of the agenda (G1 3.1): the month or the week, Vorige and Volgende, Vandaag, and the choice
// between month, week and list. A sole trader who hires also chooses his jobs, his projects or both (G1 5).
// One row: stepping and the period on the left, the choices on the right. On a phone it is three lines in
// every view (stepping, the period, the choices), each from the left edge of the page.
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing } from "~/core/ui";
import type { Show, View } from "~/modules/agenda/agenda";

interface ToggleGroupProps<K extends string> {
  label: string;
  options: Array<{ key: K; label: string }>;
  value: K;
  onChange: (key: K) => void;
}

/**
 * A row of buttons of which one is on, like a switch with more than two places. It looks like the
 * segmented Tabs of Inhuur (Per dag, Per persoon), so a choice of view looks the same everywhere.
 */
function ToggleGroup<K extends string>({
  label,
  options,
  value,
  onChange,
}: ToggleGroupProps<K>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-none gap-0.5 rounded-md border border-border-subtle bg-surface-sunken p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.key === value}
          onClick={() => onChange(option.key)}
          className={cx(
            focusRing,
            "inline-flex h-7 items-center rounded-sm px-3 text-[13px] font-medium whitespace-nowrap",
            option.key === value
              ? "bg-surface-raised text-interactive-hover shadow-sm"
              : "text-text-secondary hover:text-text-primary",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** As high as Vandaag and the choice of view (34 pixels), so the row has one height. */
const stepButton = cx(
  focusRing,
  "flex size-[34px] flex-none items-center justify-center rounded-md border border-border-default bg-surface text-text-primary hover:border-border-strong hover:bg-surface-sunken",
);

export interface AgendaHeaderProps {
  title: string;
  /** The days of a week, on the line of its title. */
  period?: string;
  view: View;
  onView: (view: View) => void;
  onStep: (step: -1 | 1) => void;
  onToday: () => void;
  /** Only for a sole trader who hires. */
  show?: Show;
  onShow?: (show: Show) => void;
}

export function AgendaHeader({
  title,
  period,
  view,
  onView,
  onStep,
  onToday,
  show,
  onShow,
}: AgendaHeaderProps) {
  const text = useText();
  return (
    <div
      data-agenda-header=""
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex flex-none items-center gap-1.5">
          <button
            type="button"
            className={stepButton}
            onClick={() => onStep(-1)}
            aria-label={text("agenda.previous")}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            className={stepButton}
            onClick={() => onStep(1)}
            aria-label={text("agenda.next")}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
          <Button variant="secondary" onClick={onToday}>
            {text("agenda.today")}
          </Button>
        </div>
        {/* The period stands on the line of the title, so switching between the views moves nothing. On a
            phone the title has a line of its own in every view: the month fits next to Vandaag, a week does
            not, and the grid would move down when you switch. */}
        <div
          className="flex min-w-0 flex-wrap items-baseline gap-x-2 max-sm:basis-full"
          aria-live="polite"
        >
          <h2
            data-agenda-title=""
            className="m-0 text-[15px] leading-6 font-semibold first-letter:uppercase"
          >
            {title}
          </h2>
          {period && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {period}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          label={text("agenda.view.label")}
          value={view}
          onChange={onView}
          options={[
            { key: "month", label: text("agenda.view.month") },
            { key: "week", label: text("agenda.view.week") },
            { key: "list", label: text("agenda.view.list") },
          ]}
        />
        {show && onShow && (
          <ToggleGroup
            label={text("agenda.show.label")}
            value={show}
            onChange={onShow}
            options={[
              { key: "jobs", label: text("agenda.show.jobs") },
              { key: "projects", label: text("agenda.show.projects") },
              { key: "both", label: text("agenda.show.both") },
            ]}
          />
        )}
      </div>
    </div>
  );
}
