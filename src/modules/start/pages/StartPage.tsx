// E1 Startpunt (step 2.17, E1, E00): an action list, not a dashboard. Five groups, each its own query, so a
// slow or failing group does not hold the others up (E1 5 and 6). A group without lines is not there. An
// employee sees only what he signs. Nowhere an outcome (E1 8).
import "~/core/i18n/app";
import "~/core/i18n/start";
import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Link } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { useHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import { errorText } from "~/core/data/functionError";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Async, cx, EmptyState, ErrorState, focusRing, List, Skeleton } from "~/core/ui";
import { fetchProjects } from "~/modules/projects";
import { StartRow } from "~/modules/start/components/StartRow";
import { type StartGroup, startGroupKey, type StartRow as Row, useStartGroup } from "~/modules/start/start";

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
  const signsOnly = !hasPermission(party.role, "project.manage", { isProjectLead: true });
  const groups: Record<StartGroup, UseQueryResult<Row[]>> = {
    you: useStartGroup(party.orgId, "you", !signsOnly),
    sign: useStartGroup(party.orgId, "sign"),
    expiring: useStartGroup(party.orgId, "expiring", !signsOnly),
    others: useStartGroup(party.orgId, "others", !signsOnly),
    week: useStartGroup(party.orgId, "week", !signsOnly),
  };
  const shown: StartGroup[] = signsOnly ? ["sign"] : ["you", "sign", "expiring", "others", "week"];
  const work = shown.filter((g) => g !== "week");
  const emptyGroup = (g: StartGroup) => groups[g].isSuccess && groups[g].data.length === 0;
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
  const canCreate = hasPermission(party.role, "project.create", { isProjectLead: true });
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
  if (nothingWaits && weekEmpty && mayStart && (projects.isPending || projects.data?.length === 0)) {
    body = projects.isPending ? <Skeleton shape="card" /> : <NewCompany canCreate={create !== null && !create.disabled} />;
  } else if (nothingWaits) {
    body = (
      <>
        <EmptyState title={text("start.empty.done")} />
        {!weekEmpty && <Group orgId={party.orgId} group="week" query={groups.week} today={day} />}
      </>
    );
  } else {
    body = shown.map((g) => <Group key={g} orgId={party.orgId} group={g} query={groups[g]} today={day} />);
  }

  return (
    <PageShell title={text("start.greeting", { orgName: party.name })} primaryAction={create}>
      <div className="flex flex-col gap-8">
        {/* A sole trader who hires sees how many free dossiers are left (E1 3). */}
        {hire?.canHire && typeof hire.freeLeft === "number" && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("app.hire.freeLeft", { count: hire.freeLeft })}</p>
        )}
        {signsOnly && <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("start.employee")}</p>}
        {body}
      </div>
    </PageShell>
  );
}

/** One group: its own loading and its own failure; without lines it is not there (E1 3, 5). */
function Group({ orgId, group, query, today }: { orgId: string; group: StartGroup; query: UseQueryResult<Row[]>; today: string }) {
  const text = useText();
  const queryClient = useQueryClient();
  const title = text(`start.group.${group}` as const);
  if (query.isError) {
    return (
      <section data-group={group} aria-label={title} className="flex flex-col gap-3">
        <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{title}</h2>
        <ErrorState title={text("start.group.failed")} onRetry={() => void query.refetch()} />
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
        <section data-group={group} aria-label={title} className="flex flex-col gap-3">
          <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{title}</h2>
          <List columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
            {rows.map((row) => (
              <StartRow
                key={rowKey(row)}
                row={row}
                today={today}
                onChanged={() => void queryClient.invalidateQueries({ queryKey: startGroupKey(orgId, group) })}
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
  const link = cx("rounded-sm font-medium text-interactive hover:text-interactive-hover", focusRing);
  return (
    <section data-state="empty" className="flex flex-col gap-3">
      <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{text("start.empty.new.title")}</h2>
      <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-6">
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
      <p className="m-0 text-[15px] leading-6 text-text-secondary">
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
