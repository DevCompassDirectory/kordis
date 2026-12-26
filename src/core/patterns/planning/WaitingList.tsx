// What waits for you (COMPONENTS 4.19): only when something waits, a line per thing with its button. Nothing on
// screen when the list is empty.
import "~/core/i18n/planning";
import type { ReactNode } from "react";
import { Card } from "~/core/ui";

export interface WaitingListProps {
  title: string;
  items: Array<{ key: string; text: string; action: ReactNode }>;
}

/**
 * A card of the Startpunt: the title in the header band, named by it, and the lines from edge to edge, each with
 * its button on the right. On a phone the button goes under the text when there is no room beside it.
 */
export function WaitingList({ title, items }: WaitingListProps) {
  if (items.length === 0) return null;
  return (
    <Card title={title} as="h2" region flush>
      <ul
        data-waiting-list=""
        className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0"
      >
        {items.map((item) => (
          <li
            key={item.key}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
          >
            <span className="min-w-0 text-[14px] leading-[22px] text-text-primary">
              {item.text}
            </span>
            {item.action}
          </li>
        ))}
      </ul>
    </Card>
  );
}
