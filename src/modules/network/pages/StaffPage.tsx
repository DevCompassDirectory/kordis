// J6 Netwerk, tab Eigen personeel (ARCHITECTUUR 3.99): the people in service of the company, with their roles,
// a sign for their certificates when they share, their coming shifts and, for the owner alone, the internal
// hourly rate. Opening someone shows his panel over the list, a SidePanel kept in the address (?medewerker=). The
// search and the role filter stand in a FilterBar and live in the address too (COMPONENTS 4.12). No dossier, no
// invitation per job: inviting goes to Team en rollen (H3), with the role medewerker chosen.
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilterBar, FilteredEmpty } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { useListParams } from "~/core/routing/useListParams";
import {
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  List,
  Skeleton,
} from "~/core/ui";
import { NetworkTabs } from "~/modules/network/components/NetworkTabs";
import { StaffInvited } from "~/modules/network/components/staff/StaffInvited";
import { StaffPanel } from "~/modules/network/components/staff/StaffPanel";
import {
  StaffRow,
  staffColumns,
  staffHeader,
} from "~/modules/network/components/staff/StaffRow";
import { fetchStaff, type StaffRow as Row } from "~/modules/network/staff";

export const staffInviteHref = () =>
  `${href("settingsTeam")}?uitnodigen=medewerker`;

export function filterStaff(
  rows: Row[],
  filter: { search: string; role: string | null },
): Row[] {
  const search = filter.search.trim().toLocaleLowerCase("nl");
  return rows.filter(
    (r) =>
      (search === "" || r.name.toLocaleLowerCase("nl").includes(search)) &&
      (filter.role === null || r.roles.some((x) => x.id === filter.role)),
  );
}

/** The filter in the address: ?rol=. The search is ?zoek=. */
const paramDefs = [{ key: "rol", kind: "select" }] as const;

export default function StaffPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const allowed = role !== null && hasPermission(role, "staff.view");
  const staff = useQuery({
    queryKey: ["staff", orgId],
    queryFn: () => fetchStaff(orgId!),
    enabled: orgId !== null && allowed,
  });
  const [params, setParams] = useSearchParams();
  const open = params.get("medewerker");
  const list_ = useListParams(paramDefs);
  const filter = { search: list_.search, role: list_.values.rol ?? null };
  const data = staff.data;
  const members = useMemo(() => data?.members ?? [], [data]);
  const list = filterStaff(members, filter);
  const roleChoices = useMemo(() => {
    const seen = new Map<string, string>();
    for (const m of members) for (const r of m.roles) seen.set(r.id, r.name);
    return [...seen]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  }, [members]);
  const owner = role !== null && hasPermission(role, "staff.rate");
  // Closing the panel keeps the search and the filter.
  const choose = (id: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id) next.set("medewerker", id);
        else next.delete("medewerker");
        return next;
      },
      { replace: true },
    );
  const openName = members.find((m) => m.id === open)?.name ?? "";
  const rowLink = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("medewerker", id);
    return `${href("networkStaff")}?${next.toString()}`;
  };

  return (
    <div data-page="staff">
      <PageShell
        title={text("network.title")}
        primaryAction={
          owner && data?.open
            ? { label: text("staff.invite"), href: staffInviteHref() }
            : null
        }
        width="wide"
        tabs={<NetworkTabs />}
        notice={
          data && !data.open ? (
            <InlineNotice
              title={text("staff.closed")}
              action={
                owner ? (
                  <Link to={href("settingsModules")}>
                    {text("staff.closed.link")}
                  </Link>
                ) : undefined
              }
            />
          ) : undefined
        }
      >
        {!allowed ? (
          <Card>
            <EmptyState
              title={text("staff.title")}
              body={text("staff.empty.planner")}
            />
          </Card>
        ) : staff.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void staff.refetch()}
          />
        ) : !data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex max-w-[640px] flex-col gap-1">
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {text("staff.lead")}
              </p>
              {owner && data.open && (
                <p className="m-0 text-[13px] leading-5 text-text-muted">
                  {text("staff.invite.note")}
                </p>
              )}
            </div>
            <StaffInvited invitations={data.invitations} owner={owner} />
            {members.length === 0 ? (
              <Card>
                <EmptyState
                  title={text("staff.empty.title")}
                  body={`${text("staff.empty.body")}${owner ? "" : ` ${text("staff.empty.planner")}`}`}
                />
              </Card>
            ) : (
              <>
                <FilterBar
                  searchLabel={text("staff.search")}
                  search={list_.search}
                  onSearch={list_.setSearch}
                  filters={
                    roleChoices.length > 0
                      ? [
                          {
                            key: "rol",
                            kind: "select",
                            label: text("staff.filter.role"),
                            allLabel: text("staff.filter.role.all"),
                            options: roleChoices.map((r) => ({
                              value: r.id,
                              label: r.name,
                            })),
                          },
                        ]
                      : []
                  }
                  values={list_.values}
                  onChange={list_.set}
                  onReset={list_.reset}
                />
                {list.length === 0 ? (
                  <Card>
                    <FilteredEmpty onReset={list_.reset} />
                  </Card>
                ) : (
                  <List
                    columns={staffColumns(owner)}
                    header={staffHeader(owner, text)}
                    stackBelow="lg"
                  >
                    {list.map((m) => (
                      <StaffRow
                        key={m.id}
                        row={m}
                        owner={owner}
                        selected={m.id === open}
                        link={rowLink(m.id)}
                      />
                    ))}
                  </List>
                )}
              </>
            )}
            {data.earlier.length > 0 && (
              <StaffInvited.Earlier earlier={data.earlier} />
            )}
          </div>
        )}
      </PageShell>
      {open && orgId && allowed && (
        <StaffPanel
          key={open}
          memberId={open}
          orgId={orgId}
          name={openName}
          onClose={() => choose(null)}
        />
      )}
    </div>
  );
}
