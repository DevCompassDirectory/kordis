// Finding a customer, and his card: modules and users, never the content of a dossier (T01 3, BH-1).
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { type CustomerRow, fetchCustomer, searchCustomers } from "~/core/auth/admin";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, cx, ErrorState, Field, focusRing, Skeleton, TextInput } from "~/core/ui";

const roleKeys = {
  owner: "common.role.owner",
  planner: "common.role.planner",
  project_lead: "common.role.project_lead",
  employee: "common.role.employee",
} as const;

function CustomerCard({ orgId, onBack }: { orgId: string; onBack: () => void }) {
  const text = useText();
  const customer = useQuery({ queryKey: ["adminCustomer", orgId], queryFn: () => fetchCustomer(orgId) });
  const moduleName = (key: string) => (key === "core" ? text("admin.customers.module.core") : key);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button variant="ghost" size="sm" onClick={onBack}>
          {text("admin.customers.back")}
        </Button>
      </div>
      {customer.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void customer.refetch()} />
      ) : !customer.data ? (
        <Skeleton shape="card" />
      ) : (
        <>
          <Card title={customer.data.name}>
            <div className="flex flex-col gap-1 text-[14px] text-text-secondary">
              <p>{[text(`admin.inbox.party.${customer.data.kind}`), customer.data.countryCode, customer.data.registrationNumber].filter(Boolean).join(" · ")}</p>
              <p>{text("admin.customers.since", { date: formatMomentDate(customer.data.createdAt) })}</p>
              {customer.data.canHostProjects && <p>{text("admin.customers.hiring")}</p>}
            </div>
          </Card>
          <Card title={text("admin.customers.modules")}>
            {customer.data.entitlements.length === 0 ? (
              <p className="text-[14px] text-text-secondary">{text("admin.customers.modules.none")}</p>
            ) : (
              <ul className="flex flex-col gap-1 text-[14px] text-text-primary">
                {customer.data.entitlements.map((e) => (
                  <li key={e.moduleKey}>
                    {[moduleName(e.moduleKey), text(`admin.customers.source.${e.source}`), e.validUntil && text("admin.customers.until", { date: formatDay(e.validUntil) })]
                      .filter(Boolean)
                      .join(", ")}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title={text("admin.customers.users")}>
            <ul className="flex flex-col gap-2 text-[14px]">
              {customer.data.members.map((m) => (
                <li key={m.email} className="flex flex-wrap justify-between gap-2">
                  <span className="text-text-primary">
                    {m.firstName} {m.lastName} <span className="text-text-secondary">{m.email}</span>
                  </span>
                  <span className="text-text-secondary">{text(roleKeys[m.role])}</span>
                </li>
              ))}
            </ul>
          </Card>
          <p className="text-[13px] text-text-muted">{text("admin.customers.noContent")}</p>
        </>
      )}
    </div>
  );
}

export function Customers() {
  const text = useText();
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const results = useQuery({ queryKey: ["adminCustomers", asked], queryFn: () => searchCustomers(asked!), enabled: asked !== null });

  if (chosen) return <CustomerCard orgId={chosen} onBack={() => setChosen(null)} />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim().length >= 2) setAsked(query.trim());
  };

  const row = (c: CustomerRow) => (
    <li key={c.orgId}>
      <button
        type="button"
        className={cx("flex w-full flex-col gap-0.5 px-4 py-3 text-left hover:bg-surface-sunken", focusRing)}
        onClick={() => setChosen(c.orgId)}
      >
        <span className="text-[14px] font-medium text-text-primary">{c.name}</span>
        <span className="text-[13px] text-text-secondary">
          {[text(`admin.inbox.party.${c.kind}`), [c.countryCode, c.registrationNumber].filter(Boolean).join(" "), text("admin.customers.members", { count: c.members })].join(" · ")}
        </span>
      </button>
    </li>
  );

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[240px] flex-1">
          <Field label={text("admin.customers.search")} hint={text("admin.customers.searchHint")}>
            <TextInput name="customer-search" value={query} onChange={setQuery} />
          </Field>
        </div>
        <Button type="submit" variant="secondary">
          {text("admin.customers.submit")}
        </Button>
      </form>
      {asked === null ? null : results.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void results.refetch()} />
      ) : !results.data ? (
        <Skeleton shape="row" />
      ) : results.data.length === 0 ? (
        <p className="text-[14px] text-text-secondary">{text("admin.customers.none")}</p>
      ) : (
        <ul className="divide-y divide-border-subtle rounded-md border border-border-subtle bg-surface">{results.data.map(row)}</ul>
      )}
    </div>
  );
}
