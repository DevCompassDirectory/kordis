import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";

export interface AutosaveStatusProps {
  state: "idle" | "saving" | "saved" | "failed";
  onRetry?: () => void;
}

/**
 * Saving on its own (COMPONENTS 4.10). Quiet while saving and after; only a failure gets emphasis, and
 * the page holds back the next step until it is saved. It says nothing while idle.
 */
export function AutosaveStatus({ state, onRetry }: AutosaveStatusProps) {
  const text = useText();
  if (state === "idle") return <span role="status" aria-live="polite" />;
  if (state === "failed")
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-alert-fg"
      >
        <span>{text("common.autosave.failed")}</span>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {text("common.retry")}
          </Button>
        )}
      </div>
    );
  return (
    <span
      role="status"
      aria-live="polite"
      className="text-[13px] text-text-muted"
    >
      {text(
        state === "saving" ? "common.autosave.saving" : "common.autosave.saved",
      )}
    </span>
  );
}
