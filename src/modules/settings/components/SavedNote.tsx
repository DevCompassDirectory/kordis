import { useText } from "~/core/i18n/useText";

/** The short confirmation by a field (H1 5). Read out by a screen reader, then it stays quiet. */
export function SavedNote({ shown }: { shown: boolean }) {
  const text = useText();
  return (
    <span
      aria-live="polite"
      className="text-[13px] leading-5 text-text-secondary"
    >
      {shown ? text("common.saved") : ""}
    </span>
  );
}
