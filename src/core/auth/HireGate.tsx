import "~/core/i18n/app";
import { cloneElement, isValidElement, type ReactElement, useId } from "react";
import { Link } from "react-router";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import type { HireState } from "./hire";

export interface HireGateProps {
  /** From useHireState; null while it loads, then nothing new can be made yet. */
  state: HireState | null;
  /** The one button that makes something new. */
  children: ReactElement<{ disabled?: boolean; "aria-describedby"?: string }>;
}

/**
 * Reading can always, making asks a right (COMPONENTS 4.12, E00 2). Without the right the button stands
 * there, disabled, with the reason in text under it and the way to Modules en abonnement. A role that may
 * never make it gets no button at all (COMPONENTS 6.6).
 */
export function HireGate({ state, children }: HireGateProps) {
  const text = useText();
  const id = useId();
  if (state && !state.canHire && state.reason === "no_role") return null;
  if (!isValidElement(children)) return null;
  if (!state || state.canHire) {
    const button = state ? children : cloneElement(children, { disabled: true });
    return (
      <div data-hire-gate={state ? "open" : "loading"} className="flex flex-col items-start gap-1">
        {button}
        {state?.canHire && typeof state.freeLeft === "number" && (
          <p className="m-0 text-[12px] leading-4 text-text-secondary">{text("app.hire.freeLeft", { count: state.freeLeft })}</p>
        )}
      </div>
    );
  }
  const reason = errorText({ code: "cannot_hire", reason: state.reason });
  return (
    <div data-hire-gate={state.reason} className="flex flex-col items-start gap-1">
      {cloneElement(children, { disabled: true, "aria-describedby": id })}
      <p id={id} className="m-0 max-w-[320px] text-[12px] leading-4 text-text-secondary">
        {text(reason.key, reason.values)}{" "}
        <Link to={href("settingsModules")} className={cx("rounded-sm font-medium text-interactive hover:text-interactive-hover", focusRing)}>
          {text("common.error.cannotHire.link")}
        </Link>
      </p>
    </div>
  );
}
