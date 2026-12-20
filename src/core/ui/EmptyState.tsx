import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}

/** Empty is a state, not an accident: it says what comes and how to start (KORDIS-DESIGN 4.8, rule 7). */
export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div data-state="empty" className="px-6 py-10 text-center">
      {icon && (
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 grid size-11 place-items-center rounded-lg border border-border-subtle bg-surface-sunken text-text-muted"
        >
          {icon}
        </div>
      )}
      <p className="m-0 mb-1 text-[17px] leading-[26px] font-medium">{title}</p>
      {body && <p className="m-0 mx-auto mb-4 max-w-[40ch] text-[14px] leading-[22px] text-text-secondary">{body}</p>}
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
}
