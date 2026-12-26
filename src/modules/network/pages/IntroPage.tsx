// D5 Kennismaken, /kennismaking/:token (D00, D5, ARCHITECTUUR 3.64). Two directions on one route: a
// company invites a zzp'er, or a zzp'er invites a company. Accepting needs an account: the zzp'er one of
// his own business, the company an owner or planner. Declining works with the link alone. The terms that
// go along are shown here, and may be accepted with the relation in one go (ARCHITECTUUR 3.66). The page
// reads nothing itself: everything comes from the two functions.
import "~/core/i18n/network";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { writeRemembered } from "~/core/auth/activeParty";
import { keepInvite } from "~/core/auth/registration";
import { rememberReturn } from "~/core/auth/returnTo";
import { signOut, useSession } from "~/core/auth/session";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { LinkPageFrame } from "~/core/layout";
import { TermsSummary } from "~/core/patterns";
import {
  LinkPage,
  type LinkPageState,
  linkTextLink,
  ValidUntil,
} from "~/core/patterns/link";
import { href } from "~/core/routing/paths";
import { Button, Field, InlineNotice, Select } from "~/core/ui";
import { introTerms } from "~/modules/network/agreements";
import {
  acceptConnection,
  declineConnection,
  type IntroViewData,
  viewIntro,
} from "~/modules/network/network";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

type Loaded =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; view: IntroViewData };
type Open = Extract<IntroViewData, { state: "open" }>;

export default function IntroPage() {
  const text = useText();
  const { token = "" } = useParams();
  const session = useSession();
  const signedInAs = session.status === "signed_in" ? session.email : null;
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (session.status === "loading") return;
    let cancelled = false;
    void viewIntro(token).then((result) => {
      if (cancelled) return;
      if (result.ok) setLoaded({ status: "ready", view: result.data });
      else if (result.error.code === "token_invalid")
        setLoaded({ status: "ready", view: { state: "invalid" } });
      else setLoaded({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [token, attempt, session.status, signedInAs]);

  const reload = () => {
    setLoaded({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  const view = loaded.status === "ready" ? loaded.view : null;
  let state: LinkPageState;
  if (loaded.status === "loading") state = { kind: "loading" };
  else if (loaded.status === "failed")
    state = { kind: "failed", onRetry: reload };
  else if (view!.state === "open") {
    state =
      view!.status === "wrong_account" && signedInAs
        ? {
            kind: "otherAccount",
            intendedFor: view!.email,
            signedInAs,
            onSwitch: () => void signOut(),
          }
        : { kind: "open" };
  } else if (view!.state === "used")
    state = {
      kind: "used",
      date: formatMomentDate(view!.usedAt),
      what: text("intro.usedWhat"),
      appHref: signedInAs ? href("start") : null,
    };
  else if (view!.state === "expired")
    state = { kind: "expired", sender: view!.inviterName ?? null };
  else if (view!.state === "revoked")
    state = { kind: "revoked", sender: view!.inviterName ?? null };
  else if (view!.state === "blocked") state = { kind: "blocked" };
  else state = { kind: "invalid" };

  return (
    <LinkPageFrame page="D5" signedInAs={signedInAs}>
      <LinkPage state={state}>
        {view?.state === "open" && view.status !== "wrong_account" && (
          <Intro token={token} intro={view} signedIn={signedInAs !== null} />
        )}
      </LinkPage>
    </LinkPageFrame>
  );
}

function Intro({
  token,
  intro,
  signedIn,
}: {
  token: string;
  intro: Open;
  signedIn: boolean;
}) {
  const text = useText();
  const navigate = useNavigate();
  const [org, setOrg] = useState<string | null>(intro.orgs[0]?.id ?? null);
  const [busy, setBusy] = useState<"accept" | "agree" | "decline" | null>(null);
  const [failed, setFailed] = useState(false);
  const [declined, setDeclined] = useState(false);
  // A company invites a zzp'er: the zzp'er reads it. A zzp'er invites a company: the company reads it.
  const toWorker = intro.side === "hiring_org";
  const offer = introTerms(intro.terms);

  async function accept(agree: boolean) {
    setFailed(false);
    setBusy(agree ? "agree" : "accept");
    const result = await acceptConnection({
      token,
      ...(org ? { orgId: org } : {}),
      ...(agree && offer ? { agreeProposalId: offer.proposalId } : {}),
    });
    setBusy(null);
    if (!result.ok) return setFailed(true);
    if (org) writeRemembered(org);
    void navigate(
      toWorker
        ? href("client", { id: result.data.connectionId })
        : href("networkPerson", { id: result.data.connectionId }),
      { replace: true },
    );
  }

  async function decline() {
    setBusy("decline");
    const result = await declineConnection({ token });
    setBusy(null);
    if (result.ok) setDeclined(true);
    else setFailed(true);
  }

  function signIn() {
    rememberReturn(href("linkIntro", { token }));
    void navigate(href("login"));
  }

  // The invitation is also the way in during the pilot (ARCHITECTUUR 3.65): C3 takes it from this tab,
  // and registering says yes to it.
  function register() {
    keepInvite(token);
    rememberReturn(href("linkIntro", { token }));
    void navigate(href("registerForm", { type: "zzp" }));
  }

  if (declined) {
    return (
      <div data-intro="declined" role="status">
        <InlineNotice title={text("intro.declined")} />
      </div>
    );
  }

  const declineButton = (
    <button
      type="button"
      onClick={() => void decline()}
      disabled={busy !== null}
      className={`${linkTextLink} cursor-pointer border-0 bg-transparent p-0`}
    >
      {text(toWorker ? "intro.decline.worker" : "intro.decline.company")}
    </button>
  );

  let action;
  if (!signedIn) {
    action =
      toWorker && !intro.hasAccount ? (
        <>
          <p className="m-0 text-[15px] leading-6 text-text-secondary">
            {text("intro.register.note")}
          </p>
          <Button variant="primary" block onClick={register}>
            {text("intro.register")}
          </Button>
        </>
      ) : (
        <Button variant="primary" block onClick={signIn}>
          {text("intro.signIn")}
        </Button>
      );
  } else if (intro.status === "no_worker_account") {
    action = (
      <>
        <InlineNotice
          title={text("intro.noWorker.title")}
          body={text("intro.noWorker.body")}
        />
        <Button variant="primary" block onClick={register}>
          {text("intro.register")}
        </Button>
      </>
    );
  } else if (intro.status === "no_company") {
    action = <InlineNotice title={text("intro.noCompany")} />;
  } else if (intro.status === "connected") {
    action = (
      <>
        <InlineNotice title={text("intro.connected")} />
        {intro.connectionId && (
          <Button
            variant="primary"
            block
            onClick={() =>
              void navigate(
                toWorker
                  ? href("client", { id: intro.connectionId! })
                  : href("networkPerson", { id: intro.connectionId! }),
              )
            }
          >
            {text("intro.toRelation")}
          </Button>
        )}
      </>
    );
  } else {
    action = (
      <>
        {intro.orgs.length > 1 && (
          <Field label={text("intro.chooseOrg")}>
            <Select
              name="org"
              value={org}
              onChange={setOrg}
              options={intro.orgs.map((o) => ({ value: o.id, label: o.name }))}
            />
          </Field>
        )}
        {offer ? (
          <>
            <Button
              variant="primary"
              block
              loading={busy === "agree"}
              disabled={busy !== null}
              onClick={() => void accept(true)}
            >
              {text("intro.acceptWithTerms")}
            </Button>
            <Button
              block
              loading={busy === "accept"}
              disabled={busy !== null}
              onClick={() => void accept(false)}
            >
              {text("intro.accept")}
            </Button>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
              {text("intro.acceptNote")}
            </p>
          </>
        ) : (
          <Button
            variant="primary"
            block
            loading={busy === "accept"}
            onClick={() => void accept(false)}
          >
            {text("intro.accept")}
          </Button>
        )}
      </>
    );
  }

  return (
    <div
      data-intro={toWorker ? "worker" : "company"}
      className="flex flex-col gap-5"
    >
      <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">
        {toWorker
          ? text("intro.worker.title", { orgName: intro.orgName })
          : text(offer ? "intro.company.title" : "intro.company.titlePlain", {
              name: intro.inviterName,
            })}
      </h1>
      <div className="flex flex-col gap-2 text-[16px] leading-[26px]">
        {toWorker ? (
          <>
            <p className="m-0">
              {text("intro.worker.by", { name: intro.inviterName })}
            </p>
            <p className="m-0">
              {text("intro.worker.means", { orgName: intro.orgName })}
            </p>
            <p className="m-0 text-text-secondary">
              {text("intro.worker.sees", { orgName: intro.orgName })}
            </p>
          </>
        ) : (
          <>
            <p className="m-0">
              {text("intro.company.by", {
                name: intro.inviterName,
                orgName: intro.orgName,
              })}
            </p>
            <p className="m-0">
              {offer
                ? text("intro.company.means")
                : text("intro.company.meansPlain", { name: intro.inviterName })}
            </p>
            <p className="m-0 text-text-secondary">
              {text("intro.company.what")}
            </p>
          </>
        )}
      </div>
      {offer && (
        <section
          data-intro-terms
          className="flex flex-col gap-3 rounded-[10px] border border-border-subtle p-4"
        >
          <div>
            <h2 className="m-0 text-[17px] leading-6 font-medium">
              {toWorker ? text("intro.worker.terms") : offer.name}
            </h2>
            {toWorker && (
              <p className="m-0 text-[14px] text-text-muted">{offer.name}</p>
            )}
          </div>
          <TermsSummary terms={offer.terms} heading={false} />
        </section>
      )}
      <ValidUntil date={formatMomentDate(intro.expiresAt)} />
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
      <div data-link-action className="flex flex-col items-start gap-4">
        {action}
        {declineButton}
      </div>
    </div>
  );
}
