import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Skeleton } from "~/core/ui";
import type { PageAction } from "./PageAction";
import { StickyActionBar } from "./StickyActionBar";

export interface PageShellProps {
  /** Empty while the data loads. */
  title: string | null;
  /** Required, and may be empty: empty states that there is none (COMPONENTS 5.2). */
  primaryAction: PageAction | null;
  secondaryAction?: PageAction;
  actionPlacement?: "header" | "form";
  back?: { label: string; href: string };
  subtitle?: string;
  tabs?: ReactNode;
  width?: "content" | "form" | "wide";
  /** AutosaveStatus. */
  status?: ReactNode;
  /** A line at the top that says what state the whole is in: withdrawn, cancelled. */
  notice?: ReactNode;
  children: ReactNode;
}

const widths = { content: "max-w-[720px]", form: "max-w-[560px]", wide: "max-w-[1120px]" };

function ActionButton({ action, variant, block = false }: { action: PageAction; variant: "primary" | "secondary"; block?: boolean }) {
  return (
    <div className={cx("flex flex-col gap-1", block ? "w-full" : "items-end")}>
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
        <p className={cx("m-0 max-w-[280px] text-[12px] leading-4 text-text-secondary", !block && "text-right")}>{action.disabledReason}</p>
      )}
    </div>
  );
}

/**
 * The page of the app (COMPONENTS 5.2). The shell owns the h1 and the title in the tab, and places the
 * handling: top right, or on a phone in the bar at the bottom. Never in two places.
 */
export function PageShell({
  title,
  primaryAction,
  secondaryAction,
  actionPlacement = "header",
  back,
  subtitle,
  tabs,
  width = "content",
  status,
  notice,
  children,
}: PageShellProps) {
  const text = useText();
  const inHeader = actionPlacement === "header";
  return (
    <div data-page-shell="" className={cx("mx-auto flex w-full flex-col px-4 pt-6 sm:px-8 sm:pt-8", widths[width], primaryAction ? "pb-28 sm:pb-12" : "pb-12")}>
      {title && <title>{text("app.meta.title", { page: title })}</title>}
      {notice && <div className="mb-5">{notice}</div>}
      {back && (
        <Link to={back.href} className={cx("mb-3 inline-flex items-center gap-1.5 self-start text-[14px] text-text-secondary no-underline hover:text-text-primary", focusRing)}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          {back.label}
        </Link>
      )}
      <header className={cx("flex flex-wrap items-start gap-x-4 gap-y-3", tabs ? "mb-4" : "mb-6")}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {title ? (
            <h1 className="m-0 text-[24px] leading-8 font-semibold tracking-[-0.01em]">{title}</h1>
          ) : (
            <div aria-hidden="true" className="w-56">
              <Skeleton shape="text" />
            </div>
          )}
          {subtitle && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{subtitle}</p>}
        </div>
        {status && <div className="self-center text-[13px] text-text-muted">{status}</div>}
        {inHeader && (primaryAction || secondaryAction) && (
          <div className="hidden items-start gap-2 sm:flex">
            {secondaryAction && <ActionButton action={secondaryAction} variant="secondary" />}
            {primaryAction && <ActionButton action={primaryAction} variant="primary" />}
          </div>
        )}
      </header>
      {tabs && <div className="mb-6">{tabs}</div>}
      <div className="flex flex-col">{children}</div>
      {!inHeader && primaryAction && (
        <div className="mt-6 hidden sm:flex">
          <ActionButton action={primaryAction} variant="primary" />
        </div>
      )}
      {primaryAction && (
        <StickyActionBar>
          <ActionButton action={primaryAction} variant="primary" block />
        </StickyActionBar>
      )}
    </div>
  );
}
