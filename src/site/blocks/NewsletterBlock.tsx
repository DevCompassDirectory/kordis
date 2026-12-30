import { Bell } from "lucide-react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { NewsletterForm } from "~/site/forms/NewsletterForm";
import { NEWSLETTER_ANCHOR, type NewsletterSource } from "~/site/newsletter";

/** Blijf op de hoogte: the title, the line about once a month, and the form. As a row: a Tint band (O.27). */
export function NewsletterBlock({ source, row = false }: { source: NewsletterSource; row?: boolean }) {
  const text = useText();
  return (
    <section
      id={source === "blog" ? NEWSLETTER_ANCHOR : undefined}
      data-newsletter={source}
      aria-labelledby={`newsletter-${source}`}
      className={cx("scroll-mt-24 rounded-2xl", row ? "bg-surface-tint p-6 md:p-10" : "border border-border-subtle bg-surface-raised p-4 lg:p-5")}
    >
      <div className={cx(row && "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start md:gap-10")}>
        <div className="mb-4 flex items-start gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-raised text-interactive">
            <Bell className="size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={`newsletter-${source}`} className={cx("m-0 font-[650]", row ? "text-[20px] leading-7" : "text-[16px] leading-6")}>
              {text("site.newsletter.title")}
            </h2>
            <p className="m-0 mt-1 text-[14px] leading-[22px] text-text-secondary">{text("site.newsletter.body")}</p>
          </div>
        </div>
        <NewsletterForm source={source} row={row} />
      </div>
    </section>
  );
}

/** Houd me op de hoogte: the link to the form on Backstage, on Home, Functies and Planning. */
export function NewsletterLink({ className }: { className?: string }) {
  const text = useText();
  return (
    <Link
      to={`${href("blog")}#${NEWSLETTER_ANCHOR}`}
      data-newsletter-link=""
      className={cx("inline-flex items-center gap-2 rounded-sm text-[15px] font-semibold no-underline", focusRing, className)}
    >
      <Bell className="size-4" aria-hidden="true" />
      {text("site.newsletter.link")}
    </Link>
  );
}
