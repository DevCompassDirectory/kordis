import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { SystemMessage } from "./SystemMessage";

export interface ErrorMessageProps {
  onRetry: () => void;
  /** True only when automatic saving knows the last change is saved. Until M2 it never does. */
  saved?: boolean;
  /** The reference of the report, to pass on. */
  reference: string;
  signedIn: boolean;
  startHref: string;
  homeHref: string;
  contactHref: string;
}

/** I3: something went wrong that we did not expect. It is our fault, and it says what may be lost. */
export function ErrorMessage({
  onRetry,
  saved = false,
  reference,
  signedIn,
  startHref,
  homeHref,
  contactHref,
}: ErrorMessageProps) {
  const text = useText();
  return (
    <SystemMessage
      page="error"
      title={text("system.error.title")}
      body={
        <p className="m-0">
          {text(saved ? "system.error.body.saved" : "system.error.body.unsure")}
        </p>
      }
      primary={
        <Button variant="primary" onClick={onRetry}>
          {text("common.retry")}
        </Button>
      }
      secondary={[
        {
          label: text(
            signedIn ? "system.notFound.start" : "system.notFound.home",
          ),
          href: signedIn ? startHref : homeHref,
        },
        { label: text("system.notFound.contact"), href: contactHref },
      ]}
      small={text("system.error.reference", { reference })}
    />
  );
}
