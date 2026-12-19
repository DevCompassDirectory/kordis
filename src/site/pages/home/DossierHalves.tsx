import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { OutcomePill } from "~/core/patterns";
import type { DossierOutcome } from "~/core/status/enums";
import { AppExample } from "~/site/examples/AppExample";

// Left a question as the planner sees it, right the three outcomes with what each one says (A01 3.4).
// These are outcomes of a dossier, the one place where green and orange belong.
const outcomes: Array<{ outcome: DossierOutcome; body: TextKey }> = [
  { outcome: "independent", body: "site.home.dossier.independent" },
  { outcome: "attention", body: "site.home.dossier.attention" },
  { outcome: "doubt", body: "site.home.dossier.doubt" },
];

export function DossierHalves() {
  const text = useText();
  return (
    <>
      <AppExample name="question" caption={text("site.home.dossier.left")} fill />
      <figure className="m-0 flex h-full min-w-0 flex-col">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface-raised shadow-md">
          {/* The three outcomes share the height, so the card is as tall as the question next to it. */}
          <ul className="m-0 grid flex-1 list-none auto-rows-fr p-0">
            {outcomes.map((item) => (
              <li key={item.outcome} className="flex flex-col items-start justify-center border-b border-border-subtle px-[22px] py-5 last:border-b-0">
                <OutcomePill outcome={item.outcome} />
                <p className="m-0 mt-2.5 text-[15px] leading-[1.6] text-text-secondary">{text(item.body)}</p>
              </li>
            ))}
          </ul>
        </div>
        <figcaption className="mt-2.5 text-[13px] leading-5 text-text-muted">{text("site.home.dossier.right")}</figcaption>
      </figure>
    </>
  );
}
