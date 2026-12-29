import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";

// The three facts of Mensen en dossiers (O.19, moved from Home): three columns with lines, as the roles of E,
// each with its source small under it. A fact about rules has a source and a date it was checked (TEKSTEN-SITE rule 7).
export interface Fact {
  title: TextKey;
  body: TextKey;
  source: TextKey;
}

const coreFacts: Fact[] = [1, 2, 3].map((n) => ({
  title: `site.core.facts.${n}.title` as TextKey,
  body: `site.core.facts.${n}.body` as TextKey,
  source: `site.core.facts.${n}.source` as TextKey,
}));

/** Three facts in columns with lines; Planning gives its own (O.20). */
export function ProblemFacts({ facts = coreFacts }: { facts?: Fact[] }) {
  const text = useText();
  return (
    <ul data-facts="" className="m-0 grid list-none border-t border-border-subtle p-0 md:grid-cols-3">
      {facts.map((fact, index) => (
        <li
          key={fact.title}
          className={cx("py-[26px]", index > 0 && "border-t border-border-subtle md:border-t-0 md:border-l md:pl-7", index < 2 && "md:pr-7")}
        >
          <b className="mb-2 block text-[19px] leading-[1.3] font-semibold text-text-primary">{text(fact.title)}</b>
          <p className="m-0 text-[15px] leading-[1.6] text-text-secondary">{text(fact.body)}</p>
          <small data-source="" className="mt-3 block text-[12px] leading-[1.5] text-text-muted">
            {text(fact.source)}
          </small>
        </li>
      ))}
    </ul>
  );
}
