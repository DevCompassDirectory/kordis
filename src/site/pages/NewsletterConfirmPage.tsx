import { useState } from "react";
import { useParams } from "react-router";
import { callFunction } from "~/core/data/callFunction";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice } from "~/core/ui";
import { LinkPage, type LinkState, linkState } from "./newsletter/LinkPage";
import { StageDoor } from "./newsletter/StageDoor";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

// D6, /nieuwsbrief/bevestigen/:token (ARCHITECTUUR 3.29). Opening the link does nothing: some mail
// programs open every link to check it. Only the button puts the address on the list.
export default function NewsletterConfirmPage() {
  const text = useText();
  const { token = "" } = useParams();
  const [state, setState] = useState<LinkState | null>(null);

  const confirm = async () => {
    setState("busy");
    const result = await callFunction("confirm-newsletter", { token });
    setState(result.ok ? "done" : linkState(result.error.code));
  };

  return (
    <LinkPage page="newsletter-confirm" title={text("site.newsletter.confirm.title")} art={<StageDoor state={state === "done" ? "confirmed" : "confirm"} />}>
      {state === "done" ? (
        <div data-link-state="done" role="status">
          <InlineNotice title={text("site.newsletter.confirm.done")} />
        </div>
      ) : state === "expired" || state === "invalid" ? (
        <div data-link-state={state} role="alert">
          <InlineNotice variant="alert" title={text(state === "expired" ? "site.newsletter.link.expired" : "site.newsletter.link.invalid")} />
        </div>
      ) : (
        <>
          <p className="m-0 text-[16px] leading-[1.6] text-text-secondary">{text("site.newsletter.confirm.body")}</p>
          {state === "failed" && (
            <div data-link-state="failed" role="alert">
              <InlineNotice variant="alert" title={text("site.newsletter.confirm.failed")} />
            </div>
          )}
          <div>
            <Button variant="primary" size="lg" loading={state === "busy"} onClick={confirm}>
              {state === "busy" ? text("site.newsletter.confirm.busy") : text("site.newsletter.confirm.button")}
            </Button>
          </div>
        </>
      )}
    </LinkPage>
  );
}
