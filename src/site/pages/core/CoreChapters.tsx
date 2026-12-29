import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import type { FeatureAnchor } from "~/site/anchors";
import { Chapters } from "~/site/blocks/Chapters";
import { AppExample } from "~/site/examples/AppExample";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { functionIcons } from "~/site/modules";
import { SetupPane } from "~/site/pages/home/panes";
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
 * The four chapters of Mensen en dossiers (O.19), on the shared Chapters block, with Vastgelegd is
 * vastgelegd after tekenen. Every part keeps its anchor.
 */
export function CoreChapters() {
  const text = useText();
  return (
    <Chapters
      tocLabel={text("site.core.toc")}
      chapters={coreChapters.map((chapter) => ({
        key: chapter.key,
        title: text(chapterTitleKey(chapter.key)),
        lead: text(chapterLeadKey(chapter.key)),
        parts: chapter.parts.map((part) => ({
          anchor: anchorOf(part),
          name: part,
          icon: functionIcons[`core.${part}`],
          title: text(partTitleKey(part)),
          text: text(partBodyKey(part)),
          visual: visualOf(part),
          after: part === "signing" ? <LockedRecord /> : undefined,
        })),
      }))}
    />
  );
}
