// Wie zet je op deze plekken (J12 4): the crew of the supplier for the chosen slots, from crew_candidates. Per crewlid
// his kind, his roles, his certificates against the required ones of the company (Niet gedeeld when he does not
// share) and per chosen shift Kan, Bezet or Onbekend, with a clash mark but never why. Filters Heeft de rol, Kan op
// deze shifts and Certificaten in orde; on name, Kordis puts nobody first. Someone in service is placed directly
// (Inplannen). A zzp'er gets a job with a dossier (P.13b): Uitnodigen opens Persoon inhuren (E6) for the chosen
// slots. A zzp'er who has not accepted his introduction yet cannot be chosen there, so he has no button.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, RoleLabels, ShiftAvailability, useShiftText } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Checkbox, EmptyState, ErrorState, Field, Modal, Select, Skeleton, TextInput } from "~/core/ui";
import { type Candidate, crewSupplyKeys, fetchCandidates, filterCandidates, type RequestDetail, type RequestRole, type WhoFilters } from "~/modules/crew/crewRequests";
import { useCertificateNames } from "./useCertificateNames";

export interface CrewWhoPanelProps {
  open: boolean;
  detail: RequestDetail;
  slotIds: string[];
  /** Vervanger kiezen after a sign-off: all three filters on (J12 6). */
  allFilters?: boolean;
  /** The title and the lines above the list, when it is not the plain choice. */
  heading?: { title: string; body?: string; note?: string };
  ownRoles: Array<{ id: string; name: string }>;
  onLink: (role: RequestRole, ownRoleId: string) => void;
  /** Someone was chosen: in service is Inplannen, a zzp'er is Uitnodigen. */
  onPick: (candidate: Candidate) => void;
  busy?: boolean;
  onClose: () => void;
}

export function CrewWhoPanel({ open, detail, slotIds, allFilters = false, heading, ownRoles, onLink, onPick, busy = false, onClose }: CrewWhoPanelProps) {
  const text = useText();
  const [filters, setFilters] = useState<WhoFilters>({ search: "", role: allFilters, free: allFilters, certificates: allFilters });
  const candidates = useQuery({
    queryKey: crewSupplyKeys.candidates(detail.id, slotIds),
    queryFn: () => fetchCandidates(detail.id, slotIds),
    enabled: open && slotIds.length > 0,
  });
  const chosen = detail.shifts.flatMap((s) => s.slots.filter((x) => slotIds.includes(x.id)).map((x) => ({ shift: s, slot: x })));
  const roles = [...new Set(chosen.map((c) => c.slot.roleId))].map((id) => detail.roles.find((r) => r.roleId === id)).filter((r): r is RequestRole => !!r);
  const unlinked = roles.filter((r) => !r.yourRoleId);
  const all = candidates.data ?? [];
  const shown = filterCandidates(all, filters);
  const set = (patch: Partial<WhoFilters>) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={heading?.title ?? text("crewRequests.who.title")}
      wide
      footer={
        <Button variant="secondary" onClick={onClose}>
          {text("common.close")}
        </Button>
      }
    >
      <div data-who-panel="" className="flex flex-col gap-4">
        {heading?.body && <p className="m-0 text-[15px] leading-6 text-text-secondary">{heading.body}</p>}
        {heading?.note && <p className="m-0 text-[13px] leading-5 text-text-secondary">{heading.note}</p>}
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewRequests.select.count", { count: slotIds.length })}</p>
        {unlinked.map((role) =>
          ownRoles.length > 0 ? (
            <Field key={role.roleId} label={text("crewRequests.who.roleLink", { role: role.name, orgName: detail.clientName })}>
              <Select<string> name={`who-link-${role.roleId}`} value={null} onChange={(id) => onLink(role, id)} options={ownRoles.map((r) => ({ value: r.id, label: r.name }))} />
            </Field>
          ) : null,
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <Field label={text("crewRequests.who.search")}>
            <TextInput name="who-search" value={filters.search} onChange={(search) => set({ search })} />
          </Field>
          <Checkbox name="who-role" checked={filters.role} onChange={(role) => set({ role })}>
            {text("crewRequests.who.filter.role")}
          </Checkbox>
          <Checkbox name="who-free" checked={filters.free} onChange={(free) => set({ free })}>
            {text("crewRequests.who.filter.free")}
          </Checkbox>
          <Checkbox name="who-certificates" checked={filters.certificates} onChange={(certificates) => set({ certificates })}>
            {text("crewRequests.who.filter.certificates")}
          </Checkbox>
        </div>
        <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewRequests.who.order")}</p>
        {candidates.data && all.length > 0 && <WhoAvailable all={all} />}
        {candidates.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void candidates.refetch()} />
        ) : candidates.isPending ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : all.length === 0 ? (
          <EmptyState
            title={text("crewRequests.who.noCrew")}
            action={
              <Button variant="secondary" href={href("crew")}>
                {text("crewRequests.toCrew")}
              </Button>
            }
          />
        ) : shown.length === 0 ? (
          <EmptyState
            title={text("crewRequests.who.filtered", { count: all.length })}
            action={
              <Button variant="secondary" onClick={() => setFilters({ search: "", role: false, free: false, certificates: false })}>
                {text("common.state.filtered.reset")}
              </Button>
            }
          />
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
            {shown.map((c) => (
              <CandidateRow key={c.id} candidate={c} detail={detail} busy={busy} onPick={() => onPick(c)} />
            ))}
          </ul>
        )}
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewRequests.who.employee.note")}</p>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewRequests.who.worker.note", { orgName: detail.clientName })}</p>
      </div>
    </Modal>
  );
}

/** Op de gekozen shifts kunnen {free} van de {total} crewleden met deze rol (J12 4, U.6). */
function WhoAvailable({ all }: { all: Candidate[] }) {
  const text = useText();
  const withRole = all.filter((c) => c.hasRole);
  const free = withRole.filter((c) => c.availability.length > 0 && c.availability.every((a) => a.answer === "can")).length;
  return (
    <p data-who-available="" className="m-0 text-[14px] leading-[22px] text-text-secondary">
      {free > 0 ? text("crewAsk.who.available", { free, total: withRole.length }) : text("crewAsk.who.available.none")}
    </p>
  );
}

function CandidateRow({ candidate: c, detail, busy, onPick }: { candidate: Candidate; detail: RequestDetail; busy: boolean; onPick: () => void }) {
  const text = useText();
  const shiftText = useShiftText();
  const names = useCertificateNames();
  const shifts = new Map(detail.shifts.map((s) => [s.id, s]));
  return (
    <li data-candidate={c.id} data-kind={c.kind} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[15px] font-medium">{c.name}</span>
        {c.preferred && (
          <span data-who-preferred="" className="text-[13px] leading-5 font-medium text-text-primary">
            {text("crewAsk.who.preferred", { orgName: detail.clientName })}
          </span>
        )}
        {c.returned && (
          <span data-who-returned="" className="flex flex-col text-[13px] leading-5 text-text-secondary">
            <span>{text("crewAsk.who.returned", { orgName: detail.clientName })}</span>
            <span>{text("crewAsk.who.returned.note", { name: c.name, orgName: detail.clientName })}</span>
          </span>
        )}
        <span className="text-[13px] leading-5 text-text-secondary">
          {text(c.kind === "employee" ? "crew.kind.employee" : "crew.kind.worker")}
          {c.businessName ? ` · ${c.businessName}` : ""}
        </span>
        <RoleLabels roles={c.roles.map((r) => r.name)} />
        <span className="flex flex-wrap gap-3">
          {!c.certificates.shared ? (
            <CertificateFlag state="not_shared">{text("crewRequests.who.certificates.notShared")}</CertificateFlag>
          ) : c.certificates.missing.length > 0 ? (
            <CertificateFlag state="missing">{text("crewRequests.who.certificates.missing", { certificates: names.list(c.certificates.missing) })}</CertificateFlag>
          ) : (
            <span className="text-[13px] leading-5 text-text-secondary">{text("crewRequests.who.certificates.ok")}</span>
          )}
          {c.certificates.shared && c.certificates.expiring.length > 0 && (
            <CertificateFlag state="expiring">{text("crewRequests.who.certificates.expiring", { certificates: names.list(c.certificates.expiring) })}</CertificateFlag>
          )}
        </span>
        <ShiftAvailability
          shifts={c.availability.map((a) => {
            const s = shifts.get(a.shiftId);
            return {
              shiftId: a.shiftId,
              label: s ? <span className="tabular-nums">{shiftText(s)}</span> : undefined,
              state: a.answer,
              clash: a.clash ? { audience: "planner" as const, ownProject: a.clash.kind === "own_project" ? { id: a.clash.projectId, name: a.clash.projectName } : undefined } : undefined,
            };
          })}
        />
      </div>
      {c.kind === "employee" ? (
        <Button variant="primary" size="sm" loading={busy} onClick={onPick}>
          {text("crewRequests.who.choose.employee")}
        </Button>
      ) : c.invited ? null : (
        <Button variant="primary" size="sm" disabled={busy} onClick={onPick}>
          {text("crewRequests.who.choose.worker")}
        </Button>
      )}
    </li>
  );
}
