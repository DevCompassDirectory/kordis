import { useEffect, useId, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { type AppExampleName, AppExample } from "~/site/examples/AppExample";
import { useInView, useMediaQuery, useReducedMotion } from "~/site/motion";
import {
  type ModuleKey,
  functionBodyKey,
  functionIcons,
  functionTitleKey,
} from "~/site/modules";

export interface ExampleTab {
  /** The example from the app that is shown. */
  name: AppExampleName;
  /** The function it belongs to: its icon, name and sentence make the tab. */
  fn: string;
}

const TAB_MS = 6000;
const WIDE = "(min-width: 820px)";

/**
 * A showcase of a module: on the left the functions as a list of tabs, each with its icon, name and
 * sentence; on the right the example from the app of the chosen one. Once in view it moves on by
 * itself every few seconds, with a bar along the chosen tab that fills, until the visitor picks one.
 * With less motion it never moves on by itself. On a phone the list comes first, the example under it.
 */
export function ExampleTabs({
  module,
  tabs,
}: {
  module: ModuleKey;
  tabs: ExampleTab[];
}) {
  const text = useText();
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.4);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  // On a phone the example opens under the chosen function, so moving on by itself would push the
  // page around: there it only changes when the visitor picks one.
  const wide = useMediaQuery(WIDE);
  const running = !reduced && inView && !picked && wide;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setActive((value) => (value + 1) % tabs.length),
      TAB_MS,
    );
    return () => window.clearInterval(timer);
  }, [running, tabs.length]);

  return (
    <div
      ref={ref}
      data-example-tabs=""
      className="mt-8 grid items-center gap-8 md:grid-cols-[1fr_1.15fr] md:gap-14"
    >
      <div
        role="tablist"
        aria-orientation="vertical"
        className="flex min-w-0 flex-col gap-2"
      >
        {tabs.map((tab, index) => {
          const Icon = functionIcons[`${module}.${tab.fn}`];
          const selected = index === active;
          return (
            <div key={tab.name} className="contents">
              <button
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-controls={`${id}-panel`}
                aria-selected={selected}
                onClick={() => {
                  setActive(index);
                  setPicked(true);
                }}
                className={cx(
                  "relative flex gap-4 overflow-hidden rounded-[14px] border p-4 text-left transition-colors duration-200",
                  selected
                    ? "border-border-default bg-surface-raised"
                    : "border-transparent hover:bg-surface-raised",
                  focusRing,
                )}
              >
                {/* A bar along the side fills while this tab is shown, so the visitor sees it will move on. */}
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute inset-y-3 left-0 w-0.5 rounded-full",
                    selected ? "bg-border-default" : "bg-transparent",
                  )}
                >
                  {selected && (
                    <span
                      key={`${active}-${running}`}
                      className={cx(
                        "absolute inset-0 origin-top rounded-full bg-interactive",
                        running && "animate-[tab-progress-y_6s_linear]",
                      )}
                    />
                  )}
                </span>
                {Icon && (
                  <span
                    aria-hidden="true"
                    className={cx(
                      "grid size-10 flex-none place-items-center rounded-[10px] transition-colors duration-200",
                      selected
                        ? "bg-interactive text-on-interactive"
                        : "bg-interactive-subtle text-interactive",
                    )}
                  >
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                )}
                <span className="min-w-0">
                  <span
                    data-tab-name=""
                    className={cx(
                      "block text-[16px] leading-[1.3] font-[650]",
                      selected ? "text-text-primary" : "text-text-secondary",
                    )}
                  >
                    {text(functionTitleKey(module, tab.fn))}
                  </span>
                  <span className="mt-1 block text-[14px] leading-[1.55] text-text-secondary">
                    {text(functionBodyKey(module, tab.fn))}
                  </span>
                </span>
              </button>
              {selected && (
                <div className="md:hidden" data-example-inline="">
                  <AppExample name={tab.name} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* All examples lie on top of each other in one cell, the hidden ones invisible. The cell is as
          high as the highest at every width, so nothing jumps; the chosen one stands in its middle. */}
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="hidden min-w-0 md:grid"
      >
        {tabs.map((tab, index) => (
          <div
            key={tab.name}
            aria-hidden={index !== active || undefined}
            inert={index !== active || undefined}
            className={cx(
              "self-center [grid-area:1/1]",
              index === active
                ? reduced
                  ? ""
                  : "animate-[example-in_400ms_ease-out]"
                : "invisible",
            )}
          >
            <AppExample name={tab.name} />
          </div>
        ))}
      </div>
    </div>
  );
}
