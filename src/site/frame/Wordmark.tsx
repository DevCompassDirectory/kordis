import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";

/** The word Kordis, weight 700, with a square sign in the brand colour with a corner in it (DESIGN-SITE 3). */
export function Wordmark() {
  const text = useText();
  return (
    <Link
      to={href("home")}
      aria-label={text("site.brand.home")}
      className={cx(
        "flex items-center gap-2 text-[20px] font-bold tracking-[-0.03em] text-text-primary no-underline hover:text-text-primary",
        focusRing,
      )}
    >
      <span
        aria-hidden="true"
        className="relative block size-[22px] rounded-sm bg-interactive"
      >
        <span className="absolute inset-[6px_6px_6px_9px] rounded-bl-[3px] border-b-[3px] border-l-[3px] border-on-interactive" />
      </span>
      {text("site.brand")}
    </Link>
  );
}
