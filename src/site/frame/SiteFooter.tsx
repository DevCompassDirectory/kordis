import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { legalNavigation } from "./navigation";

/** The footer is quiet: left who is behind it, right the five legal pages (DESIGN-SITE 3). */
export function SiteFooter() {
  const text = useText();
  return (
    <footer className="py-11 text-[14px] text-text-muted print:hidden">
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-7 px-6">
        <div>
          <strong className="font-semibold text-text-primary">
            {text("site.brand")}
          </strong>
          <p className="m-0">{text("site.footer.who")}</p>
        </div>
        <nav aria-label={text("site.footer.label")}>
          <ul className="m-0 flex list-none flex-wrap gap-[18px] p-0">
            {legalNavigation.map((link) => (
              <li key={link.key}>
                <Link
                  to={link.to}
                  className={cx(
                    "rounded-sm text-text-muted no-underline hover:text-text-primary",
                    focusRing,
                  )}
                >
                  {text(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
