// D4 Uitvraag beantwoorden, /uitvraag/:token (D4, D00, ARCHITECTUUR 3.76). Opened from the mail, with or
// without a session. The link shows the inquiry; answering asks for the account it went to (D4 9). Who is
// signed in as that person goes on to F8 in the app, where the same list also knows his diary. An inquiry per
// shift or per day (P.11) shows the list per project of D4 10.
import "~/core/i18n/inquiries";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { rememberReturn } from "~/core/auth/returnTo";
import { signOut, useSession } from "~/core/auth/session";
import { useText } from "~/core/i18n/useText";
import { LinkPageFrame } from "~/core/layout";
import { LinkPage, type LinkPageState } from "~/core/patterns/link";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { isProjectAsk, keepChoices } from "~/modules/inquiries/askAnswer";
import { AnswerList } from "~/modules/inquiries/components/AnswerList";
import { AskAnswer } from "~/modules/inquiries/components/askAnswer/AskAnswer";
import { isShiftInquiry, ShiftAnswerList } from "~/modules/inquiries/components/ShiftAnswerList";
import { type InquiryLink, type MyInquiry, viewInquiry } from "~/modules/inquiries/inquiries";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

type Loaded = { status: "loading" } | { status: "failed" } | { status: "ready"; view: InquiryLink };

export default function InquiryLinkPage() {
  const text = useText();
  const navigate = useNavigate();
  const { token = "" } = useParams();
  const session = useSession();
  const signedInAs = session.status === "signed_in" ? session.email : null;
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (session.status === "loading") return;
    let cancelled = false;
    void viewInquiry(token).then((result) => {
      if (cancelled) return;
      if (result.ok) setLoaded({ status: "ready", view: result.data });
      else if (result.error.code === "token_invalid") setLoaded({ status: "ready", view: { state: "invalid" } });
      else setLoaded({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [token, attempt, session.status, signedInAs]);

  const view = loaded.status === "ready" ? loaded.view : null;
  // His own inquiry, signed in: he reads and answers it in the app (D4 2), also when the link has lapsed.
  const inApp = view && signedInAs && (view.state === "open" || view.state === "expired" || view.state === "revoked") ? view.inquiryId : null;
  useEffect(() => {
    if (inApp) void navigate(href("myInquiry", { id: inApp }), { replace: true });
  }, [inApp, navigate]);

  let state: LinkPageState;
  if (loaded.status === "loading" || inApp) state = { kind: "loading" };
  else if (loaded.status === "failed") state = { kind: "failed", onRetry: () => { setLoaded({ status: "loading" }); setAttempt((n) => n + 1); } };
  else if (view!.state === "open") {
    state = view!.status === "wrong_account" && signedInAs ? { kind: "otherAccount", intendedFor: view!.email, signedInAs, onSwitch: () => void signOut() } : { kind: "open" };
  } else if (view!.state === "expired") state = { kind: "expired", sender: view!.orgName };
  else if (view!.state === "revoked") state = { kind: "revoked", sender: view!.orgName };
  else if (view!.state === "blocked") state = { kind: "blocked" };
  else state = { kind: "invalid" };

  function signIn() {
    rememberReturn(href("linkInquiry", { token }));
    void navigate(href("login"));
  }

  return (
    <LinkPageFrame page="D4" signedInAs={signedInAs}>
      <LinkPage state={state}>
        {!inApp && view?.state === "open" && view.status !== "wrong_account" && isProjectAsk(view.inquiry) && (
          <AskAnswer
            inquiry={view.inquiry}
            ownSets={null}
            action={(choices) => (
              <div data-link-action className="flex flex-col items-start gap-3">
                <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.signInWhy")}</p>
                <Button
                  variant="primary"
                  onClick={() => {
                    keepChoices(view.inquiry.id, choices);
                    signIn();
                  }}
                >
                  {text("askAnswer.signIn")}
                </Button>
              </div>
            )}
          />
        )}
        {!inApp && view?.state === "open" && view.status !== "wrong_account" && !isProjectAsk(view.inquiry) && (
          <LinkAnswers
            inquiry={view.inquiry}
            action={
              <div data-link-action className="flex flex-col items-start gap-3">
                <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("answer.signInWhy")}</p>
                <Button variant="primary" block onClick={signIn}>
                  {text("answer.signIn")}
                </Button>
              </div>
            }
          />
        )}
      </LinkPage>
    </LinkPageFrame>
  );
}

/** Without the account it went to the list only shows; answering is in the app (D4 9). */
function LinkAnswers({ inquiry, action }: { inquiry: MyInquiry; action: React.ReactNode }) {
  return isShiftInquiry(inquiry) ? (
    <ShiftAnswerList inquiry={inquiry} editable={false} onSend={async () => "ok"} action={action} />
  ) : (
    <AnswerList inquiry={inquiry} editable={false} onSend={async () => "ok"} action={action} />
  );
}
