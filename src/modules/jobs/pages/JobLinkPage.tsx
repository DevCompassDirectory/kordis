// D2 Klus, /klus/:token (D00, D2, ARCHITECTUUR 3.68). Opened from the mail of the invitation, with or
// without an account. The job and its terms stand before the buttons. Accepting and proposing other terms
// need an account of his own business; declining works with the link alone. Who is signed in as the
// person the job is for, reads it in the app on F4. The page reads nothing itself: everything comes from
// get-job-by-token and respond-to-booking.
import "~/core/i18n/jobs";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { keepInvite } from "~/core/auth/registration";
import { rememberReturn } from "~/core/auth/returnTo";
import { signOut, useSession } from "~/core/auth/session";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { LinkPageFrame } from "~/core/layout";
import { DetailLayout, InviteHead } from "~/core/patterns";
import { LinkPage, type LinkPageState, ValidUntil } from "~/core/patterns/link";
import { jobBlock } from "~/modules/jobs/components/block";
import { href } from "~/core/routing/paths";
import { Button, InlineNotice } from "~/core/ui";
import { JobActions } from "~/modules/jobs/components/JobActions";
import { JobAbroad } from "~/modules/jobs/components/JobAbroad";
import { JobRequired } from "~/modules/jobs/components/JobRequired";
import { JobRoles } from "~/modules/jobs/components/JobRoles";
import { JobShifts } from "~/modules/jobs/components/JobShifts";
import { JobShiftTimes } from "~/modules/jobs/components/JobShiftTimes";
import { JobTerms } from "~/modules/jobs/components/JobTerms";
import { JobWhat } from "~/modules/jobs/components/JobWhat";
import { type JobLink, signableShifts, viewJob } from "~/modules/jobs/jobs";

export function meta() {
  return [{ name: "robots", content: "noindex" }];
}

type Loaded = { status: "loading" } | { status: "failed" } | { status: "ready"; view: JobLink };
type Open = Extract<JobLink, { state: "open" }>;

export default function JobLinkPage() {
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
    void viewJob(token).then((result) => {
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
  // The person the job is for, signed in: he reads it in the app (D2 2), also when the link is used.
  const inApp =
    view && signedInAs
      ? view.state === "open" && view.status === "ok"
        ? view.job.id
        : (view.state === "used" || view.state === "revoked") && view.bookingId
          ? view.bookingId
          : null
      : null;
  useEffect(() => {
    if (inApp) void navigate(href("job", { id: inApp }), { replace: true });
  }, [inApp, navigate]);

  const reload = () => {
    setLoaded({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  let state: LinkPageState;
  if (loaded.status === "loading" || inApp) state = { kind: "loading" };
  else if (loaded.status === "failed") state = { kind: "failed", onRetry: reload };
  else if (view!.state === "open") {
    state =
      view!.status === "wrong_account" && signedInAs
        ? { kind: "otherAccount", intendedFor: view!.email, signedInAs, onSwitch: () => void signOut() }
        : { kind: "open" };
  } else if (view!.state === "used") state = { kind: "used", date: formatMomentDate(view!.usedAt), what: text("job.usedWhat"), appHref: signedInAs ? href("jobs") : null };
  else if (view!.state === "revoked") state = { kind: "revoked", sender: view!.inviterName };
  else if (view!.state === "expired") state = { kind: "expired", sender: view!.inviterName };
  else if (view!.state === "blocked") state = { kind: "blocked" };
  else state = { kind: "invalid" };

  return (
    <LinkPageFrame page="D2" signedInAs={signedInAs} wide={!inApp && view?.state === "open" && view.status !== "wrong_account"}>
      <LinkPage state={state}>
        {!inApp && view?.state === "open" && view.status !== "wrong_account" && <JobLink token={token} link={view} signedIn={signedInAs !== null} onReload={() => setAttempt((n) => n + 1)} />}
      </LinkPage>
    </LinkPageFrame>
  );
}

function JobLink({ token, link, signedIn, onReload }: { token: string; link: Open; signedIn: boolean; onReload: () => void }) {
  const text = useText();
  const navigate = useNavigate();
  const [declined, setDeclined] = useState(false);
  const [proposed, setProposed] = useState(false);
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const job = link.job;
  const canAnswer = signedIn && link.status === "ok" && job.state === "sent" && !job.past;

  if (declined) {
    return (
      <div data-job="declined" role="status" className={jobBlock}>
        <InlineNotice title={text("job.declined", { orgName: job.orgName })} />
      </div>
    );
  }

  function signIn() {
    rememberReturn(href("linkJob", { token }));
    void navigate(href("login"));
  }

  // The job is also the way in during the pilot (ARCHITECTUUR 3.65): registering says yes to Kordis.
  function register() {
    keepInvite(token);
    rememberReturn(href("linkJob", { token }));
    void navigate(href("registerForm", { type: "zzp" }));
  }

  // Afmelden for an accepted job is done in his account (F4): with the link there is no session (3.139).
  function signOff() {
    if (signedIn) return void navigate(href("job", { id: job.id }));
    rememberReturn(href("job", { id: job.id }));
    void navigate(href("login"));
  }
  const canSignOff = job.state === "accepted" && !job.past && !job.crewJob && signableShifts(job).length > 0;

  let action;
  if (canSignOff) {
    action = (
      <div data-link-action="sign-off" className="flex flex-col items-start gap-3">
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("job.link.signOff.body")}</p>
        <Button variant="secondary" onClick={signOff}>
          {text("job.link.signOff")}
        </Button>
      </div>
    );
  } else if (job.state !== "sent" || job.past) {
    action = null;
  } else if (!signedIn) {
    action = (
      <div data-link-action className="flex flex-col items-start gap-3">
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("link.account.reason.accept")}</p>
        {link.hasAccount ? (
          <Button variant="primary" block onClick={signIn}>
            {text("job.signIn")}
          </Button>
        ) : (
          <Button variant="primary" block onClick={register}>
            {text("job.register")}
          </Button>
        )}
      </div>
    );
  } else if (link.status === "no_worker_account") {
    action = (
      <div data-link-action className="flex flex-col items-start gap-3">
        <InlineNotice title={text("job.noWorker.title")} body={text("job.noWorker.body")} />
        <Button variant="primary" block onClick={register}>
          {text("job.register")}
        </Button>
      </div>
    );
  } else {
    action = <JobActions job={job} unchecked={unchecked} answer={{ token }} onAccepted={(id) => void navigate(href("job", { id }), { replace: true })} onDeclined={() => setDeclined(true)} onProposed={() => setProposed(true)} />;
  }

  const roleNames = job.roles.map((r) => r.name).join(", ");
  const facts = [text("job.days", { from: formatDay(job.startsOn), to: formatDay(job.endsOn) }), ...(job.city ? [job.city] : [])];
  // The answer stands on the right on a laptop, and under the job on a phone: he ticks his shifts first (D.8, 3.140).
  const answer = (
    <div className="flex flex-col gap-4">
      {action && !proposed && (
        <div className={jobBlock}>
          {job.state === "sent" && <ValidUntil date={formatMomentDate(link.expiresAt ?? job.responseDeadline ?? "")} />}
          {action}
          {!signedIn && job.state === "sent" && !job.past && <JobActions job={job} answer={{ token }} declineOnly onDeclined={() => setDeclined(true)} />}
        </div>
      )}
      <JobWhat job={job} compact />
    </div>
  );
  return (
    <div data-job={job.state} className="flex flex-col gap-4">
      <InviteHead as="h1" from={job.orgName} title={text("job.invite.title", { orgName: job.orgName, projectName: job.projectName })} sub={roleNames || undefined} facts={facts} />
      <p className="m-0 rounded-lg border border-border-subtle bg-surface-raised px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
        {text(job.shifts.length > 0 ? "job.invite.ask.shifts" : "job.invite.ask")}
      </p>
      {job.state === "cancelled" && <InlineNotice title={text("job.cancelled.byOrg", { orgName: job.orgName, date: formatMomentDate(job.cancelledAt ?? "") })} />}
      {job.past && <InlineNotice title={text("job.past")} />}
      {proposed && <InlineNotice title={text("job.propose.sent", { orgName: job.orgName })} />}
      <DetailLayout wide aside={answer}>
        <div className="flex flex-col gap-4">
          <JobShifts
            job={job}
            picking={canAnswer ? { unchecked, setUnchecked } : undefined}
            onChanged={onReload}
            footer={canAnswer ? <JobShiftTimes job={job} onChanged={onReload} inCard /> : undefined}
          />
          <JobTerms job={job} />
          <JobRoles job={job} />
          <JobRequired job={job} />
          {job.abroad && <JobAbroad abroad={job.abroad} orgName={job.orgName} />}
        </div>
      </DetailLayout>
    </div>
  );
}

