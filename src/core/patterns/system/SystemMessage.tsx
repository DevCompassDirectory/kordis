import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "~/core/ui";

export interface SystemLink {
  label: string;
  href: string;
}

export interface SystemMessageProps {
  /** On <main>: not-found, forbidden or error, for the tests and the check of the build. */
  page: "not-found" | "forbidden" | "error";
  title: string;
  body: ReactNode;
  /** The one primary action. */
  primary: ReactNode;
  secondary?: SystemLink[];
  /** A small line below, such as the reference of an error. */
  small?: string;
}

/**
 * The fixed shape of the three system pages (I01-I03 2): what is the matter, in one or two sentences,
 * a primary button and a second link. No code in the title, no technical word, no joke. The frame
 * around it (the header of the site or of the app) stays, so the menu stays.
 */
export function SystemMessage({
  page,
  title,
  body,
  primary,
  secondary = [],
  small,
}: SystemMessageProps) {
  return (
    <div
      data-system={page}
      className="mx-auto flex w-full max-w-[560px] flex-col items-start px-6 py-16"
    >
      <h1 className="m-0 text-[32px] leading-10 font-semibold tracking-[-0.02em] text-balance">
        {title}
      </h1>
      <div className="mt-3 text-[17px] leading-[27px] text-text-secondary">
        {body}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        {primary}
        {secondary.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className={cx(
              "rounded-sm text-[15px] font-medium text-interactive hover:text-interactive-hover",
              focusRing,
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>
      {small && (
        <p className="m-0 mt-10 text-[13px] leading-5 text-text-muted tabular-nums">
          {small}
        </p>
      )}
    </div>
  );
}
