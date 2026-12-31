// E1 Startpunt (O.43): what asks for attention today, and how the coming weeks stand, as
// docs/ontwerp/proef/bedrijf/startpunt.html. A band for the project that asks first, Wat op je wacht, four numbers,
// Bezetting beside Komende projecten, and Recent. Each group stays its own query, so a slow or failing group does not
// hold the others up (E1 6). An employee sees only what he signs. Nowhere an outcome or a price (E1 8).
import "~/core/i18n/app";
import "~/core/i18n/start";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router";
import { fetchProfile } from "~/core/auth/account";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { useHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import { useSession } from "~/core/auth/session";
import { errorText } from "~/core/data/functionError";
import { dayOfWeek, formatDay, today, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing, Skeleton } from "~/core/ui";
import { RecentNotifications } from "~/modules/notifications";
import { fetchProjects } from "~/modules/projects";
import { StartBanner, StartOccupancy, StartStats, StartUpcoming } from "~/modules/start/components/StartOverview";
import { StartWaiting } from "~/modules/start/components/StartWaiting";
import { dayPart, type StartGroup, startGroups, type StartRow as Row, useStartFigures, useStartGroup } from "~/modules/start/start";

export default function StartPage() {
  const party = useActiveParty();
  return (
    <div data-page="start">
      {party.status === "ready" ? (
        <Start party={party.party} />
      ) : (
        <PageShell title={null} primaryAction={null}>
          <Skeleton shape="card" />
        </PageShell>
      )}
    </div>
  );
}

function Start({ party }: { party: ActiveParty }) {
  const text = useText();
  const hire = useHireState(party);
  const day = today();
  // An employee only signs (E00): he gets no work lines, so the other groups are not even asked.
  const signsOnly = !hasPermission(party.role, "project.manage", {
    isProjectLead: true,
  });
  const groups: Record<StartGroup, UseQueryResult<Row[]>> = {
    plan: useStartGroup(party.orgId, "plan", !signsOnly),
    doc: useStartGroup(party.orgId, "doc", !signsOnly),
    sign: useStartGroup(party.orgId, "sign"),
    exp: useStartGroup(party.orgId, "exp", !signsOnly),
    other: useStartGroup(party.orgId, "other", !signsOnly),
  };
  const figures = useStartFigures(party.orgId, !signsOnly);
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: userId !== null,
  });
  const f = figures.data;
  // Nothing waits and nothing runs: whether the company ever had a project decides if it is new (Zo begin je). Only for
  // owner and planner, who see every project and may invite to the network. A project lead without a project of his own
  // reads that nothing waits (E1 5).
  const maybeNew = hasPermission(party.role, "network.manage") && !f?.running && startGroups.every((g) => groups[g].isSuccess && groups[g].data.length === 0);
  const projects = useQuery({
    queryKey: ["projects", party.orgId],
    queryFn: () => fetchProjects(party.orgId),
    enabled: maybeNew,
  });

  // Project aanmaken asks the right to hire: after cancelling it stays, disabled, with the reason (E1 5).
  const canCreate = hasPermission(party.role, "project.create", {
    isProjectLead: true,
  });
  const blocked = hire && !hire.canHire ? errorText({ code: "cannot_hire", reason: hire.reason }) : null;
  const create =
    !canCreate || (hire && !hire.canHire && hire.reason === "no_role")
      ? null
      : {
          label: text("start.create"),
          href: href("projectNew"),
          disabled: !hire || !hire.canHire,
          disabledReason: blocked ? text(blocked.key, blocked.values) : undefined,
        };

  let body;
  if (signsOnly) {
    body = <StartWaiting groups={["sign"]} queries={groups} today={day} />;
  } else if (maybeNew && projects.isPending) {
    body = <Skeleton shape="card" />;
  } else if (maybeNew && projects.data?.length === 0) {
    body = <NewCompany canCreate={create !== null && !create.disabled} />;
  } else {
    // The figures load on their own: the list never waits for them.
    const toSign = (groups.sign.data ?? []).filter((row) => row.kind === "sign").length;
    body = (
      <>
        {f && <StartBanner figures={f} />}
        <StartWaiting groups={[...startGroups]} queries={groups} today={day} />
        {f && <StartStats figures={f} toSign={toSign} />}
        {f ? (
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 min-[70rem]:grid-cols-2 min-[70rem]:gap-4">
            <StartOccupancy figures={f} />
            <StartUpcoming figures={f} />
          </div>
        ) : figures.isError ? (
          <p data-figures-failed="" className="m-0 rounded-[14px] border border-border-subtle bg-surface-raised px-4 py-3 text-[13px] leading-5 text-text-secondary">
            {text("start.group.failed")}{" "}
            <Button variant="ghost" size="sm" onClick={() => void figures.refetch()}>
              {text("common.retry")}
            </Button>
          </p>
        ) : (
          figures.isPending && <Skeleton shape="card" />
        )}
        <RecentNotifications orgId={party.orgId} />
      </>
    );
  }

  const firstName = profile.data?.firstName?.trim();
  const hello = text(`start.hello.${dayPart(new Date().getHours())}` as const, {
    name: firstName || party.name,
  });

  return (
    <PageShell eyebrow={`${weekdayName(dayOfWeek(day))} ${formatDay(day)}`} title={hello} pageName={text("app.nav.start")} width="wide" primaryAction={create}>
      <div className="flex flex-col gap-6">
        <CalendarTip />
        {/* A sole trader who hires sees how many free dossiers are left (E1 3). */}
        {hire?.canHire && typeof hire.freeLeft === "number" && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("app.hire.freeLeft", { count: hire.freeLeft })}</p>
        )}
        {signsOnly && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("start.employee")}</p>}
        {body}
      </div>
    </PageShell>
  );
}

/** Empty, a new company: three steps to begin, and a second way in through the network (E1 5). */
function NewCompany({ canCreate }: { canCreate: boolean }) {
  const text = useText();
  const link = cx("rounded-sm font-medium text-interactive hover:text-interactive-hover", focusRing);
  return (
    <section data-state="empty" className="flex min-w-0 flex-col gap-3 rounded-[14px] border border-border-subtle bg-surface-raised p-5">
      <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{text("start.empty.new.title")}</h2>
      <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[14px] leading-[22px]">
        <li>
          {canCreate ? (
            <Link to={href("projectNew")} className={link}>
              {text("start.empty.new.1")}
            </Link>
          ) : (
            text("start.empty.new.1")
          )}
        </li>
        <li>{text("start.empty.new.2")}</li>
        <li>{text("start.empty.new.3")}</li>
      </ol>
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
        <Link to={href("network")} className={link}>
          {text("start.empty.new.alt")}
        </Link>
      </p>
    </section>
  );
}

/** Once, right after accepting an invitation (D1, B.31): link your agenda. Later lets it go for good. */
export function CalendarTip() {
  const text = useText();
  const location = useLocation();
  const navigate = useNavigate();
  const shown = (location.state as { calendarTip?: boolean } | null)?.calendarTip === true;
  if (!shown) return null;
  const later = () => void navigate(location.pathname, { replace: true, state: null });
  return (
    <div data-calendar-tip className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[12px] border border-border-tint bg-surface-tint px-[18px] py-3.5">
      <div className="min-w-0 flex-[1_1_18rem]">
        <p className="m-0 text-[15px] leading-6 font-semibold">{text("start.tip.calendar.title")}</p>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("start.tip.calendar.body")}</p>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={later}
          className={cx(focusRing, "cursor-pointer rounded-sm border-0 bg-transparent p-0 text-[14px] font-medium text-text-secondary hover:text-text-primary")}
        >
          {text("start.tip.calendar.later")}
        </button>
        <Button variant="primary" href={href("settingsCalendar")}>
          {text("start.tip.calendar.action")}
        </Button>
      </div>
    </div>
  );
}
