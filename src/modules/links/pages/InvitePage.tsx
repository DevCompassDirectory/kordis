// D1 Uitnodiging accepteren, /uitnodiging/:token (D00, D1, ARCHITECTUUR 3.41). One route for two
// invitations: a colleague joins a company with the role of the invitation; a pilot company goes on to
// C3 to make its account. The page reads nothing itself: everything comes from accept-org-invite.
// In E (O.32, ARCHITECTUUR 3.168): who invites first, then in a light purple box the access in plain words, the
// roles on the work of a medewerker or crewlid, and the action in the bar of the app. Toegang, never rol.
import "~/core/i18n/links";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { fetchMemberships, writeRemembered } from "~/core/auth/activeParty";
import { acceptInvite, declineInvite, type InviteViewData, requestNewInvite, viewInvite } from "~/core/auth/invite";
import { keepInvite } from "~/core/auth/registration";
import { rememberReturn } from "~/core/auth/returnTo";
import { signOut, useSession } from "~/core/auth/session";
import { signInWithPassword } from "~/core/auth/signIn";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { LinkPageFrame, StickyActionBar } from "~/core/layout";
import { type AccountField, type AccountValues, InlineAccountStep, LinkPage, type LinkPageState, linkTextLink, ValidUntil } from "~/core/patterns/link";
import { href } from "~/core/routing/paths";
import { Avatar, Button, InlineNotice, Pill } from "~/core/ui";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

type Loaded = { status: "loading" } | { status: "failed" } | { status: "ready"; view: InviteViewData };
type OrgInvite = Extract<InviteViewData, { state: "open"; purpose: "org_invite" }>;

export default function InvitePage() {
  const text = useText();
  const { token = "" } = useParams();
  const session = useSession();
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void viewInvite(token).then((result) => {
      if (cancelled) return;
      if (result.ok) setLoaded({ status: "ready", view: result.data });
      else if (result.error.code === "token_invalid") setLoaded({ status: "ready", view: { state: "invalid" } });
      else setLoaded({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  const reload = () => {
    setLoaded({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  const signedInAs = session.status === "signed_in" ? session.email : null;
  const state = pageState(loaded, signedInAs, text, token, reload);
  const view = loaded.status === "ready" ? loaded.view : null;

  return (
    <LinkPageFrame page="D1" signedInAs={signedInAs}>
      <LinkPage state={state}>
        {view?.state === "open" && view.purpose === "pilot_invite" && <PilotInvite token={token} expiresAt={view.expiresAt} />}
        {view?.state === "open" && view.purpose === "org_invite" && <MemberInvite token={token} invite={view} />}
      </LinkPage>
    </LinkPageFrame>
  );
}

function pageState(loaded: Loaded, signedInAs: string | null, text: ReturnType<typeof useText>, token: string, reload: () => void): LinkPageState {
  if (loaded.status === "loading") return { kind: "loading" };
  if (loaded.status === "failed") return { kind: "failed", onRetry: reload };
  const view = loaded.view;
  switch (view.state) {
    case "open":
      if (view.purpose === "org_invite" && signedInAs && signedInAs.toLowerCase() !== view.email.toLowerCase()) {
        return { kind: "otherAccount", intendedFor: view.email, signedInAs, onSwitch: () => void signOut() };
      }
      return { kind: "open" };
    case "used":
      return {
        kind: "used",
        date: formatMomentDate(view.usedAt),
        what: text(view.purpose === "pilot_invite" ? "invite.pilot.usedWhat" : "invite.member.usedWhat"),
        appHref: signedInAs ? href("start") : null,
      };
    case "expired":
      return {
        kind: "expired",
        sender: view.purpose === "org_invite" ? (view.inviterName ?? null) : null,
        onRequest: async () => (await requestNewInvite(token)).ok,
      };
    case "revoked":
      return { kind: "revoked", sender: view.purpose === "org_invite" ? (view.inviterName ?? null) : null };
    case "blocked":
      return { kind: "blocked" };
    default:
      return { kind: "invalid" };
  }
}

function PilotInvite({ token, expiresAt }: { token: string; expiresAt: string }) {
  const text = useText();
  const navigate = useNavigate();
  return (
    <div data-invite="pilot" className="flex flex-col gap-5">
      <title>{text("link.meta.title", { page: text("invite.pilot.title") })}</title>
      <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{text("invite.pilot.title")}</h1>
      <ul className="m-0 flex list-disc flex-col gap-2 rounded-[12px] border border-border-tint bg-surface-tint py-4 pr-[18px] pl-9 text-[16px] leading-[26px]">
        <li>{text("invite.pilot.1")}</li>
        <li>{text("invite.pilot.2")}</li>
        <li>{text("invite.pilot.3")}</li>
      </ul>
      <ValidUntil date={formatMomentDate(expiresAt)} />
      <StickyActionBar summary={{ strong: text("invite.pilot.summary") }} wide="static">
        <div data-link-action className="contents">
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              // The token goes to C3 in this tab only, never in an address (D00 5).
              keepInvite(token);
              void navigate(href("registerForm", { type: "bedrijf" }));
            }}
          >
            {text("invite.pilot.submit")}
          </Button>
        </div>
      </StickyActionBar>
    </div>
  );
}

function MemberInvite({ token, invite }: { token: string; invite: OrgInvite }) {
  const text = useText();
  const navigate = useNavigate();
  const session = useSession();
  const signedIn = session.status === "signed_in" ? session.userId : null;
  const [step, setStep] = useState<"view" | "account" | "declined">("view");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasAccount, setHasAccount] = useState(invite.hasAccount);
  const [elsewhere, setElsewhere] = useState<{ other: boolean; ownBusiness: boolean }>({ other: false, ownBusiness: false });

  // Someone with an account already sees that he will work for two companies (D1 5).
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    void fetchMemberships(signedIn)
      .then((memberships) => {
        if (cancelled) return;
        setElsewhere({ other: memberships.length > 0, ownBusiness: memberships.some((m) => m.kind === "sole_trader") });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  const done = (orgId: string) => {
    writeRemembered(orgId);
    // The Startpunt shows the tip to link the agenda once (B.31).
    void navigate(href("start"), { replace: true, state: { calendarTip: true } });
  };

  const accept = async () => {
    setFailed(false);
    if (!signedIn) {
      if (hasAccount) {
        rememberReturn(href("linkInvite", { token }));
        void navigate(href("login"));
      } else setStep("account");
      return;
    }
    setBusy(true);
    const result = await acceptInvite(token);
    setBusy(false);
    if (result.ok) return done(result.data.orgId);
    setFailed(true);
  };

  const createAccount = async (values: AccountValues) => {
    const result = await acceptInvite(token, values);
    if (!result.ok) {
      const { code, field, reason } = result.error;
      if (code === "conflict" && reason === "has_account") {
        setHasAccount(true);
        setStep("view");
        return null;
      }
      if (code === "invalid_input" && (field === "firstName" || field === "lastName" || field === "password"))
        return { field: field as AccountField, weak: reason === "weak" };
      return { failed: true };
    }
    const signIn = await signInWithPassword(invite.email, values.password);
    if (!signIn.ok) return { failed: true };
    done(result.data.orgId);
    return null;
  };

  const decline = async () => {
    setBusy(true);
    const result = await declineInvite(token);
    setBusy(false);
    if (result.ok) setStep("declined");
    else setFailed(true);
  };

  const access = text(`common.role.${invite.role}`);
  const workRoles = invite.workRoles ?? [];

  if (step === "declined") {
    return (
      <div data-invite="declined" role="status">
        <InlineNotice title={text("invite.member.declined", { inviter: invite.inviterName })} />
      </div>
    );
  }

  return (
    <div data-invite="member" className="flex flex-col gap-5">
      <title>{text("link.meta.title", { page: text("invite.member.title", { inviter: invite.inviterName, orgName: invite.orgName }) })}</title>
      <div className="flex items-start gap-3.5">
        <Avatar name={invite.inviterName} size="lg" />
        <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">
          {text("invite.member.title", { inviter: invite.inviterName, orgName: invite.orgName })}
        </h1>
      </div>
      <div data-invite-access className="flex flex-col gap-3 rounded-[12px] border border-border-tint bg-surface-tint px-[18px] py-4">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-[17px] leading-[27px] font-medium">{text("invite.member.access", { access })}</p>
          <p className="m-0 text-[15px] leading-6 text-text-secondary">{text(`invite.access.${invite.role}`, { orgName: invite.orgName })}</p>
        </div>
        {invite.role === "crew" && (
          <div className="flex flex-col gap-1">
            <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("invite.member.crew", { orgName: invite.orgName })}</p>
            <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("invite.member.crew.other", { orgName: invite.orgName })}</p>
            <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("invite.member.crew.passport")}</p>
          </div>
        )}
      </div>
      {workRoles.length > 0 && (
        <div data-invite-roles className="flex flex-col gap-2">
          <p className="m-0 text-[13.5px] leading-5 font-semibold">{text("invite.member.workRoles")}</p>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {workRoles.map((name) => (
              <li key={name}>
                <Pill tone="brand">{name}</Pill>
              </li>
            ))}
          </ul>
        </div>
      )}
      {elsewhere.other && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("invite.member.secondOrg")}</p>}
      {elsewhere.ownBusiness && (
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("invite.member.ownBusiness", { orgName: invite.orgName })}</p>
      )}
      <ValidUntil date={formatMomentDate(invite.expiresAt)} />
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
      {step === "account" ? (
        <InlineAccountStep email={invite.email} reason="accept" loginHref={href("login")} onSubmit={createAccount} />
      ) : (
        <StickyActionBar summary={{ strong: text("invite.member.summary", { access, orgName: invite.orgName }) }} wide="static">
          <div data-link-action className="contents">
            <button type="button" onClick={() => void decline()} disabled={busy} className={`${linkTextLink} cursor-pointer border-0 bg-transparent p-0`}>
              {text("invite.member.decline")}
            </button>
            <Button variant="primary" size="lg" loading={busy} onClick={() => void accept()}>
              {text("invite.member.accept")}
            </Button>
          </div>
        </StickyActionBar>
      )}
    </div>
  );
}
