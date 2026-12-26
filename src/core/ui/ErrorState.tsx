import { useText } from "~/core/i18n/useText";
import { Button } from "./Button";

export interface ErrorStateProps {
  title: string;
  body?: string;
  onRetry?: () => void;
}

/**
 * Something could not be fetched, in the place of the content (COMPONENTS 6.2). It does not apologise
 * and is never vague (KORDIS-DESIGN 4.8). The border is the alert border, never red or orange.
 */
export function ErrorState({ title, body, onRetry }: ErrorStateProps) {
  const t = useText();
  return (
    <div
      data-state="failed"
      role="alert"
      className="rounded-md border border-alert-br bg-surface px-6 py-8 text-center"
    >
      <p className="m-0 mb-1 text-[15px] leading-6 font-semibold">{title}</p>
      {body && (
        <p className="m-0 mx-auto max-w-[40ch] text-[14px] leading-[22px] text-text-secondary">
          {body}
        </p>
      )}
      {onRetry && (
        <div className="mt-4 flex justify-center">
          <Button onClick={onRetry}>{t("common.retry")}</Button>
        </div>
      )}
    </div>
  );
}
