import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { cx } from "~/core/ui";

// Three facts next to each other on the dark band, each with its source small under it (A01 3.2).
// A fact about rules has a source and a date it was checked (TEKSTEN-SITE rule 7).
const facts: Array<{ title: TextKey; body: TextKey; source: TextKey }> = [
  { title: "site.home.problem.1.title", body: "site.home.problem.1.body", source: "site.home.problem.1.source" },
  { title: "site.home.problem.2.title", body: "site.home.problem.2.body", source: "site.home.problem.2.source" },
  { title: "site.home.problem.3.title", body: "site.home.problem.3.body", source: "site.home.problem.3.source" },
];

export function ProblemFacts() {
  const text = useText();
  return (
    <ul className="m-0 mt-11 grid list-none border-t border-ink-border p-0 md:grid-cols-3">
      {facts.map((fact, index) => (
        <li key={fact.title} className={cx("pt-[26px]", index > 0 ? "md:border-l md:border-ink-border md:pl-7" : "md:pr-7", index === 1 && "md:pr-7")}>
          <b className="mb-2 block text-[19px] leading-[1.3] font-semibold text-ink-text">{text(fact.title)}</b>
          <p className="m-0 text-[15px] leading-[1.6] text-ink-muted">{text(fact.body)}</p>
          <small data-source="" className="mt-3 block text-[12px] leading-[1.5] text-ink-faint">
            {text(fact.source)}
          </small>
        </li>
      ))}
    </ul>
  );
}
