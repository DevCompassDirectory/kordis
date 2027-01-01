import { ArrowLeft } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Skeleton } from "~/core/ui";
import type { PageAction } from "./PageAction";
import { usePageTitle } from "./shell";
import { StickyActionBar, type StickyActionBarProps } from "./StickyActionBar";

/** The fixed bar at the bottom of a form or a step (O.40). */
export interface PageBar {
  /** What stands, such as Nog niets veranderd. Also why the primary is off: the bar has no line under a button. */
  summary?: StickyActionBarProps["summary"];
  primary: PageAction;
  secondary?: PageAction;
  /** Only on a phone, for a page that shows the same handlings itself on a laptop, such as Persoon inhuren. */
  phoneOnly?: boolean;
}

export interface PageShellProps {
  /** Empty while the data loads. */
  title: string | null;
  /** The page has its own h1 in its body, such as the purple head (D.8): no title and no placeholder. */
  titleInBody?: boolean;
  /** Right of the title, on every width. Required, and may be empty: empty states that there is none (COMPONENTS 5.2). */
  primaryAction: PageAction | null;
  secondaryAction?: PageAction;
  /** The handlings of a form stand here, and then primaryAction is empty: a handling never stands in two places. */
  bar?: PageBar;
  /** The way back from a page one level deep: Netwerk with an arrow. */
  back?: { label: string; href: string };
  /** The path of a deep page, such as Projecten / Festival Zuid, instead of back. The last one is this page. */
  crumb?: Array<{ label: string; href?: string }>;
  subtitle?: string;
  /** A small line above the title, such as the date on the Startpunt (D.7c). */
  eyebrow?: string;
  /** The name of the page in the top bar and the tab, when the title is a greeting (D.7c). */
  pageName?: string;
  /** Something before the title, such as the tile of a project or a photo. */
  mark?: ReactNode;
  /** On the right of the title row, such as the menu Meer of a detail page. */
  titleAside?: ReactNode;
  /** Right after the title on its line, such as the week of the Planbord; on a phone on its own line under it. */
  beside?: ReactNode;
  tabs?: ReactNode;
  width?: "content" | "form" | "wide";
  /** AutosaveStatus. */
  status?: ReactNode;
  /** A line at the top that says what state the whole is in: withdrawn, cancelled. */
  notice?: ReactNode;
  children: ReactNode;
}

/** The column stands at the left of the frame, so the h1 starts at the same place on every page (redesign rule 1). */
const widths = {
  content: "max-w-[720px]",
  form: "max-w-[760px]",
  wide: "",
};

function ActionButton({ action, variant }: { action: PageAction; variant: "primary" | "secondary" }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant={variant} href={action.href} onClick={action.onClick} loading={action.loading} disabled={action.disabled}>
        {action.label}
      </Button>
      {action.disabled && action.disabledReason && (
        <p className="m-0 max-w-[280px] text-right text-[12px] leading-4 text-text-secondary">{action.disabledReason}</p>
      )}
    </div>
  );
}

/** Both handlings side by side, the secondary first. */
function ActionPair({ primary, secondary }: { primary: PageAction | null; secondary?: PageAction }) {
  if (!primary && !secondary) return null;
  return (
    <div className="flex flex-wrap items-start gap-2">
      {secondary && <ActionButton action={secondary} variant="secondary" />}
      {primary && <ActionButton action={primary} variant="primary" />}
    </div>
  );
}

function BackLink({ back }: { back: { label: string; href: string } }) {
  return (
    <Link
      to={back.href}
      className={cx(
        "inline-flex items-center gap-1.5 self-start text-[13px] leading-5 font-medium text-interactive no-underline hover:text-interactive-hover",
        focusRing,
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {back.label}
    </Link>
  );
}

function Crumb({ items }: { items: NonNullable<PageShellProps["crumb"]> }) {
  const text = useText();
  return (
    <nav aria-label={text("common.crumb")} className="mb-2.5 text-[13px] leading-5 text-text-secondary">
      <ol className="m-0 flex list-none flex-wrap gap-x-1.5 p-0">
        {items.map((item, index) => (
          <Fragment key={item.label + index}>
            {index > 0 && <li aria-hidden="true">/</li>}
            <li className="min-w-0 [overflow-wrap:anywhere]">
              {item.href && index < items.length - 1 ? (
                <Link to={item.href} className={cx("text-text-secondary no-underline hover:text-interactive", focusRing)}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-text-primary">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The page of the app (COMPONENTS 5.2, O.40). The shell owns the h1 and the title in the tab, and places the
 * handlings: right of the title, or for a form in the bar at the bottom. The order is fixed: crumb or back link,
 * eyebrow, title with mark, subtitle, notice, tabs, content, bar.
 */
export function PageShell({
  title,
  titleInBody = false,
  primaryAction,
  secondaryAction,
  bar,
  back,
  crumb,
  subtitle,
  eyebrow,
  pageName,
  mark,
  titleAside,
  beside,
  tabs,
  width = "content",
  status,
  notice,
  children,
}: PageShellProps) {
  const text = useText();
  const hasAction = Boolean(primaryAction || secondaryAction);
  const actions = <ActionPair primary={primaryAction} secondary={secondaryAction} />;
  usePageTitle(pageName ?? title);
  const titleEl = title ? (
    <h1 className="m-0 text-[27px] leading-[1.1] font-[620] tracking-[-0.025em] [overflow-wrap:anywhere] sm:text-[34px]">{title}</h1>
  ) : (
    <div aria-hidden="true" className="w-56">
      <Skeleton shape="text" />
    </div>
  );
  const heading = (
    <div className={cx("min-w-0", mark ? "sm:flex-[1_1_16rem]" : "flex-[1_1_16rem]")}>
      {eyebrow && <p className="m-0 mb-0.5 text-[13.5px] leading-5 text-text-muted first-letter:uppercase">{eyebrow}</p>}
      {beside ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {titleEl}
          {beside}
        </div>
      ) : (
        titleEl
      )}
      {subtitle && <p className="m-0 mt-1.5 text-[13px] leading-5 text-text-secondary">{subtitle}</p>}
    </div>
  );
  return (
    <div data-page-shell="" className="flex w-full max-w-[1240px] flex-col px-[18px] pt-6 pb-[100px] sm:px-10 sm:pt-9 sm:pb-[120px]">
      {(pageName ?? title) && <title>{text("app.meta.title", { page: pageName ?? title! })}</title>}
      <div className={cx("flex w-full flex-col", widths[width])}>
        {crumb && <Crumb items={crumb} />}
        {titleInBody ? (
          // The title is in the body (D.8): the back link and the actions share one line above it.
          (back || titleAside || hasAction) && (
            <div className="mb-4 flex min-h-[34px] flex-wrap items-center gap-x-4 gap-y-2">
              {back && <BackLink back={back} />}
              <div className="ml-auto flex items-start gap-2">
                {titleAside}
                {actions}
              </div>
            </div>
          )
        ) : (
          <>
            {back && (
              <div className="mb-2.5 flex">
                <BackLink back={back} />
              </div>
            )}
            <header className={cx("flex flex-wrap gap-x-4 gap-y-3", mark ? "items-center" : "items-end", tabs || notice ? "mb-4" : "mb-7")}>
              {mark ? (
                // The mark stands before the whole block, so the subtitle starts under the title, not under the mark;
                // on a phone above it, so the name gets the whole width (O.46).
                <div className="flex min-w-0 flex-[1_1_16rem] flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <span className="flex flex-none">{mark}</span>
                  {heading}
                </div>
              ) : (
                heading
              )}
              {status && <div className="self-center text-[13px] text-text-muted">{status}</div>}
              {(titleAside || hasAction) && (
                <div data-head-actions="" className="ml-auto flex flex-wrap items-start justify-end gap-2">
                  {titleAside}
                  {actions}
                </div>
              )}
            </header>
          </>
        )}
        {notice && <div className={tabs ? "mb-4" : "mb-6"}>{notice}</div>}
        {tabs && <div className="mb-6">{tabs}</div>}
        <div className="flex flex-col">{children}</div>
        {bar && (
          <StickyActionBar summary={bar.summary} wide={bar.phoneOnly ? "hidden" : "sticky"}>
            <ActionPair primary={bar.primary} secondary={bar.secondary} />
          </StickyActionBar>
        )}
      </div>
    </div>
  );
}
