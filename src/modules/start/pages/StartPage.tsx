// E1 Startpunt (step 2.17, D.7c): what asks for attention today, and since D.7c the figures with it, as
// docs/ontwerp/proef-startpunt.html. A banner for the place that asks first, four numbers, Bezetting per week,
// Wat op je wacht with the groups together, Komende projecten and Recent. Each group stays its own query, so a
// slow or failing group does not hold the others up (E1 6). An employee sees only what he signs. Nowhere an
// outcome or a price (E1 8).
import "~/core/i18n/app";
import "~/core/i18n/start";
import {
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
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
import { CheckCircle2 } from "lucide-react";
import {
  Async,
  Button,
  cx,
  EmptyState,
  ErrorState,
  focusRing,
  List,
  Skeleton,
} from "~/core/ui";
import { RecentNotifications } from "~/modules/notifications";
import { fetchProjects } from "~/modules/projects";
import {
  StartBanner,
  StartOccupancy,
  StartStats,
  StartUpcoming,
} from "~/modules/start/components/StartOverview";
import { StartWaiting } from "~/modules/start/components/StartWaiting";
import { StartRow } from "~/modules/start/components/StartRow";
import {
  dayPart,
  type StartGroup,
  startGroupKey,
  type StartRow as Row,
  useStartFigures,
  useStartGroup,
} from "~/modules/start/start";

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
    you: useStartGroup(party.orgId, "you", !signsOnly),
    sign: useStartGroup(party.orgId, "sign"),
    expiring: useStartGroup(party.orgId, "expiring", !signsOnly),
    others: useStartGroup(party.orgId, "others", !signsOnly),
    week: useStartGroup(party.orgId, "week", !signsOnly),
  };
  const shown: StartGroup[] = signsOnly
    ? ["sign"]
    : ["you", "sign", "expiring", "others", "week"];
  const figures = useStartFigures(party.orgId, !signsOnly);
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: userId !== null,
  });
  const work = shown.filter((g) => g !== "week");
  const emptyGroup = (g: StartGroup) =>
    groups[g].isSuccess && groups[g].data.length === 0;
  const nothingWaits = work.every(emptyGroup);
  const weekEmpty = signsOnly || emptyGroup("week");
  // Nothing at all: whether the company has a project decides between Zo begin je and Er wacht niets op je.
  // Only for owner and planner, who see every project and may invite to the network (the second way in). A
  // project lead sees only his own projects: with none, the company is not new for that, so he gets Er wacht
  // niets op je (E1 5).
  const mayStart = hasPermission(party.role, "network.manage");
  const projects = useQuery({
    queryKey: ["projects", party.orgId],
    queryFn: () => fetchProjects(party.orgId),
    enabled: mayStart && nothingWaits && weekEmpty,
  });

  // Project aanmaken asks the right to hire: after cancelling it stays, disabled, with the reason (E1 5).
  const canCreate = hasPermission(party.role, "project.create", {
    isProjectLead: true,
  });
  const blocked =
    hire && !hire.canHire
      ? errorText({ code: "cannot_hire", reason: hire.reason })
      : null;
  const create =
    !canCreate || (hire && !hire.canHire && hire.reason === "no_role")
      ? null
      : {
          label: text("start.create"),
          href: href("projectNew"),
          disabled: !hire || !hire.canHire,
          disabledReason: blocked
            ? text(blocked.key, blocked.values)
            : undefined,
        };

  let body;
  if (
    nothingWaits &&
    weekEmpty &&
    mayStart &&
    (projects.isPending || projects.data?.length === 0)
  ) {
    body = projects.isPending ? (
      <Skeleton shape="card" />
    ) : (
      <NewCompany canCreate={create !== null && !create.disabled} />
    );
  } else if (signsOnly) {
    body = nothingWaits ? (
      <div className="rounded-lg border border-border-subtle bg-surface-raised shadow-sm">
        <EmptyState
          icon={<CheckCircle2 className="size-5" />}
          title={text("start.empty.done")}
        />
      </div>
    ) : (
      <Group orgId={party.orgId} group="sign" query={groups.sign} today={day} />
    );
  } else {
    // The figures first, then two columns: Bezetting and Wat op je wacht, Komende projecten and Recent
    // (KORDIS-DESIGN 11.2). On a phone one column. The figures load on their own: the list never waits for them.
    const f = figures.data;
    const toSign = groups.sign.data ? groups.sign.data.length : null;
    body = (
      <>
        {f && <StartBanner figures={f} />}
        {f && <StartStats figures={f} toSign={toSign} />}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
          {f ? (
            <StartOccupancy figures={f} />
          ) : figures.isPending ? (
            <Skeleton shape="card" />
          ) : null}
          <StartWaiting
            orgId={party.orgId}
            groups={["you", "sign", "expiring", "others"]}
            queries={groups}
            today={day}
          />
          {f && <StartUpcoming figures={f} />}
          <RecentNotifications orgId={party.orgId} />
        </div>
      </>
    );
  }

  const firstName = profile.data?.firstName?.trim();
  const hello = text(`start.hello.${dayPart(new Date().getHours())}` as const, {
    name: firstName || party.name,
  });

  return (
    <PageShell
      eyebrow={`${weekdayName(dayOfWeek(day))} ${formatDay(day)}`}
      title={hello}
      pageName={text("app.nav.start")}
      width="wide"
      primaryAction={create}
    >
      <div className="flex flex-col gap-4">
        <CalendarTip />
        {/* A sole trader who hires sees how many free dossiers are left (E1 3). */}
        {hire?.canHire && typeof hire.freeLeft === "number" && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("app.hire.freeLeft", { count: hire.freeLeft })}
          </p>
        )}
        {signsOnly && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("start.employee")}
          </p>
        )}
        {body}
      </div>
    </PageShell>
  );
}

// A group is a card with its heading inside, as Wat op je wacht in the Startpunt of DESIGN 11.2.
const card =
  "flex min-w-0 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm";
const cardHead =
  "flex min-h-11 items-center gap-2 border-b border-border-subtle px-4 py-2";

/** One group: its own loading and its own failure; without lines it is not there (E1 3, 5). */
function Group({
  orgId,
  group,
  query,
  today,
}: {
  orgId: string;
  group: StartGroup;
  query: UseQueryResult<Row[]>;
  today: string;
}) {
  const text = useText();
  const queryClient = useQueryClient();
  const title = text(`start.group.${group}` as const);
  if (query.isError) {
    return (
      <section data-group={group} aria-label={title} className={card}>
        <div className={cardHead}>
          <h2 className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold">
            {title}
          </h2>
        </div>
        <ErrorState
          title={text("start.group.failed")}
          onRetry={() => void query.refetch()}
        />
      </section>
    );
  }
  return (
    <Async
      query={query}
      skeleton={
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      }
      isEmpty={(rows) => rows.length === 0}
      empty={null}
    >
      {(rows) => (
        <section data-group={group} aria-label={title} className={card}>
          <div className={cardHead}>
            <h2 className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold">
              {title}
            </h2>
          </div>
          <List bare columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
            {rows.map((row) => (
              <StartRow
                key={rowKey(row)}
                row={row}
                today={today}
                onChanged={() =>
                  void queryClient.invalidateQueries({
                    queryKey: startGroupKey(orgId, group),
                  })
                }
              />
            ))}
          </List>
        </section>
      )}
    </Async>
  );
}

/** Empty, a new company: three steps to begin, and a second way in through the network (E1 5). */
function NewCompany({ canCreate }: { canCreate: boolean }) {
  const text = useText();
  const link = cx(
    "rounded-sm font-medium text-interactive hover:text-interactive-hover",
    focusRing,
  );
  return (
    <section data-state="empty" className={cx(card, "gap-3 p-5")}>
      <h2 className="m-0 text-[17px] leading-[26px] font-semibold">
        {text("start.empty.new.title")}
      </h2>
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

/** A row's own id, so a row keeps what it showed (a reminder sent) when the list around it changes. */
function rowKey(row: Row): string {
  switch (row.kind) {
    case "agreement":
      return `${row.kind}:${row.connectionId}`;
    case "assign":
    case "inquiryDue":
      return `${row.kind}:${row.inquiryId}`;
    case "sign":
    case "noSignature":
      return `${row.kind}:${row.requestId}`;
    case "project":
      return `${row.kind}:${row.projectId}`;
    case "certificate":
      return `${row.kind}:${row.bookingId}:${row.certificate}`;
    case "abroad":
      return `${row.kind}:${row.bookingId}:${row.item}`;
    default:
      return `${row.kind}:${row.bookingId}`;
  }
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
        <button type="button" onClick={later} className={cx(focusRing, "cursor-pointer rounded-sm border-0 bg-transparent p-0 text-[14px] font-medium text-text-secondary hover:text-text-primary")}>
          {text("start.tip.calendar.later")}
        </button>
        <Button variant="primary" href={href("settingsCalendar")}>
          {text("start.tip.calendar.action")}
        </Button>
      </div>
    </div>
  );
}
