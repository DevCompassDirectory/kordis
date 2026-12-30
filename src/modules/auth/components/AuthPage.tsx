import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { AuthFrame } from "~/core/layout/AuthFrame";

/** The frame of a page of group C, with its title, also in the tab of the browser. */
export function AuthPage({ page, title, lead, wide, children }: { page: string; title: string; lead?: string; wide?: boolean; children: ReactNode }) {
  const text = useText();
  return (
    <AuthFrame page={page} wide={wide}>
      <title>{text("site.meta.title", { page: title })}</title>
      <h1 className="m-0 text-[28px] leading-[1.15] font-semibold tracking-[-0.022em] text-balance">{title}</h1>
      {lead && <p className="m-0 mt-2.5 text-[15.5px] leading-[1.55] text-text-secondary">{lead}</p>}
      <div className="mt-7">{children}</div>
    </AuthFrame>
  );
}

export const authLink = "rounded-sm text-[14px] font-medium text-interactive hover:text-interactive-hover";
