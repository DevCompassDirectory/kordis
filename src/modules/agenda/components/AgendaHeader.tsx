// The head of the agenda (G1 3.1): the month or the week, Vorige and Volgende, Vandaag, and the choice
// between month, week and list. A sole trader who hires also chooses his jobs, his projects or both (G1 5).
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

/** A row of buttons of which one is on, like a switch with more than two places. */
function ToggleGroup<K extends string>({ label, options, value, onChange }: ToggleGroupProps<K>) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md border border-border-default bg-surface p-0.5">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.key === value}
          onClick={() => onChange(option.key)}
          className={cx(
            focusRing,
            "rounded-[5px] px-3 py-1.5 text-[13px] leading-4 font-medium",
            option.key === value ? "bg-interactive text-on-interactive" : "text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const stepButton = cx(
  focusRing,
  "flex h-9 w-9 items-center justify-center rounded-md border border-border-default bg-surface hover:bg-surface-sunken",
);

export interface AgendaHeaderProps {
  title: string;
  /** The days, under the title of a week or the list. */
  period?: string;
  view: View;
  onView: (view: View) => void;
  onStep: (step: -1 | 1) => void;
  onToday: () => void;
  /** Only for a sole trader who hires. */
  show?: Show;
  onShow?: (show: Show) => void;
}

export function AgendaHeader({ title, period, view, onView, onStep, onToday, show, onShow }: AgendaHeaderProps) {
  const text = useText();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={stepButton} onClick={() => onStep(-1)} aria-label={text("agenda.previous")}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <button type="button" className={stepButton} onClick={() => onStep(1)} aria-label={text("agenda.next")}>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
        <Button variant="secondary" size="sm" onClick={onToday}>
          {text("agenda.today")}
        </Button>
        <div className="ml-1 flex min-w-0 flex-col" aria-live="polite">
          <h2 data-agenda-title="" className="m-0 text-[16px] leading-6 font-semibold first-letter:uppercase">
            {title}
          </h2>
          {period && <p className="m-0 text-[12px] leading-4 text-text-muted">{period}</p>}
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
