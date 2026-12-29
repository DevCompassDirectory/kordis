import type { ReactNode } from "react";
import { cx } from "./focus";

export interface InlineNoticeProps {
  /** Neutral, or alert for something that needs attention. Never green (COMPONENTS 2). */
  variant?: "neutral" | "alert" | "info" | "highlight";
  title: string;
  /** Right after the title, such as a ? with a tooltip that says how it works (U.9e). */
  help?: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
}

// KORDIS-DESIGN 4.8. The title is 15 with weight 500 (COMPONENTS 2).
export function InlineNotice({
  variant = "neutral",
  title,
  help,
  body,
  action,
}: InlineNoticeProps) {
  return (
    <div
      data-variant={variant}
      className={cx(
        "flex flex-wrap items-start gap-3 border",
        // info: the soft purple strip of E with a button or link on the right; highlight: a line that stands out
        // in a dialog (O.9).
        variant === "info"
          ? "items-center rounded-[12px] border-border-tint bg-surface-tint px-[18px] py-3"
          : variant === "highlight"
            ? "rounded-[8px] border-transparent bg-interactive-subtle px-3.5 py-2.5"
            : cx(
                "rounded-md bg-surface px-4 py-3.5",
                variant === "alert"
                  ? "border-alert-br"
                  : "border-border-subtle",
              ),
      )}
    >
      {/* A basis of 16rem: an action that does not fit next to the sentence drops under it (rule 11). */}
      <div className="min-w-0 flex-[1_1_16rem]">
        <p
          className={cx(
            "m-0 leading-[22px] font-semibold",
            variant === "info" || variant === "highlight"
              ? "text-[13.5px]"
              : "text-[14px]",
          )}
        >
          {title}
          {help && (
            <span className="ml-1.5 inline-flex align-middle">{help}</span>
          )}
        </p>
        {body && (
          <div className="mt-0.5 text-[13px] leading-5 text-text-secondary">
            {body}
          </div>
        )}
      </div>
      {action}
    </div>
  );
}
