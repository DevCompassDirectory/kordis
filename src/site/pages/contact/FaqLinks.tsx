import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { faqItemId } from "~/site/blocks/FaqList";
import { eText } from "~/site/blocks/heading";
import { siteMode } from "~/site/config";
import { faqQuestions } from "~/site/faq";

/** Questions from Veelgestelde vragen as links to the question itself, which opens there (ARCHITECTUUR 3.157). */
export function FaqLinks({ picks, all, name }: { picks: Array<{ group: string; n: number }>; all: string; name: string }) {
  const text = useText();
  const groups = faqQuestions(siteMode === "pilot");
  const items = picks.flatMap(({ group, n }) => {
    const question = groups.find((g) => g.key === group)?.questions.find((q) => q.n === n);
    return question ? [{ key: `${group}.${n}`, questionKey: question.questionKey as TextKey }] : [];
  });
  return (
    <div data-faq-links={name}>
      <ul className="m-0 list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              to={`${href("faq")}#${faqItemId(item.key)}`}
              className={cx(
                "group flex items-center gap-4 py-4 text-[16.5px] leading-6 font-medium text-text-primary no-underline hover:text-interactive",
                focusRing,
              )}
            >
              <span className="flex-1">{text(item.questionKey)}</span>
              <ArrowRight
                aria-hidden="true"
                size={17}
                strokeWidth={2}
                className="flex-none text-text-muted transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
      <p className={cx(eText, "mt-5 text-[15px]")}>
        <Link to={href("faq")}>{all}</Link>
      </p>
    </div>
  );
}
