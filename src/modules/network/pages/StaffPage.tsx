// J6 Netwerk, tab Eigen personeel (ARCHITECTUUR 3.99): the people in service of the company, with their roles,
// a sign for their certificates when they share, their coming shifts and, for the owner alone, the internal
// hourly rate. Opening someone shows his panel on this page, kept in the address (?medewerker=). No dossier, no
// invitation per job: inviting goes to Team en rollen (H3), with the role medewerker chosen.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, EmptyState, ErrorState, Field, InlineNotice, List, Select, Skeleton, TextInput } from "~/core/ui";
import { NetworkTabs } from "~/modules/network/components/NetworkTabs";
import { StaffInvited } from "~/modules/network/components/staff/StaffInvited";
import { StaffPanel } from "~/modules/network/components/staff/StaffPanel";
import { StaffRow, staffColumns } from "~/modules/network/components/staff/StaffRow";
import { fetchStaff, type StaffRow as Row } from "~/modules/network/staff";

export const staffInviteHref = () => `${href("settingsTeam")}?uitnodigen=medewerker`;

export function filterStaff(rows: Row[], filter: { search: string; role: string | null }): Row[] {
  const search = filter.search.trim().toLocaleLowerCase("nl");
  return rows.filter(
    (r) =>
      (search === "" || r.name.toLocaleLowerCase("nl").includes(search)) &&
      (filter.role === null || r.roles.some((x) => x.id === filter.role)),
  );
}

export default function StaffPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const allowed = role !== null && hasPermission(role, "staff.view");
  const staff = useQuery({ queryKey: ["staff", orgId], queryFn: () => fetchStaff(orgId!), enabled: orgId !== null && allowed });
  const [params, setParams] = useSearchParams();
  const open = params.get("medewerker");
  const [filter, setFilter] = useState<{ search: string; role: string | null }>({ search: "", role: null });
  const data = staff.data;
  const members = useMemo(() => data?.members ?? [], [data]);
  const list = useMemo(() => filterStaff(members, filter), [members, filter]);
  const roleChoices = useMemo(() => {
    const seen = new Map<string, string>();
    for (const m of members) for (const r of m.roles) seen.set(r.id, r.name);
    return [...seen].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "nl"));
  }, [members]);
  const owner = role !== null && hasPermission(role, "staff.rate");
  const choose = (id: string | null) => setParams(id ? { medewerker: id } : {}, { replace: true });

  return (
    <div data-page="staff">
      <PageShell
        title={text("network.title")}
        primaryAction={owner && data?.open ? { label: text("staff.invite"), href: staffInviteHref() } : null}
        width="wide"
        tabs={<NetworkTabs />}
      >
        {!allowed ? (
          <EmptyState title={text("staff.title")} body={text("staff.empty.planner")} />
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
          <div className="flex flex-col gap-6">
            <p className="m-0 max-w-[640px] text-[15px] leading-6 text-text-secondary">{text("staff.lead")}</p>
            {!data.open && (
              <InlineNotice
                title={text("staff.closed")}
                action={owner ? <Link to={href("settingsModules")}>{text("staff.closed.link")}</Link> : undefined}
              />
            )}
            {owner && data.open && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("staff.invite.note")}</p>}
            <StaffInvited invitations={data.invitations} owner={owner} />
            {members.length === 0 ? (
              <EmptyState
                title={text("staff.empty.title")}
                body={`${text("staff.empty.body")}${owner ? "" : ` ${text("staff.empty.planner")}`}`}
                action={owner && data.open ? <Link to={staffInviteHref()}>{text("staff.invite")}</Link> : undefined}
              />
            ) : (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-end gap-4">
                    <Field label={text("staff.search")}>
                      <TextInput
                        name="search"
                        autoComplete="off"
                        value={filter.search}
                        onChange={(search) => setFilter({ ...filter, search })}
                      />
                    </Field>
                    {roleChoices.length > 0 && (
                      <Field label={text("staff.filter.role")}>
                        <Select
                          name="role"
                          value={filter.role}
                          onChange={(r) => setFilter({ ...filter, role: r })}
                          options={[
                            { value: null as string | null, label: text("staff.filter.role.all") },
                            ...roleChoices.map((r) => ({ value: r.id as string | null, label: r.name })),
                          ]}
                        />
                      </Field>
                    )}
                  </div>
                  {list.length === 0 ? (
                    <EmptyState
                      title={text("common.state.filtered.title")}
                      action={<Button onClick={() => setFilter({ search: "", role: null })}>{text("common.state.filtered.reset")}</Button>}
                    />
                  ) : (
                    <List
                      columns={staffColumns(owner)}
                      header={[
                        text("staff.col.name"),
                        text("staff.col.roles"),
                        text("staff.col.certificates"),
                        text("staff.col.shifts"),
                        ...(owner ? [text("staff.col.rate")] : []),
                      ]}
                    >
                      {list.map((m) => (
                        <StaffRow key={m.id} row={m} owner={owner} selected={m.id === open} />
                      ))}
                    </List>
                  )}
                  {data.earlier.length > 0 && <StaffInvited.Earlier earlier={data.earlier} />}
                </div>
                {open && orgId && <StaffPanel key={open} memberId={open} orgId={orgId} onClose={() => choose(null)} />}
              </div>
            )}
          </div>
        )}
      </PageShell>
    </div>
  );
}
