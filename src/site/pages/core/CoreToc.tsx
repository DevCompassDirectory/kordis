import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";
import { coreParts, partTitleKey } from "./parts";

const anchors = coreParts.map((part) => part.anchor);

/**
 * The table of contents beside the parts on a wide screen (A03 8): it stays in view and marks the
 * part you are reading. A line along the side fills up to it. Hidden on a smaller screen.
 */
export function CoreToc() {
  const text = useText();
  const current = useCurrentAnchor(anchors);
  const index = current ? anchors.indexOf(current) : -1;
  return (
    <nav aria-label={text("site.core.toc")} className="sticky top-[96px] hidden self-start lg:block">
      <p className="mb-3 text-[13px] font-semibold text-text-primary">{text("site.core.toc")}</p>
      <ol className="relative m-0 list-none border-l border-border-subtle p-0">
        {coreParts.map((part, position) => {
          const here = position === index;
          return (
            <li key={part.key}>
              <a
                href={`#${part.anchor}`}
                aria-current={here ? "location" : undefined}
                className={cx(
                  "-ml-px block border-l-2 py-1.5 pl-3.5 text-[14px] leading-5 no-underline transition-colors duration-200",
                  here
                    ? "border-interactive font-medium text-text-primary"
                    : position < index
                      ? "border-interactive/40 text-text-secondary hover:text-text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary",
                  focusRing,
                )}
              >
                {text(partTitleKey(part.key))}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
