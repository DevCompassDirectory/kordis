import type { ReactNode } from "react";
import { AuthFrame } from "~/core/layout/AuthFrame";
import { href } from "~/core/routing/paths";

/** The frame of a page of group C, with its title. */
export function AuthPage({ page, title, lead, children }: { page: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <AuthFrame page={page} siteHref={href("home")}>
      <h1 className="m-0 text-[24px] leading-8 font-semibold tracking-[-0.01em]">{title}</h1>
      {lead && <p className="m-0 mt-2 text-[15px] leading-[23px] text-text-secondary">{lead}</p>}
      <div className="mt-6">{children}</div>
    </AuthFrame>
  );
}

export const authLink = "rounded-sm text-[14px] font-medium text-interactive hover:text-interactive-hover";
