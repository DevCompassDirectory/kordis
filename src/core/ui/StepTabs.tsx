// The three steps of a project as large tiles (COMPONENTS 5.2, E4 3, ARCHITECTUUR 3.101): a number, a name, a
// question, the state in words and, when something waits on you, a count. Each tile is a link; the chosen one
// carries aria-current. Every word comes from the page. No green or orange: those are for a dossier outcome. A
// step is never locked. On a telephone the tiles shrink to one row: the number, the name and the count.
import { Link } from "react-router";
import { cx, focusRing } from "./focus";

export interface StepTabsProps {
  label: string;
  steps: Array<{
    key: string;
    number: number;
    label: string;
    question: string;
    state: string;
    /** What waits on the reader; nothing shows when it is absent. */
    waiting?: { count: number; label: string };
    href: string;
  }>;
  current: string | null;
}

export function StepTabs({ label, steps, current }: StepTabsProps) {
  return (
    <nav aria-label={label} data-step-tabs="">
      <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        {steps.map((step) => {
          const active = current === step.key;
          return (
            <li key={step.key} className="min-w-0">
              <Link
                to={step.href}
                aria-current={active ? "step" : undefined}
                data-step={step.key}
                className={cx(
                  "flex h-full flex-col gap-1 rounded-lg border px-2.5 py-2.5 text-text-primary no-underline sm:px-4 sm:py-3",
                  active
                    ? "border-interactive bg-interactive-subtle"
                    : "border-border-subtle bg-surface hover:border-border-default",
                  focusRing,
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cx(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-[13px] max-[420px]:hidden leading-none font-medium tabular-nums",
                      active
                        ? "bg-interactive text-on-interactive"
                        : "bg-surface-sunken text-text-secondary",
                    )}
                  >
                    {step.number}
                  </span>
                  <span className="truncate text-[14px] leading-5 font-semibold">
                    {step.label}
                  </span>
                  {step.waiting && step.waiting.count > 0 && (
                    <span className="ml-auto shrink-0 rounded-full border border-border-default bg-surface px-2 py-0.5 text-[12px] leading-4 font-medium tabular-nums">
                      <span className="sm:hidden">{step.waiting.count}</span>
                      <span className="hidden sm:inline">
                        {step.waiting.label}
                      </span>
                    </span>
                  )}
                </span>
                <span className="hidden text-[13px] leading-5 text-text-secondary sm:block">
                  {step.question}
                </span>
                <span className="hidden text-[13px] leading-5 sm:block">
                  {step.state}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
