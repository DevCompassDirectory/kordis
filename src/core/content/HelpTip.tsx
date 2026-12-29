import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { InfoTip, useInModal } from "~/core/ui";
import { type HelpArticle, helpPath } from "./helpIndex";

export interface HelpTipProps {
  /** The explanation in the tip. */
  text: ReactNode;
  /** The article in Help that tells more. Not in the register: no link (DESIGN 4.16). */
  article?: HelpArticle;
  /** In a form with changes: open Help in a new tab, as in a Modal. */
  newTab?: boolean;
  label?: string;
}

/**
 * The ? with an explanation and Meer in Help (OMBOUWPLAN Deel A). A module puts this in the tip of a Card, a
 * Field or a Modal; core/ui itself knows no routes. The link opens in the same tab, and in a new one inside a
 * Modal or a form with changes, so nobody loses what he typed.
 */
export function HelpTip({ text, article, newTab = false, label }: HelpTipProps) {
  const t = useText();
  const inModal = useInModal();
  const path = article ? helpPath(article) : null;
  const blank = newTab || inModal;
  const more = path ? (
    <a
      href={path}
      data-help-more=""
      className="underline-offset-2 hover:underline"
      {...(blank ? { target: "_blank", rel: "noopener" } : {})}
    >
      {t("common.help.more")} ›
    </a>
  ) : undefined;
  return <InfoTip text={text} more={more} label={label} />;
}
