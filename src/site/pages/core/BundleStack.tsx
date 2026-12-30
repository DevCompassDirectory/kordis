import { FileText } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useSeq } from "~/site/blocks/play";
import { bundleParts, proof } from "./fixtures";

// Each sheet lies a little crooked on the one before, as paper does.
const tilt = [-1.2, 0.8, -0.5, 1, -0.7];

/**
 * De bundel (O.19): the five parts of a dossier fall onto each other one by one when they come into view, and
 * lie as one pdf. The outcome sheet carries the outcome, the only colour of an outcome in this picture.
 */
export function BundleStack() {
  const text = useText();
  const ref = useRef<HTMLDivElement>(null);
  const seq = useSeq(ref);
  return (
    <figure
      data-bundle=""
      role="img"
      aria-label={text("site.core.bundle.label")}
      className="m-0 grid place-items-center rounded-[18px] bg-surface-tint px-6 py-10"
    >
      <div ref={ref} data-seq={seq} className="relative grid h-[350px] w-full max-w-[300px]">
        {bundleParts.map((part, index) => (
          <div
            key={part}
            data-sheet={part}
            className="absolute inset-x-0 rounded-[10px] bg-surface px-4 pt-3 pb-4 shadow-window"
            style={{ top: `${index * 46}px`, "--i": index, "--r": `${tilt[index]}deg`, zIndex: index } as CSSProperties}
          >
            <div className="flex items-center justify-between gap-2">
              <b className="text-[13.5px] font-semibold">{text(`site.core.bundle.part.${part}` as TextKey)}</b>
              {part === "outcome" && (
                <span
                  data-outcome="independent"
                  className="rounded-full border border-outcome-independent-br bg-outcome-independent-bg px-2 py-0.5 text-[11.5px] font-semibold text-outcome-independent-fg"
                >
                  {text("site.home.dossier.outcome.independent")}
                </span>
              )}
            </div>
            <i aria-hidden="true" className="mt-3 block h-1.5 w-4/5 rounded-full bg-surface-sunken" />
            <i aria-hidden="true" className="mt-2 block h-1.5 w-3/5 rounded-full bg-surface-sunken" />
          </div>
        ))}
        <div
          data-sheet="file"
          className={cx("absolute inset-x-6 bottom-0 flex items-center gap-2.5 rounded-[10px] bg-interactive px-3.5 py-3 text-on-interactive shadow-window")}
          style={{ "--i": bundleParts.length, zIndex: 10 } as CSSProperties}
        >
          <FileText size={18} strokeWidth={1.8} aria-hidden="true" />
          <b className="min-w-0 truncate text-[13.5px] font-semibold">{text("site.core.bundle.pdf", { name: proof.who })}</b>
        </div>
      </div>
    </figure>
  );
}
