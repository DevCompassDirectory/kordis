import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Skeleton } from "~/core/ui";
import type { PageAction } from "./PageAction";
import { usePageTitle } from "./shell";
import { StickyActionBar } from "./StickyActionBar";

export interface PageShellProps {
  /** Empty while the data loads. */
  title: string | null;
  /** The page has its own h1 in its body, such as the purple head (D.8): no title and no placeholder. */
  titleInBody?: boolean;
  /** Required, and may be empty: empty states that there is none (COMPONENTS 5.2). */
  primaryAction: PageAction | null;
  secondaryAction?: PageAction;
  /**
   * Where the handlings stand. header: top right, and on a phone in the bar at the bottom. form: under the
   * content, primary first, and on a phone in the bar. bar: only in the bar on a phone, nowhere from 640
   * pixels, for a page that shows the same handlings itself on a laptop, such as the form of Persoon inhuren.
   */
  actionPlacement?: "header" | "form" | "bar";
  back?: { label: string; href: string };
  subtitle?: string;
  /** A small line above the title, such as the date on the Startpunt (D.7c). */
  eyebrow?: string;
  /** The name of the page in the top bar and the tab, when the title is a greeting (D.7c). */
  pageName?: string;
  /** Something before the title, such as the coloured tile of a detail page (KORDIS-DESIGN 11.4). */
  mark?: ReactNode;
  /** On the right of the title row, such as the menu ⋯ of a detail page. */
  titleAside?: ReactNode;
  tabs?: ReactNode;
  width?: "content" | "form" | "wide";
  /** AutosaveStatus. */
  status?: ReactNode;
  /** A line at the top that says what state the whole is in: withdrawn, cancelled. */
  notice?: ReactNode;
  children: ReactNode;
}

/**
 * The column inside the frame. The frame is always 1180 pixels and the column stands at its left, so the
 * h1 starts at the same place on every page, as on the Startpunt (redesign rule 1).
 */
const widths = {
  content: "max-w-[720px]",
  form: "max-w-[560px]",
  wide: "",
};

function ActionButton({
  action,
  variant,
  block = false,
  align = "end",
}: {
  action: PageAction;
  variant: "primary" | "secondary";
  block?: boolean;
  /** Which side the reason of a disabled handling lines up with: the end in the header, the start under a form. */
  align?: "start" | "end";
}) {
  const end = !block && align === "end";
  return (
    <div
      className={cx(
        "flex flex-col gap-1",
        block ? "w-full" : end ? "items-end" : "items-start",
      )}
    >
      <Button
        variant={variant}
        block={block}
        href={action.href}
        onClick={action.onClick}
        loading={action.loading}
        disabled={action.disabled}
      >
        {action.label}
      </Button>
      {action.disabled && action.disabledReason && (
        <p
          className={cx(
            "m-0 max-w-[280px] text-[12px] leading-4 text-text-secondary",
            end && "text-right",
          )}
        >
          {action.disabledReason}
        </p>
      )}
    </div>
  );
}

/** Both handlings side by side, the secondary first: on a phone in the bar, as far as they fit next to each other. */
function ActionPair({
  primary,
  secondary,
  block,
}: {
  primary: PageAction | null;
  secondary?: PageAction;
  block?: boolean;
}) {
  return (
    <div
      className={cx(
        "flex gap-2",
        block ? "flex-wrap [&>*]:flex-[1_1_0]" : "items-start",
      )}
    >
      {secondary && (
        <ActionButton action={secondary} variant="secondary" block={block} />
      )}
      {primary && (
        <ActionButton action={primary} variant="primary" block={block} />
      )}
    </div>
  );
}

/**
 * The page of the app (COMPONENTS 5.2). The shell owns the h1 and the title in the tab, and places the
 * handlings: top right, or on a phone in the bar at the bottom. Never in two places, and never in none: with
 * actionPlacement bar the page itself shows them from 640 pixels.
 * The order is fixed: back link, eyebrow, title with mark, subtitle, notice, tabs, content.
 */
export function PageShell({
  title,
  titleInBody = false,
  primaryAction,
  secondaryAction,
  actionPlacement = "header",
  back,
  subtitle,
  eyebrow,
  pageName,
  mark,
  titleAside,
  tabs,
  width = "content",
  status,
  notice,
  children,
}: PageShellProps) {
  const text = useText();
  const inHeader = actionPlacement === "header";
  const underForm = actionPlacement === "form";
  const hasAction = Boolean(primaryAction || secondaryAction);
  usePageTitle(pageName ?? title);
  const heading = (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      {eyebrow && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary first-letter:uppercase">
          {eyebrow}
        </p>
      )}
      {title ? (
        // At the top, so a button of 34 pixels beside it never moves the h1, and Meer stays at the first line
        // of a title that wraps.
        <div className="flex min-w-0 items-start gap-x-2.5">
          <h1 className="m-0 min-w-0 text-[24px] leading-8 font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">
            {title}
          </h1>
          {titleAside && (
            <span className="ml-auto flex-none">{titleAside}</span>
          )}
        </div>
      ) : titleInBody ? (
        // The title is in the body; Meer stays at the right, beside the actions.
        titleAside ? (
          <span className="ml-auto flex-none">{titleAside}</span>
        ) : null
      ) : (
        <div aria-hidden="true" className="w-56">
          <Skeleton shape="text" />
        </div>
      )}
      {subtitle && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {subtitle}
        </p>
      )}
    </div>
  );
  return (
    <div
      data-page-shell=""
      className={cx(
        "mx-auto flex w-full max-w-[1180px] flex-col px-4 pt-5 sm:px-6 sm:pt-6",
        // The bar sticks in the column and takes its own room, so the last row is never under it (O.10).
        "pb-12",
      )}
    >
      {(pageName ?? title) && (
        <title>{text("app.meta.title", { page: pageName ?? title! })}</title>
      )}
      <div className={cx("flex w-full flex-col", widths[width])}>
        {titleInBody ? (
          // The title is in the body (D.8): the back link and the actions share one line above it.
          (back || titleAside || (inHeader && hasAction)) && (
            <div className="mb-4 flex min-h-[34px] flex-wrap items-center gap-x-4 gap-y-2">
              {back && (
                <Link
                  to={back.href}
                  className={cx(
                    "inline-flex items-center gap-1.5 text-[14px] text-text-secondary no-underline hover:text-text-primary",
                    focusRing,
                  )}
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                  {back.label}
                </Link>
              )}
              <div className="ml-auto flex items-start gap-2">
                {titleAside}
                {inHeader && hasAction && (
                  <div className="hidden sm:flex">
                    <ActionPair
                      primary={primaryAction}
                      secondary={secondaryAction}
                    />
                  </div>
                )}
              </div>
            </div>
          )
        ) : (
          <>
            {back && (
              <Link
                to={back.href}
                className={cx(
                  "mb-3 inline-flex items-center gap-1.5 self-start text-[14px] text-text-secondary no-underline hover:text-text-primary",
                  focusRing,
                )}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                {back.label}
              </Link>
            )}
            <header
              className={cx(
                "flex flex-wrap items-start gap-x-4 gap-y-3",
                tabs || notice ? "mb-4" : "mb-6",
              )}
            >
              {mark ? (
                // The mark stands before the whole block, so the subtitle starts under the title, not under the mark.
                <div className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5">
                  <span className="flex">{mark}</span>
                  {heading}
                </div>
              ) : (
                heading
              )}
              {status && (
                <div className="self-center text-[13px] text-text-muted">
                  {status}
                </div>
              )}
              {inHeader && hasAction && (
                <div className="hidden sm:flex">
                  <ActionPair
                    primary={primaryAction}
                    secondary={secondaryAction}
                  />
                </div>
              )}
            </header>
          </>
        )}
        {notice && <div className={tabs ? "mb-4" : "mb-6"}>{notice}</div>}
        {tabs && <div className="mb-6">{tabs}</div>}
        <div className="flex flex-col">{children}</div>
        {underForm && hasAction && (
          // Under a form the primary comes first, at the left where the fields start.
          <div className="mt-6 hidden items-start gap-2 sm:flex">
            {primaryAction && (
              <ActionButton
                action={primaryAction}
                variant="primary"
                align="start"
              />
            )}
            {secondaryAction && (
              <ActionButton
                action={secondaryAction}
                variant="secondary"
                align="start"
              />
            )}
          </div>
        )}
      </div>
      {hasAction && (
        <StickyActionBar>
          <ActionPair primary={primaryAction} secondary={secondaryAction} />
        </StickyActionBar>
      )}
    </div>
  );
}
