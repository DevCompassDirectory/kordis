import { Fragment, type ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import type { FeatureAnchor } from "~/site/anchors";
import { FeaturePart } from "~/site/blocks/FeaturePart";
import { eH2, eText } from "~/site/blocks/heading";
import { AppExample } from "~/site/examples/AppExample";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { functionIcons } from "~/site/modules";
import { SetupPane } from "~/site/pages/home/panes";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";
import { BundleStack } from "./BundleStack";
import { coreProject } from "./fixtures";
import { LockedRecord } from "./LockedRecord";
import { anchorOf, chapterLeadKey, chapterTitleKey, coreChapters, partBodyKey, partTitleKey } from "./parts";
import { ChainWindow, DocumentsWindow, HireWindow, InquiryWindow, ProofWindow } from "./windows";

/** The picture of every part: an example from the app, or a window drawn after it, in the world of Festival Zuid. */
function visualOf(part: FeatureAnchor): ReactNode {
  switch (part) {
    case "passport":
      return <AppExample name="passport" title={coreProject.name} />;
    case "terms":
      return <AppExample name="terms" title={coreProject.name} />;
    case "project":
      return (
        <SiteWindow title={coreProject.name}>
          <SetupPane p={1} live={false} />
        </SiteWindow>
      );
    case "inquiry":
      return <InquiryWindow />;
    case "hire":
      return <HireWindow />;
    case "dossier":
      return <AppExample name="question" title={coreProject.name} />;
    case "outcome":
      return <AppExample name="outcomes" title={coreProject.name} />;
    case "signing":
      return <ProofWindow />;
    case "abroad":
      return <AppExample name="foreign" title={coreProject.name} />;
    case "chain":
      return <ChainWindow />;
    case "documents":
      return <DocumentsWindow />;
    case "bundle":
      return <BundleStack />;
  }
}

/**
 * The four chapters of Mensen en dossiers (O.19): a heading per chapter, its parts with text and picture
 * switching sides, and Vastgelegd is vastgelegd after tekenen. On a wide screen the contents stay beside
 * them, with the chapters as groups and the part you read lit (after Shade on Mobbin). Every part keeps its anchor.
 */
export function CoreChapters() {
  const text = useText();
  const anchors: string[] = coreChapters.flatMap((chapter) => chapter.parts.map(anchorOf));
  const current = useCurrentAnchor(anchors);
  const here = current ? anchors.indexOf(current) : -1;
  return (
    <div data-chapters="" className="mx-auto grid max-w-[1240px] gap-14 px-6 pt-[clamp(4rem,8vw,6.5rem)] pb-10 lg:grid-cols-[210px_minmax(0,1fr)]">
      <nav aria-label={text("site.core.toc")} className="sticky top-8 hidden self-start lg:block">
        <p className="mb-4 text-[13px] font-semibold text-text-primary">{text("site.core.toc")}</p>
        {coreChapters.map((chapter) => (
          <div key={chapter.key} className="mb-5">
            <p className="mb-1.5 text-[12.5px] font-semibold text-text-muted">{text(chapterTitleKey(chapter.key))}</p>
            <ol className="m-0 list-none border-l border-border-subtle p-0">
              {chapter.parts.map((part) => {
                const index = anchors.indexOf(anchorOf(part));
                const lit = index === here;
                return (
                  <li key={part}>
                    <a
                      href={`#${anchorOf(part)}`}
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
                      {text(partTitleKey(part))}
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </nav>
      <div className="min-w-0">
        {coreChapters.map((chapter, chapterIndex) => (
          <section
            key={chapter.key}
            data-chapter={chapter.key}
            aria-labelledby={`chapter-${chapter.key}`}
            className={cx(chapterIndex > 0 && "mt-[clamp(3rem,6vw,5rem)]")}
          >
            <div className="mb-8 max-w-[40rem]">
              <h2 id={`chapter-${chapter.key}`} className={eH2}>
                {text(chapterTitleKey(chapter.key))}
              </h2>
              <p className={cx(eText, "max-w-[46ch]")}>{text(chapterLeadKey(chapter.key))}</p>
            </div>
            {chapter.parts.map((part) => {
              const position = anchors.indexOf(anchorOf(part));
              return (
                <Fragment key={part}>
                  <FeaturePart
                    anchor={anchorOf(part)}
                    name={part}
                    index={position}
                    numbered={false}
                    level={3}
                    icon={functionIcons[`core.${part}`]}
                    title={text(partTitleKey(part))}
                    text={text(partBodyKey(part))}
                    visual={visualOf(part)}
                  />
                  {part === "signing" && <LockedRecord />}
                </Fragment>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
