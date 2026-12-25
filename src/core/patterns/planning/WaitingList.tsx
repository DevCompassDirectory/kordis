// What waits for you (COMPONENTS 4.19): only when something waits, a line per thing with its button. Nothing on
// screen when the list is empty.
import "~/core/i18n/planning";
import type { ReactNode } from "react";
import { Card } from "~/core/ui";

export interface WaitingListProps {
  title: string;
  items: Array<{ key: string; text: string; action: ReactNode }>;
}

export function WaitingList({ title, items }: WaitingListProps) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} data-waiting-list="">
      <Card>
        <h2 className="m-0 mb-3 text-[15px] leading-[22px] font-semibold text-text-primary">{title}</h2>
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
          {items.map((item) => (
            <li key={item.key} className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
              <span className="text-[14px] leading-[22px] text-text-primary">{item.text}</span>
              {item.action}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
