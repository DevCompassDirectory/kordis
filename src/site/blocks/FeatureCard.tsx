import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "~/core/ui";
import { body as bodyText, h3 } from "./heading";

export interface FeatureCardProps {
  title: string;
  body: string;
  /** A small picture drawn in code: a few chips, labels and bars (DESIGN-SITE 5). */
  media?: ReactNode;
  href?: string;
}

/** A card in the grid. With a link it moves up two pixels on hover (DESIGN-SITE 7). */
export function FeatureCard({ title, body, media, href }: FeatureCardProps) {
  const content = (
    <>
      {media && (
        <div aria-hidden="true" className="mb-[18px] flex h-[74px] flex-wrap items-center gap-2 overflow-hidden rounded-[9px] border border-border-subtle bg-surface-sunken p-3">
          {media}
        </div>
      )}
      <h3 className={h3}>{title}</h3>
      <p className={cx(bodyText, "mt-2")}>{body}</p>
    </>
  );
  const card = "block rounded-[14px] border border-border-subtle bg-surface-raised p-[22px]";
  if (!href) return <div className={card}>{content}</div>;
  return (
    <Link
      to={href}
      className={cx(
        card,
        "text-inherit no-underline transition-[border-color,translate] duration-150 hover:-translate-y-0.5 hover:border-interactive hover:text-inherit motion-reduce:hover:translate-y-0",
        focusRing,
      )}
    >
      {content}
    </Link>
  );
}
