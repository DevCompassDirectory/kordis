// Zei ook ja (J2 3, U.7): who else said yes on this shift and role, in the order the answers came in. Kordis proposes
// nobody; Deze kiezen puts him voorlopig on the place on this screen only, until Akkoord. A project lead sees the names
// without the button.
import "~/core/i18n/ask";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import type { Provisional } from "~/modules/asks/approve";

export interface OthersYesProps {
  others: Provisional[];
  manager: boolean;
  /** There is an open place to put him on: only then Deze kiezen. */
  canPick: boolean;
  onPick: (answer: Provisional) => void;
}

export function OthersYes({ others, manager, canPick, onPick }: OthersYesProps) {
  const text = useText();
  if (others.length === 0) return null;
  return (
    <div data-others-yes="" className="flex flex-col gap-1 pl-10">
      <h5 className="m-0 flex flex-wrap items-baseline gap-x-2 text-[13px] leading-5 font-semibold">
        {text("ask.approve.others.title")}
        <span className="text-[12px] font-normal text-text-muted">
          {text("ask.approve.others", { count: others.length })}
        </span>
      </h5>
      <p className="m-0 text-[12px] leading-4 text-text-secondary">
        {text("ask.approve.order")}
      </p>
      <ul className="m-0 flex list-none flex-col p-0">
        {others.map((a) => (
          <li
            key={a.responseId}
            data-other={a.responseId}
            className="flex items-center justify-between gap-3 border-b border-border-subtle py-2 last:border-b-0"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[14px] leading-5 font-medium">
                {a.name}
              </span>
              <span className="text-[12px] leading-4 text-text-secondary tabular-nums">
                {formatMomentDate(a.answeredAt)}
              </span>
            </span>
            {manager && canPick && (
              <Button size="sm" variant="secondary" onClick={() => onPick(a)}>
                {text("ask.approve.pick")}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
