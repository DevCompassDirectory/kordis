import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Wordmark } from "~/core/ui";
import { siteWrap } from "~/site/blocks/Section";
import { footerNavigation } from "./navigation";

/**
 * The footer of E (B.5, a-foot): four columns on the sunken paper, with a line above. The wordmark with what
 * Kordis is, then Kordis, Voor wie and Juridisch with all five legal pages, and who is behind it at the bottom.
 */
export function SiteFooter() {
  const text = useText();
  const columns = footerNavigation();
  return (
    <footer className="border-t border-border-subtle bg-surface-sunken text-[15px] print:hidden">
      <div className={cx(siteWrap, "grid gap-8 pt-[52px] pb-9 min-[561px]:grid-cols-2 min-[861px]:grid-cols-[1.6fr_repeat(3,1fr)]")}>
        <div className="min-[561px]:col-span-2 min-[861px]:col-span-1">
          <Wordmark to={href("home")} />
          <p className="m-0 mt-3 max-w-[30ch] text-text-muted">{text("site.footer.tagline")}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.key} aria-label={text(column.key)} className="flex flex-col gap-[9px]">
            <h3 className="m-0 mb-1 text-[14px] leading-5 font-[620] text-text-primary">{text(column.key)}</h3>
            {column.children.map((link) => (
              <Link
                key={link.key}
                to={link.to}
                className={cx(
                  "self-start rounded-sm text-text-secondary no-underline underline-offset-[0.2em] hover:text-text-primary hover:underline",
                  focusRing,
                )}
              >
                {text(link.key)}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className={cx(siteWrap)}>
        <p className="m-0 border-t border-border-subtle pt-[18px] pb-7 text-[13.5px] text-text-muted">{text("site.footer.who")}</p>
      </div>
    </footer>
  );
}
