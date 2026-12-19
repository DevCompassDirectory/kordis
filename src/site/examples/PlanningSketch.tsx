import { useText } from "~/core/i18n/useText";

// A sketch of the planning board: a week, a few people, shifts as bars, one gap and one clash.
// Shapes only, no words: the one text is the label that it is a sketch.
// Nothing in it is a real screen, so it says so (DESIGN-SITE 6, A01 3).
const days = [0, 1, 2, 3, 4];
const rows: Array<Array<"shift" | "gap" | "clash" | null>> = [
  ["shift", "shift", "shift", null, null],
  [null, "shift", "shift", "shift", "shift"],
  ["shift", "clash", null, "shift", null],
  [null, null, "gap", "gap", "shift"],
];
const cell = {
  shift: "bg-interactive-subtle border border-interactive/40",
  gap: "border border-dashed border-border-strong",
  clash: "bg-interactive-subtle border-2 border-interactive",
};

export function PlanningSketch() {
  const text = useText();
  return (
    <figure data-sketch="" className="m-0 min-w-0 rounded-xl border border-dashed border-border-default bg-surface-raised p-[18px]">
      <div aria-hidden="true" className="grid grid-cols-[48px_repeat(5,1fr)] gap-1.5">
        <span />
        {days.map((day) => (
          <span key={day} className="mx-auto h-1.5 w-6 rounded-full bg-border-default" />
        ))}
        {rows.map((row, index) => (
          <div key={index} className="contents">
            <span className="h-[22px] self-center rounded-full bg-border-subtle" />
            {row.map((kind, day) => (
              <span key={day} className={kind ? `h-[22px] rounded-[5px] ${cell[kind]}` : "h-[22px]"} />
            ))}
          </div>
        ))}
      </div>
      <figcaption className="mt-3.5 text-[12px] text-text-muted">{text("site.example.sketch")}</figcaption>
    </figure>
  );
}
