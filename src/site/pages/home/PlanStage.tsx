import { useText } from "~/core/i18n/useText";
import { TeamWindow } from "~/site/examples/TeamWindow";

/** The large window under the opening (a-stage): Inplannen of Festival Zuid on a lila field of radius 24. */
export function PlanStage() {
  const text = useText();
  return (
    <figure data-stage="" className="m-0 min-w-0">
      <div className="rounded-[24px] bg-surface-tint p-[clamp(12px,3vw,36px)] ring-1 ring-inset ring-border-tint">
        <TeamWindow />
      </div>
      <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{text("site.home.stage.caption")}</figcaption>
    </figure>
  );
}
