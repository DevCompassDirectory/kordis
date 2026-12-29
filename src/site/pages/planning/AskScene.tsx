import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eText } from "~/site/blocks/heading";
import { ScrollStory } from "~/site/blocks/ScrollStory";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { eProject } from "~/site/examples/fixtures";
import { AskPane } from "~/site/pages/home/panes";

/**
 * Een vraag, en de antwoorden per shift (O.20), the scene of Planning in the place of Een keer bijhouden on
 * Mensen en dossiers: while you scroll, the answers of the network come in per shift. Standing still (a phone,
 * less motion, or too low a screen) it shows the end.
 */
export function AskScene() {
  const text = useText();
  return (
    <ScrollStory id="een-vraag" labelledBy="ask-title" run="300vh" line>
      {({ live, p }) => (
        <div className="grid items-center gap-[clamp(2rem,6vw,6rem)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <h2 id="ask-title" className={cx(eH2, "max-w-[22ch] text-balance")}>
              {text("site.planning.ask.title")}
            </h2>
            <p className={cx(eText, "max-w-[46ch]")}>{text("site.planning.ask.body")}</p>
          </div>
          <SiteWindow title={eProject.name} label={text("site.planning.ask.label")} side="projects">
            <AskPane p={live ? p : 1} live={live} />
          </SiteWindow>
        </div>
      )}
    </ScrollStory>
  );
}
