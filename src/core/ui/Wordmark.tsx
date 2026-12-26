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
      <span
        aria-hidden="true"
        className="grid size-[22px] place-items-center rounded-[7px] bg-[image:var(--gradient-brand)] text-[12px] leading-none font-bold text-on-gradient"
      >
        {text("site.brand").charAt(0)}
      </span>
      {text("site.brand")}
    </Link>
  );
}
