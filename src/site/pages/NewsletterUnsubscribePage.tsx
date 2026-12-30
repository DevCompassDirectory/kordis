import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { callFunction } from "~/core/data/callFunction";
import { useText } from "~/core/i18n/useText";
import { InlineNotice } from "~/core/ui";
import { LinkPage, type LinkState, linkState } from "./newsletter/LinkPage";
import { StageDoor } from "./newsletter/StageDoor";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

// D7, /nieuwsbrief/afmelden/:token (A22 9.2, ARCHITECTUUR 3.29): afmelden kan met een klik. The page
// unsubscribes as soon as it opens; whoever is unsubscribed by mistake signs up again.
export default function NewsletterUnsubscribePage() {
  const text = useText();
  const { token = "" } = useParams();
  const [state, setState] = useState<LinkState>("busy");

  useEffect(() => {
    let current = true;
    void callFunction("unsubscribe-newsletter", { token }).then((result) => {
      if (current) setState(result.ok ? "done" : linkState(result.error.code));
    });
    return () => {
      current = false;
    };
  }, [token]);

  const notice =
    state === "busy" ? (
      <p className="m-0 text-[16px] leading-[1.6] text-text-secondary">{text("site.newsletter.unsubscribe.busy")}</p>
    ) : state === "done" ? (
      <InlineNotice title={text("site.newsletter.unsubscribe.done")} />
    ) : (
      <InlineNotice
        variant="alert"
        title={text(
          state === "expired" ? "site.newsletter.link.expired" : state === "invalid" ? "site.newsletter.link.invalid" : "site.newsletter.unsubscribe.failed",
        )}
      />
    );

  return (
    <LinkPage
      page="newsletter-unsubscribe"
      title={text("site.newsletter.unsubscribe.title")}
      art={<StageDoor state={state === "done" ? "unsubscribed" : "confirmed"} />}
    >
      <div data-link-state={state} role={state === "busy" || state === "done" ? "status" : "alert"}>
        {notice}
      </div>
    </LinkPage>
  );
}
