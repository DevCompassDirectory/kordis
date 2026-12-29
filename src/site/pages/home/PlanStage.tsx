import { useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { useMediaQuery } from "~/site/motion";
import { TeamWindow } from "~/site/examples/TeamWindow";
import { SCROLL_QUERY } from "~/site/blocks/storyMotion";
import { PhoneAsk } from "./PhoneAsk";
import { useEntryShare } from "~/site/blocks/play";

/**
 * The large window under the opening (a-stage): Inplannen of Festival Zuid on a lila field, with the phone
 * of a zzp'er over it (F). While it scrolls into view the window tilts upright and the phone rises faster.
 */
export function PlanStage() {
  const text = useText();
  const moves = useMediaQuery(SCROLL_QUERY);
  const win = useRef<HTMLDivElement>(null);
  const p = useEntryShare(win, moves);
  return (
    <figure data-stage="" className="m-0 min-w-0">
      <div className="relative">
        <div className="rounded-[24px] bg-surface-tint p-[clamp(12px,3vw,36px)] ring-1 ring-inset ring-border-tint">
          <div
            ref={win}
            data-tilt={moves ? "" : undefined}
            className="origin-bottom"
            style={moves ? { transform: `perspective(1600px) rotateX(${((1 - p) * 9).toFixed(2)}deg) scale(${(0.94 + p * 0.06).toFixed(4)})` } : undefined}
          >
            <TeamWindow />
          </div>
        </div>
        <PhoneAsk lift={moves ? (1 - p) * 70 : 0} />
      </div>
      <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{text("site.home.stage.caption")}</figcaption>
    </figure>
  );
}
