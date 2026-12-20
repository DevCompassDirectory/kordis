import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

export interface WordmarkProps {
  /** Where the word leads: Home on the site and on the pages for logging in. */
  to: string;
}

/** The word Kordis, weight 700, with a square sign in the brand colour with a corner in it (DESIGN-SITE 3). */
export function Wordmark({ to }: WordmarkProps) {
  const text = useText();
  return (
    <Link
      to={to}
      aria-label={text("site.brand.home")}
      className={cx(
        "flex items-center gap-2 text-[20px] font-bold tracking-[-0.03em] text-text-primary no-underline hover:text-text-primary",
        focusRing,
      )}
    >
      <span aria-hidden="true" className="relative block size-[22px] rounded-sm bg-interactive">
        <span className="absolute inset-[6px_6px_6px_9px] rounded-bl-[3px] border-b-[3px] border-l-[3px] border-on-interactive" />
      </span>
      {text("site.brand")}
    </Link>
  );
}
