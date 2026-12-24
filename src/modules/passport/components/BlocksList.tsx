// His blocks that are not over (F5 3.4): the days, the hours and his own note. Verwijderen works at once,
// without a question: it is quickly put back (F5 4).
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";
import type { Block } from "~/modules/passport/availability";

export function BlocksList({ blocks, onRemove }: { blocks: Block[]; onRemove: (block: Block) => void }) {
  const text = useText();
  return (
    <Card title={text("availability.blocks.title")}>
      <ul className="m-0 flex list-none flex-col gap-3 p-0" data-block="blocks">
        {blocks.length === 0 && <li className="text-[15px] text-text-secondary">{text("availability.blocks.empty")}</li>}
        {blocks.map((block) => (
          <li key={block.id} data-availability-block={block.id} className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[14px] font-medium tabular-nums">
                {block.startsOn === block.endsOn
                  ? text("availability.blocks.row.day", { date: formatDay(block.startsOn) })
                  : text("availability.rules.row.period", { from: formatDay(block.startsOn), to: formatDay(block.endsOn) })}
              </span>
              {(block.hours !== null || block.note) && (
                <span className="text-[13px] text-text-secondary">
                  {[block.hours !== null ? text("availability.blocks.row.hours", { hours: String(block.hours).replace(".", ",") }) : null, block.note]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
            </div>
            <Button size="sm" variant="ghost" onClick={() => onRemove(block)}>
              {text("availability.remove")}
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
