// The open places of a project that has no inquiry yet (J16): per day, to choose and ask for. Until the view Vragen comes
// (O.49b); once an inquiry was sent the page shows Lopend.
import "~/core/i18n/ask";
import { useState } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Checkbox, cx, focusRing } from "~/core/ui";
import type { Place } from "~/modules/asks";

export interface AskPlacesCardProps {
  /** The open places, in the order of the shifts. */
  places: Place[];
  canEdit: boolean;
  /** Opens the asking. Left out when he may not ask. */
  onAsk?: (places: Place[]) => void;
}

export function AskPlacesCard({ places, canEdit, onAsk }: AskPlacesCardProps) {
  const text = useText();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // A day folds open and shut (3.138). Null: as it starts, open with up to five days, else shut.
  const [openDays, setOpenDays] = useState<Set<string> | null>(null);
  const days = [...new Set(places.map((p) => p.day))];
  const chosenPlaces = places.filter((p) => selected.has(p.key));
  const toggle = (keys: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const k of keys) {
        if (on) next.add(k);
        else next.delete(k);
      }
      return next;
    });
  return (
    <Card
      title={text("ask.places.title")}
      as="h2"
      region
      flush
      footer={
        places.length > 0 && canEdit ? (
          <>
            {selected.size > 0 && (
              <span className="flex items-center gap-2">
                <span data-ask-chosen={chosenPlaces.length} className="text-[13px] leading-5 font-medium">
                  {text("ask.places.chosen", { count: chosenPlaces.length })}
                </span>
                <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                  {text("ask.places.clear")}
                </Button>
              </span>
            )}
            {onAsk && (
              <span className="ml-auto">
                <Button size="sm" variant="primary" disabled={chosenPlaces.length === 0} onClick={() => onAsk(chosenPlaces)}>
                  {text("ask.places.ask")}
                </Button>
              </span>
            )}
          </>
        ) : undefined
      }
    >
      {places.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">{text("ask.places.none")}</p>
      ) : (
        <div className="flex flex-col">
          {canEdit && (
            <div data-ask-all="" className="flex min-h-11 items-center border-b border-border-subtle py-2 pr-4 pl-11">
              <Checkbox
                name="ask-all"
                checked={places.every((p) => selected.has(p.key))}
                onChange={(on) =>
                  toggle(
                    places.map((p) => p.key),
                    on,
                  )
                }
              >
                <span className="font-medium">{text("ask.places.all")}</span>
              </Checkbox>
            </div>
          )}
          {days.map((day) => {
            const ofDay = places.filter((p) => p.day === day);
            const all = ofDay.every((p) => selected.has(p.key));
            const isOpen = openDays ? openDays.has(day) : days.length <= 5;
            const flip = () => {
              const next = new Set(openDays ?? (days.length <= 5 ? days : []));
              if (next.has(day)) next.delete(day);
              else next.add(day);
              setOpenDays(next);
            };
            return (
              <section key={day} data-ask-day={day} data-open={isOpen ? "" : undefined} className="border-b border-border-subtle last:border-b-0">
                <div className="flex min-h-11 items-center gap-2 bg-surface-sunken/60 px-4 py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={formatDay(day)}
                    onClick={flip}
                    className={cx("-ml-1 grid size-6 flex-none place-items-center rounded-sm text-text-muted hover:text-text-primary", focusRing)}
                  >
                    <svg aria-hidden="true" viewBox="0 0 12 12" className={cx("size-3 transition-transform duration-[120ms] ease-out", isOpen && "rotate-90")}>
                      <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                  {canEdit ? (
                    <Checkbox
                      name={`ask-day-${day}`}
                      checked={all}
                      onChange={(on) =>
                        toggle(
                          ofDay.map((p) => p.key),
                          on,
                        )
                      }
                    >
                      <span className="font-semibold">{formatDay(day)}</span>
                    </Checkbox>
                  ) : (
                    <span className="text-[14px] leading-5 font-semibold">{formatDay(day)}</span>
                  )}
                  {!isOpen && (
                    <span className="ml-auto text-[13px] leading-5 whitespace-nowrap text-text-secondary tabular-nums">
                      {text("ask.places.dayCount", { count: ofDay.length, open: ofDay.reduce((n, p) => n + p.open, 0) })}
                    </span>
                  )}
                </div>
                {isOpen && (
                  <ul className="m-0 list-none p-0">
                    {ofDay.map((p) => {
                      const chosen = selected.has(p.key);
                      const label = (
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-medium">{p.roleName}</span>
                          <span className="text-text-secondary">{p.shiftLabel}</span>
                        </span>
                      );
                      return (
                        <li
                          key={p.key}
                          data-ask-place={p.key}
                          data-chosen={chosen ? "" : undefined}
                          className={cx(
                            "flex min-h-12 items-center justify-between gap-3 border-t border-border-subtle px-4 py-2 pl-[68px] max-sm:flex-col max-sm:items-start max-sm:gap-1 max-sm:pl-4",
                            chosen && "bg-interactive-subtle",
                          )}
                        >
                          {canEdit ? (
                            <Checkbox name={`ask-${p.key}`} checked={chosen} onChange={(on) => toggle([p.key], on)}>
                              {label}
                            </Checkbox>
                          ) : (
                            <span className="text-[14px] leading-[22px]">{label}</span>
                          )}
                          <span className="flex shrink-0 items-center gap-3 max-sm:pl-8">
                            <span className="text-[13px] leading-5 font-semibold whitespace-nowrap text-interactive tabular-nums">
                              {text("ask.places.open", { count: p.open })}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </Card>
  );
}
