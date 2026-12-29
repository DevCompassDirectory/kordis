import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "~/core/ui";
import { body } from "./heading";
import { Reveal } from "./Reveal";

export interface FeaturePartProps {
  /** The anchor of the part. Never changes once it is on the site. */
  anchor: string;
  /** What the tests and the build read it by. */
  name: string;
  /** Its place on the page, from 0: the number shown, and which side the picture is on. */
  index: number;
  icon?: LucideIcon;
  title: string;
  text: string;
  /** An example from the app or a sketch. */
  visual: ReactNode;
  /** The number before the heading. Off on a page of E, which has no 01 and 02 (O.19). */
  numbered?: boolean;
  /** h3 when the parts stand under the heading of a chapter. */
  level?: 2 | 3;
}

/**
 * One part of a feature page (A03 3, A04 3): its anchor, a heading with its icon and number, the
 * explanation, and an example or a sketch. Text and picture switch sides from part to part; on a
 * phone the text comes first. The anchor leaves room for the header of the site.
 */
export function FeaturePart({ anchor, name, index, icon: Icon, title, text, visual, numbered = true, level = 2 }: FeaturePartProps) {
  const flip = index % 2 === 1;
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <article id={anchor} data-part={name} className="scroll-mt-24 border-t border-border-subtle py-14 first:border-t-0 first:pt-0 md:py-16">
      <Reveal>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className={cx("min-w-0", flip && "md:order-2")}>
            <div className="mb-4 flex items-center gap-3">
              {Icon && (
                <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-[10px] bg-interactive-subtle text-interactive">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
              )}
              {numbered && (
                <span aria-hidden="true" className="text-[13px] font-semibold text-text-muted tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
            </div>
            <Heading className="m-0 text-[clamp(24px,2.6vw,30px)] leading-[1.18] font-[650] tracking-[-0.02em] text-balance">{title}</Heading>
            <p className={cx(body, "mt-4 text-[16px]")}>{text}</p>
          </div>
          <div className="min-w-0">{visual}</div>
        </div>
      </Reveal>
    </article>
  );
}
