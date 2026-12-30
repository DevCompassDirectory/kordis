// C4 E-mail bevestigen (step 0.5). Waits for the click in the mail, sends it again, and handles the link
// itself: /e-mail-bevestigen?token_hash=... confirms the address and logs in on the device where it opens.
import "~/core/i18n/auth";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { forgetInvite } from "~/core/auth/registration";
import { resendConfirmation, resendSeconds, startFor, verifyEmailLink } from "~/core/auth/signIn";
import { useSession } from "~/core/auth/session";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing, InlineNotice, Skeleton } from "~/core/ui";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";

type LinkState = "none" | "checking" | "done" | "expired";

/** How long the confirmation stands before the page sends on (C4 5). */
export const doneMilliseconds = 1500;

export default function ConfirmEmailPage() {
  const text = useText();
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const state = location.state as { email?: string; type?: string } | null;
  const email = state?.email?.trim() || null;
  const [tokenHash] = useState(() => new URLSearchParams(location.search).get("token_hash"));
  // A link of a change of address (H1, ARCHITECTUUR 3.42) goes back to Instellingen afterwards.
  const [change] = useState(() => new URLSearchParams(location.search).get("type") === "email_change");
  const [link, setLink] = useState<LinkState>(tokenHash ? "checking" : "none");
  const [waitUntil, setWaitUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    // The token leaves the address bar at once, as on C6.
    if (location.search) window.history.replaceState(window.history.state, "", location.pathname);
    if (tokenHash) void verifyEmailLink(tokenHash, change ? "email_change" : "signup").then((valid) => setLink(valid ? "done" : "expired"));
  }, [location.pathname, location.search, tokenHash, change]);

  // Confirmed: a moment of the confirmation, then on to the start.
  const userId = session.status === "signed_in" ? session.userId : null;
  useEffect(() => {
    if (link !== "done" || !userId) return;
    let cancelled = false;
    if (change) {
      void navigate(href("settings"), { replace: true, state: { emailChanged: true } });
      return;
    }
    forgetInvite();
    const timer = window.setTimeout(() => {
      void startFor(userId).then((to) => {
        if (!cancelled) void navigate(to, { replace: true });
      });
    }, doneMilliseconds);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [link, userId, navigate, change]);

  // Without a link and without an address, there is nothing to wait for: Inloggen tells an unconfirmed
  // address to come here, with the address.
  useEffect(() => {
    if (link === "none" && !email) void navigate(href("login"), { replace: true });
  }, [link, email, navigate]);

  useEffect(() => {
    if (waitUntil === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [waitUntil]);
  const seconds = waitUntil === null ? 0 : Math.max(0, Math.ceil((waitUntil - now) / 1000));

  const resend = async () => {
    if (!email) return;
    setFailed(false);
    const result = await resendConfirmation(email);
    if (result === "failed") return setFailed(true);
    setNow(Date.now());
    setWaitUntil(Date.now() + resendSeconds * 1000);
  };

  if (link === "checking") {
    return (
      <AuthPage page="C4" title={text("auth.confirm.title")}>
        <Skeleton shape="text" count={2} />
      </AuthPage>
    );
  }
  if (link === "done") {
    return (
      <AuthPage page="C4" title={text("auth.confirm.title")}>
        <div role="status" data-confirmed="">
          <InlineNotice title={text("auth.confirm.done")} />
        </div>
      </AuthPage>
    );
  }

  const resendButton = email ? (
    <Button size="lg" variant={link === "expired" ? "primary" : "secondary"} block onClick={resend} disabled={seconds > 0}>
      {text("auth.confirm.resend")}
    </Button>
  ) : (
    <Button size="lg" variant="primary" block href={href("login")}>
      {text("auth.login.submit")}
    </Button>
  );

  return (
    <AuthPage
      page="C4"
      title={text(link === "expired" ? "auth.confirm.expired.title" : "auth.confirm.title")}
      lead={link === "expired" ? text("auth.confirm.expired.body") : email ? text("auth.confirm.body", { email }) : undefined}
    >
      <div className="flex flex-col gap-4">
        {link !== "expired" && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("auth.confirm.tip")}</p>}
        {resendButton}
        {seconds > 0 && (
          <p role="status" className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("auth.confirm.resent", { seconds })}
          </p>
        )}
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
        {email && (
          <Link to={href("registerForm", { type: state?.type === "zzp" ? "zzp" : "bedrijf" })} className={cx(authLink, "self-start", focusRing)}>
            {text("auth.confirm.wrong")}
          </Link>
        )}
      </div>
    </AuthPage>
  );
}
