import { Fragment, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cx, focusRing } from "~/core/ui";
import { FeaturePart } from "~/site/blocks/FeaturePart";
import { eH2, eText } from "~/site/blocks/heading";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";

export interface ChapterPart {
  /** The anchor on the page. Never changes once it is on the site. */
  anchor: string;
  /** What the tests read it by. */
  name: string;
  icon?: LucideIcon;
  title: string;
  text: string;
  visual: ReactNode;
  /** A block right after the part, such as Vastgelegd is vastgelegd after tekenen. */
  after?: ReactNode;
}

export interface Chapter {
  key: string;
  title: string;
  lead: string;
  parts: ChapterPart[];
}

/**
 * The parts of a module page in chapters (O.19, used by Mensen en dossiers and Planning): a heading per
 * chapter, its parts with text and picture switching sides. On a wide screen the contents stay beside them,
 * with the chapters as groups and the part you read lit (after Shade on Mobbin).
 */
export function Chapters({ tocLabel, chapters }: { tocLabel: string; chapters: Chapter[] }) {
  const anchors: string[] = chapters.flatMap((chapter) => chapter.parts.map((part) => part.anchor));
  const current = useCurrentAnchor(anchors);
  const here = current ? anchors.indexOf(current) : -1;
  return (
    <div data-chapters="" className="mx-auto grid max-w-[1240px] gap-14 px-6 pt-[clamp(4rem,8vw,6.5rem)] pb-10 lg:grid-cols-[210px_minmax(0,1fr)]">
      <nav aria-label={tocLabel} className="sticky top-8 hidden self-start lg:block">
        <p className="mb-4 text-[13px] font-semibold text-text-primary">{tocLabel}</p>
        {chapters.map((chapter) => (
          <div key={chapter.key} className="mb-5">
            <p className="mb-1.5 text-[12.5px] font-semibold text-text-muted">{chapter.title}</p>
            <ol className="m-0 list-none border-l border-border-subtle p-0">
              {chapter.parts.map((part) => {
                const index = anchors.indexOf(part.anchor);
                const lit = index === here;
                return (
                  <li key={part.anchor}>
                    <a
                      href={`#${part.anchor}`}
                      aria-current={lit ? "location" : undefined}
                      className={cx(
                        "-ml-px block border-l-2 py-1 pl-3.5 text-[14px] leading-5 no-underline transition-colors duration-200",
                        lit
                          ? "border-interactive font-medium text-text-primary"
                          : index < here
                            ? "border-interactive/40 text-text-secondary hover:text-text-primary"
                            : "border-transparent text-text-secondary hover:text-text-primary",
                        focusRing,
                      )}
                    >
                      {part.title}
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </nav>
      <div className="min-w-0">
        {chapters.map((chapter, chapterIndex) => (
          <section
            key={chapter.key}
            data-chapter={chapter.key}
            aria-labelledby={`chapter-${chapter.key}`}
            className={cx(chapterIndex > 0 && "mt-[clamp(3rem,6vw,5rem)]")}
          >
            <div className="mb-8 max-w-[40rem]">
              <h2 id={`chapter-${chapter.key}`} className={eH2}>
                {chapter.title}
              </h2>
              <p className={cx(eText, "max-w-[46ch]")}>{chapter.lead}</p>
            </div>
            {chapter.parts.map((part) => (
              <Fragment key={part.anchor}>
                <FeaturePart
                  anchor={part.anchor}
                  name={part.name}
                  index={anchors.indexOf(part.anchor)}
                  numbered={false}
                  level={3}
                  icon={part.icon}
                  title={part.title}
                  text={part.text}
                  visual={part.visual}
                />
                {part.after}
              </Fragment>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
