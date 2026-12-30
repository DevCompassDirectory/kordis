import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { FlatTyre } from "./art";
import { SystemMessage } from "./SystemMessage";

export interface NotFoundProps {
  /** Signed in: the button goes to your start; otherwise to Home. */
  signedIn: boolean;
  startHref: string;
  homeHref: string;
  contactHref: string;
}

/**
 * I1: for an address that does not exist, and for everything that may not be seen. That something
 * exists is information too, so a record of someone else gives this page and never I2. The address
 * stays in the bar, so a typo can be corrected.
 */
export function NotFound({ signedIn, startHref, homeHref, contactHref }: NotFoundProps) {
  const text = useText();
  return (
    <SystemMessage
      page="not-found"
      art={<FlatTyre />}
      title={text("system.notFound.title")}
      body={<p className="m-0">{text("system.notFound.body")}</p>}
      primary={
        <Button size="xl" variant="primary" href={signedIn ? startHref : homeHref}>
          {text(signedIn ? "system.notFound.start" : "system.notFound.home")}
        </Button>
      }
      secondary={[{ label: text("system.notFound.contact"), href: contactHref }]}
    />
  );
}
