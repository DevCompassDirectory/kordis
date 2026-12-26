// What the planner chose (J2 4): how many places, Keuze wissen, and Iemand inplannen, which opens Wie.
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";

export function SelectionBar({
  count,
  onClear,
  onPlan,
}: {
  count: number;
  onClear: () => void;
  onPlan: () => void;
}) {
  const text = useText();
  if (count === 0)
    return (
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
        {text("team.select.hint")}
      </p>
    );
  return (
    <div
      data-selection={count}
      className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-default bg-surface px-4 py-3 shadow-sm"
    >
      <span className="text-[14px] leading-5 font-medium">
        {text("team.select.count", { count })}
      </span>
      <span className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={onClear}>
          {text("team.select.clear")}
        </Button>
        <Button size="sm" variant="primary" onClick={onPlan}>
          {text("team.plan")}
        </Button>
      </span>
    </div>
  );
}
