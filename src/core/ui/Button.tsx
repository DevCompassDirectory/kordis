import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "./focus";

export interface ButtonProps {
  /** Inverse is for a button on a surface filled with the brand colour (KORDIS-DESIGN-SITE 8). */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "inverse";
  size?: "sm" | "md" | "lg";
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
  children: ReactNode;
}

// KORDIS-DESIGN 4.1. Danger is never filled; its hover uses --danger-bg, not an outcome colour.
const variants = {
  primary:
    "border-transparent bg-interactive text-on-interactive shadow-sm hover:bg-interactive-hover",
  secondary:
    "bg-surface text-text-primary border-border-default hover:bg-surface-sunken hover:border-border-strong",
  ghost:
    "border-transparent bg-transparent text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
  danger: "bg-transparent text-danger-fg border-danger-br hover:bg-danger-bg",
  inverse:
    "border-transparent bg-on-interactive text-interactive hover:text-interactive-hover",
};

const sizes = {
  sm: "h-7 px-2.5 text-[12px] rounded-sm",
  md: "h-[34px] px-3.5 text-[13px] rounded-md",
  lg: "h-10 px-[18px] text-[14px] rounded-md",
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
  children,
}: ButtonProps) {
  const inactive = disabled || loading;
  const classes = cx(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap border font-medium leading-none",
    "cursor-pointer transition-colors duration-[120ms] ease-out",
    "disabled:cursor-not-allowed disabled:opacity-45",
    variants[variant],
    sizes[size],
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
      disabled={inactive}
      aria-busy={loading || undefined}
      aria-describedby={describedBy}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
