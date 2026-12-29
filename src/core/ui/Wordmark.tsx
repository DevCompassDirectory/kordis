import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

export interface WordmarkProps {
  /** Where the word leads: Home on the site and on the pages for logging in. */
  to: string;
}

/**
 * The word Kordis, weight 700, after the sign of homepage E (DESIGN-SITE 3, O.5): a square in plain purple
 * with rounded corners and a K in lines. The K has the colour of text on purple, so it reads in light and dark.
 */
export function Wordmark({ to }: WordmarkProps) {
  const text = useText();
  return (
    <Link
      to={to}
      aria-label={text("site.brand.home")}
      className={cx(
        "flex items-center gap-[9px] text-[20px] font-bold tracking-[-0.015em] text-text-primary no-underline hover:text-text-primary",
        focusRing,
      )}
    >
      <svg aria-hidden="true" data-sign="" viewBox="0 0 24 24" className="size-[26px] flex-none">
        <rect x="3" y="3" width="18" height="18" rx="5" className="fill-interactive" />
        <path
          d="M9 7v10M9 12l6-5M10.5 11l4.5 6"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-on-interactive"
        />
      </svg>
      {text("site.brand")}
    </Link>
  );
}
