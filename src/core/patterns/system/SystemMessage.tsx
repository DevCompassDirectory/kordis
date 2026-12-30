import type { ReactNode } from "react";
import { Button } from "~/core/ui";

export interface SystemLink {
  label: string;
  href: string;
}

export interface SystemMessageProps {
  /** On <main>: not-found, forbidden or error, for the tests and the check of the build. */
  page: "not-found" | "forbidden" | "error";
  /** The drawing above the title (O.29). */
  art?: ReactNode;
  title: string;
  body: ReactNode;
  /** The one primary action. */
  primary: ReactNode;
  secondary?: SystemLink[];
  /** A small line below, such as the reference of an error. */
  small?: string;
}

/**
 * The fixed shape of the three system pages (I01-I03 2), centred like the end of E: a small drawing,
 * the title, what is the matter in one or two sentences, a primary button and the other ways as
 * secondary buttons. The joke is only in the drawing and the title; the sentence says what really
 * happened. The frame around it (the header of the site or of the app) stays, so the menu stays.
 */
export function SystemMessage({ page, art, title, body, primary, secondary = [], small }: SystemMessageProps) {
  return (
    <div data-system={page} className="mx-auto flex w-full max-w-[40rem] flex-col items-center px-6 py-16 text-center md:py-24">
      {art}
      <h1 className="m-0 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.08] font-semibold tracking-[-0.028em] text-balance">{title}</h1>
      <div className="mt-4 text-[clamp(1.05rem,1.25vw,1.18rem)] leading-[1.6] text-pretty text-text-secondary">{body}</div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {primary}
        {secondary.map((link) => (
          <Button key={link.href} size="xl" variant="secondary" href={link.href}>
            {link.label}
          </Button>
        ))}
      </div>
      {small && <p className="m-0 mt-10 text-[13px] leading-5 text-text-muted tabular-nums">{small}</p>}
    </div>
  );
}
