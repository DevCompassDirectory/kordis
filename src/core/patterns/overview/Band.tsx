import type { ReactNode } from "react";

export interface BandProps {
  title: string;
  /** The title of the page on a dossier and a job; h2 elsewhere. */
  as?: "h1" | "h2";
  /** A small line above the title: the company and the project. */
  from?: string;
  /** One line under the title. */
  body?: string;
  /** Short words in white pills: the stand, the days, the place. */
  facts?: string[];
  /** One primary button at the right, under the text on a phone. */
  action?: ReactNode;
}

/** The soft purple band of an overview or a detail page (KORDIS-DESIGN 2.6, O.41). At most one per screen. */
export function Band({ title, as: Heading = "h2", from, body, facts = [], action }: BandProps) {
  return (
    <div
      data-band=""
      className="flex min-w-0 flex-wrap items-center gap-x-[18px] gap-y-3 rounded-2xl border border-border-tint bg-surface-tint px-[18px] py-4 text-text-primary sm:flex-nowrap sm:px-6 sm:py-5"
    >
      <div className="min-w-0 flex-[1_1_100%] sm:flex-1">
        {from && <p className="m-0 mb-1 text-[13px] leading-[18px] text-text-secondary">{from}</p>}
        <Heading
          className={
            Heading === "h1"
              ? "m-0 text-[24px] leading-8 font-[620] tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[28px] sm:leading-9"
              : "m-0 text-[17px] leading-6 font-[620] tracking-[-0.01em] [overflow-wrap:anywhere]"
          }
        >
          {title}
        </Heading>
        {body && <p className="m-0 mt-1 text-[14px] leading-5 text-text-secondary">{body}</p>}
        {facts.length > 0 && (
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
            {facts.map((fact) => (
              <li
                key={fact}
                className="max-w-full rounded-[11px] border border-border-tint bg-surface-raised px-2.5 py-[3px] text-[12px] leading-4 [overflow-wrap:anywhere]"
              >
                {fact}
              </li>
            ))}
          </ul>
        )}
      </div>
      {action && <div className="flex-none">{action}</div>}
    </div>
  );
}
