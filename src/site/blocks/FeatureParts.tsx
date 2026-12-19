import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { cx, focusRing } from "~/core/ui";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";
import { FeaturePart, type FeaturePartProps } from "./FeaturePart";

export type FeaturePartItem = Omit<FeaturePartProps, "index">;

/**
 * The parts of a feature page with a table of contents beside them (A03 8), the same on Mensen en
 * dossiers and on Planning. On a wide screen the contents stay in view and mark the part you read;
 * a line along the side fills up to it. Smaller than 980 pixels there are no contents.
 */
export function FeatureParts({
  parts,
  tocLabel = "site.core.toc",
  toc = true,
}: {
  parts: FeaturePartItem[];
  tocLabel?: TextKey;
  /** Without contents for a short page, as the pages per audience (A11 to A13). */
  toc?: boolean;
}) {
  const text = useText();
  const anchors = parts.map((part) => part.anchor);
  const current = useCurrentAnchor(anchors);
  const index = current ? anchors.indexOf(current) : -1;
  if (!toc) {
    return (
      <div data-parts="" className="mx-auto max-w-[1120px] px-6 pt-6 pb-10">
        {parts.map((part, position) => (
          <FeaturePart key={part.anchor} {...part} index={position} />
        ))}
      </div>
    );
  }
  return (
    <div className="mx-auto grid max-w-[1240px] gap-14 px-6 pt-6 pb-10 lg:grid-cols-[200px_1fr]">
      <nav
        aria-label={text(tocLabel)}
        className="sticky top-[96px] hidden self-start lg:block"
      >
        <p className="mb-3 text-[13px] font-semibold text-text-primary">
          {text(tocLabel)}
        </p>
        <ol className="relative m-0 list-none border-l border-border-subtle p-0">
          {parts.map((part, position) => {
            const here = position === index;
            return (
              <li key={part.anchor}>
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
                  {part.title}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="min-w-0">
        {parts.map((part, position) => (
          <FeaturePart key={part.anchor} {...part} index={position} />
        ))}
      </div>
    </div>
  );
}
