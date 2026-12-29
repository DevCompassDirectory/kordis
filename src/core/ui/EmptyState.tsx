import { Check } from "lucide-react";
import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  /** What a module that is switched off does, as a short list (KORDIS-DESIGN 11.8). */
  points?: string[];
  /** A sketch of what is coming. With it, the text stands left and the sketch right; on a phone under each other. */
  sketch?: ReactNode;
  /** line: a calm sentence inside a card, such as Hier wacht nu niets (O.9). page (the default): the large empty state. */
  variant?: "page" | "line";
}

/** Empty is a state, not an accident: it says what comes and how to start (KORDIS-DESIGN 4.8, 11.8, rule 7). */
export function EmptyState({
  icon,
  title,
  body,
  action,
  points,
  sketch,
  variant = "page",
}: EmptyStateProps) {
  if (variant === "line") {
    return (
      <div
        data-state="empty"
        data-variant="line"
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5 sm:py-[18px]"
      >
        <div className="min-w-0 flex-[1_1_16rem]">
          <p className="m-0 text-[13.5px] leading-5 text-text-secondary">
            {title}
          </p>
          {body && (
            <p className="m-0 mt-0.5 text-[13px] leading-5 text-text-muted">
              {body}
            </p>
          )}
        </div>
        {action}
      </div>
    );
  }
  const list = points && points.length > 0 && (
    <ul className="m-0 mb-4 flex list-none flex-col gap-1.5 p-0 text-left text-[13px] leading-5 text-text-secondary">
      {points.map((point) => (
        <li key={point} className="flex gap-2">
          <Check
            aria-hidden="true"
            className="mt-0.5 size-3.5 flex-none text-interactive"
          />
          <span className="min-w-0">{point}</span>
        </li>
      ))}
    </ul>
  );

  if (sketch) {
    return (
      <div
        data-state="empty"
        className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 px-6 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="min-w-0">
          {icon && (
            <div
              aria-hidden="true"
              className="mb-3.5 grid size-11 place-items-center rounded-xl bg-interactive-subtle text-interactive"
            >
              {icon}
            </div>
          )}
          <p className="m-0 mb-1 text-[15px] leading-6 font-semibold">
            {title}
          </p>
          {body && (
            <p className="m-0 mb-4 max-w-[46ch] text-[14px] leading-[22px] text-text-secondary">
              {body}
            </p>
          )}
          {list}
          {action && <div className="flex">{action}</div>}
        </div>
        <div aria-hidden="true" className="min-w-0">
          {sketch}
        </div>
      </div>
    );
  }

  return (
    <div data-state="empty" className="px-6 py-10 text-center">
      {icon && (
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 grid size-11 place-items-center rounded-xl bg-interactive-subtle text-interactive"
        >
          {icon}
        </div>
      )}
      <p className="m-0 mb-1 text-[15px] leading-6 font-semibold">{title}</p>
      {body && (
        <p className="m-0 mx-auto mb-4 max-w-[40ch] text-[14px] leading-[22px] text-text-secondary">
          {body}
        </p>
      )}
      {list && <div className="mx-auto w-fit max-w-full">{list}</div>}
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
}
