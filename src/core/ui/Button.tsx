import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "./focus";

export interface ButtonProps {
  /** Link and link-muted are text only, such as + Rol or Alles gelezen (O.6). */
  variant?:
    "primary" | "secondary" | "ghost" | "danger" | "link" | "link-muted";
  /** xl is only for the site (DESIGN-SITE, home E). */
  size?: "sm" | "md" | "lg" | "xl";
  type?: "button" | "submit";
  /**
   * The id of the form this button belongs to, for a button outside that form, such as Opslaan in the
   * footer of a Modal: `<Button type="submit" form="invite-member">`. Not used when the button is a link.
   */
  form?: string;
  block?: boolean;
  /** The only place where a spinning sign is allowed. Also disables the button. */
  loading?: boolean;
  icon?: ReactNode;
  /** Makes it a link. An address in Kordis starts with a slash. */
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  /** The id of a text that says more, such as why the button is disabled. */
  "aria-describedby"?: string;
  /** For a button that opens and shuts a part under it, such as Wijzigen on a question. */
  "aria-expanded"?: boolean;
  children: ReactNode;
}

// KORDIS-DESIGN 4.1 in the style of E (O.6). Danger is filled red, and only in a dialog or a menu.
const variants = {
  primary:
    "border-transparent bg-interactive text-on-interactive hover:bg-interactive-hover",
  secondary:
    "bg-surface text-text-primary border-border-default hover:bg-surface-sunken hover:border-text-muted",
  ghost:
    "border-transparent bg-transparent text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
  danger:
    "border-transparent bg-danger-fg text-on-interactive hover:brightness-90",
  link: "border-transparent bg-transparent text-interactive hover:text-interactive-hover",
  "link-muted":
    "border-transparent bg-transparent text-text-secondary hover:text-text-primary",
};

const sizes = {
  sm: "h-[30px] px-[11px] text-[12px] rounded-md font-strong",
  md: "h-9 px-3.5 text-[13px] rounded-md font-strong",
  lg: "h-10 px-[18px] text-[14px] rounded-md font-strong",
  xl: "h-[46px] px-[22px] text-[15px] rounded-lg font-semibold",
};

/** A text button has no height or padding of its own: padding 4 0, 13 in weight 500 (link) or 400 (muted). */
const textSizes = {
  link: "h-auto px-0 py-1 text-[13px] font-medium",
  "link-muted": "h-auto px-0 py-1 text-[13px] font-normal",
};

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  form,
  block = false,
  loading = false,
  icon,
  href,
  disabled = false,
  onClick,
  className,
  "aria-describedby": describedBy,
  "aria-expanded": expanded,
  children,
}: ButtonProps) {
  const inactive = disabled || loading;
  const classes = cx(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap border leading-none no-underline",
    "cursor-pointer transition-colors duration-[120ms] ease-out",
    "disabled:cursor-not-allowed disabled:opacity-45",
    variants[variant],
    variant === "link" || variant === "link-muted"
      ? textSizes[variant]
      : sizes[size],
    block && "w-full",
    focusRing,
    className,
  );
  const content = (
    <>
      {loading ? (
        <span
          aria-hidden="true"
          data-spinner=""
          className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        icon && <span aria-hidden="true">{icon}</span>
      )}
      {children}
    </>
  );

  if (href && !inactive) {
    if (href.startsWith("/")) {
      return (
        <Link
          to={href}
          className={classes}
          data-button={
            variant === "link" || variant === "link-muted" ? undefined : ""
          }
          onClick={onClick}
          aria-describedby={describedBy}
        >
          {content}
        </Link>
      );
    }
    return (
      <a
        href={href}
        className={classes}
        data-button={
          variant === "link" || variant === "link-muted" ? undefined : ""
        }
        onClick={onClick}
        aria-describedby={describedBy}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      form={form}
      className={classes}
      data-button={
        variant === "link" || variant === "link-muted" ? undefined : ""
      }
      disabled={inactive}
      aria-busy={loading || undefined}
      aria-describedby={describedBy}
      aria-expanded={expanded}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
