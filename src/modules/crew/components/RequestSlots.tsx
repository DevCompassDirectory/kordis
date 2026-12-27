// Wat er gevraagd is (J12 5): the roles of the company with their required certificates and which role of the
// supplier goes with each, then per day the shifts with their slots. A slot has the words of Inhuur plus what only the
// supplier sees: in service or zzp'er, Niet te leveren, a missing certificate, a clash (never why someone is busy).
// Open slots can be chosen: one slot, all slots of a role on a day, or the same slot on all days. A slot with someone
// on it has Vervangen and Niet te leveren; for a zzp'er (P.13b) that takes the shift off his job.
import { formatShortDay } from "~/core/i18n/format";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, ClashMark, useShiftText } from "~/core/patterns";
import { Button, Card, Checkbox, Dropdown, Select } from "~/core/ui";
import { fillable, replaceable, type RequestDetail, type RequestRole, type RequestShift, type RequestSlot } from "~/modules/crew/crewRequests";
import { PreferredSlot } from "./PreferredSlot";
import { useCertificateNames } from "./useCertificateNames";

export interface RequestSlotsProps {
  detail: RequestDetail;
  /** The roles of the supplier (Onze rollen), for the link with a role of the company. */
  ownRoles: Array<{ id: string; name: string }>;
  selected: ReadonlySet<string>;
  onSelect: (slotIds: string[], on: boolean) => void;
  onLink: (role: RequestRole, ownRoleId: string) => void;
  onReplace: (shift: RequestShift, slot: RequestSlot) => void;
  onUnavailable: (slotIds: string[]) => void;
  /** Bevestigen on a preference of the company (U.6). */
  onConfirmPreferred: (shift: RequestShift, slot: RequestSlot) => void;
  /** Iemand anders: the panel Wie for that place, the preference marked. */
  onOther: (slot: RequestSlot) => void;
}

/** The word of a slot for the supplier (J12 5). */
export function slotWord(slot: RequestSlot, text: (key: TextKey, values?: Record<string, string | number>) => string): string {
  if (slot.state === "unavailable") return text("crewRequests.slot.unavailable");
  if (slot.companyState === "signed_off") return text("status.slot.signed_off");
  if (slot.state === "open") return text("status.slot.open");
  if (slot.state === "worker") {
    if (slot.workerState === "awaiting_times") return text("status.slot.awaiting_times");
    return slot.bookingState === "declined" ? text("status.step.declined") : slot.bookingState === "sent" ? text("status.slot.invited") : text("crew.kind.worker");
  }
  if (slot.companyState === "crew_change") return text("status.slot.crew_change");
  return text("crew.kind.employee");
}

export function RequestSlots({ detail, ownRoles, selected, onSelect, onLink, onReplace, onUnavailable, onConfirmPreferred, onOther }: RequestSlotsProps) {
  const text = useText();
  const shiftText = useShiftText();
  const certificates = useCertificateNames();
  const roleOf = new Map(detail.roles.map((r) => [r.roleId, r]));
  const days = [...new Set(detail.shifts.filter((s) => !s.removed).map((s) => s.day))].sort();
  const slotsOf = (shift: RequestShift) => shift.slots.filter((s) => s.state !== "withdrawn");
  // The same slot on all days: the slot with the same role and the same place in its shift, on every shift of that name.
  const sameOnAllDays = (shift: RequestShift, slot: RequestSlot) => {
    const place = slotsOf(shift).filter((s) => s.roleId === slot.roleId).indexOf(slot);
    return detail.shifts
      .filter((s) => s.name === shift.name && !s.removed)
      .map((s) => slotsOf(s).filter((x) => x.roleId === slot.roleId)[place])
      .filter((x): x is RequestSlot => !!x)
      .filter((x) => {
        const s = detail.shifts.find((sh) => sh.slots.includes(x))!;
        return fillable(detail, s, x);
      })
      .map((x) => x.id);
  };

  return (
    <section aria-labelledby="request-days" className="flex flex-col gap-5">
      <h2 id="request-days" className="m-0 text-[18px] leading-7 font-semibold">
        {text("crewRequests.detail.days.title")}
      </h2>
      <Card>
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {detail.roles.map((role) => {
            const count = detail.shifts.filter((s) => !s.removed).flatMap((s) => slotsOf(s)).filter((s) => s.roleId === role.roleId).length;
            const yours = ownRoles.find((r) => r.id === role.yourRoleId);
            return (
              <li key={role.roleId} data-request-role={role.roleId} className="flex flex-col gap-1.5">
                <span className="text-[15px] font-medium">{text("crewRequests.detail.role.slots", { role: role.name, count })}</span>
                <span className="text-[13px] leading-5 text-text-secondary">
                  {role.certificates.length > 0
                    ? text("crewRequests.detail.role.certificates", { certificates: certificates.list(role.certificates) })
                    : text("crewRequests.detail.role.certificates.none")}
                </span>
                {yours && role.linked ? (
                  <span className="text-[13px] leading-5 text-text-secondary">{text("crewRequests.detail.role.yours", { role: yours.name })}</span>
                ) : (
                  <div className="flex max-w-[360px] flex-col gap-1">
                    <span className="text-[13px] leading-5 text-text-secondary">
                      {yours ? text("crewRequests.detail.role.yours", { role: yours.name }) : text("crewRequests.detail.role.yours.choose")}
                    </span>
                    {ownRoles.length > 0 && detail.open && (
                      <label className="flex flex-col gap-1 text-[13px] leading-5">
                        <span className="sr-only">{text("crewRequests.detail.role.yours.label", { role: role.name })}</span>
                        <Select<string>
                          name={`link-${role.roleId}`}
                          value={yours?.id ?? null}
                          onChange={(id) => onLink(role, id)}
                          options={ownRoles.map((r) => ({ value: r.id, label: r.name }))}
                        />
                      </label>
                    )}
                    <span className="text-[13px] leading-5 text-text-muted">{text("crewRequests.detail.role.yours.note", { orgName: detail.clientName })}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      {days.map((day) => (
        <div key={day} data-request-day={day} className="flex flex-col gap-3">
          <h3 className="m-0 text-[15px] leading-[22px] font-semibold">{formatShortDay(day)}</h3>
          {detail.shifts
            .filter((s) => s.day === day && !s.removed)
            .map((shift) => (
              <Card key={shift.id}>
                <div data-request-shift={shift.id} className="flex flex-col gap-3">
                  <span className="text-[14px] leading-[22px] font-medium tabular-nums">{shiftText(shift)}</span>
                  {shift.started && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewRequests.slot.started")}</p>}
                  {[...new Set(slotsOf(shift).map((s) => s.roleId))].map((roleId) => {
                    const role = roleOf.get(roleId);
                    const slots = slotsOf(shift).filter((s) => s.roleId === roleId);
                    const open = slots.filter((s) => fillable(detail, shift, s)).map((s) => s.id);
                    const crew = shift.available.find((a) => a.roleId === roleId);
                    return (
                      <div key={roleId} className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex flex-col">
                            <span className="text-[13px] leading-5 font-medium text-text-secondary">{role?.name}</span>
                            {crew && open.length > 0 && (
                              <span data-crew-available={`${crew.free}/${crew.total}`} className="text-[13px] leading-5 text-text-muted">
                                {crew.free > 0 ? text("crewAsk.line.available", { free: crew.free, total: crew.total }) : text("crewAsk.line.available.none")}
                              </span>
                            )}
                          </span>
                          {open.length > 1 && (
                            <Button variant="ghost" size="sm" onClick={() => onSelect(open, true)}>
                              {text("crewRequests.select.role", { role: role?.name ?? "" })}
                            </Button>
                          )}
                        </div>
                        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
                          {slots.map((slot) => (
                            <SlotItem
                              key={slot.id}
                              detail={detail}
                              shift={shift}
                              slot={slot}
                              selected={selected.has(slot.id)}
                              onSelect={onSelect}
                              allDays={sameOnAllDays(shift, slot)}
                              onReplace={() => onReplace(shift, slot)}
                              onUnavailable={() => onUnavailable([slot.id])}
                              onConfirmPreferred={() => onConfirmPreferred(shift, slot)}
                              onOther={() => onOther(slot)}
                            />
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
        </div>
      ))}
    </section>
  );
}

function SlotItem({
  detail,
  shift,
  slot,
  selected,
  onSelect,
  allDays,
  onReplace,
  onUnavailable,
  onConfirmPreferred,
  onOther,
}: {
  detail: RequestDetail;
  shift: RequestShift;
  slot: RequestSlot;
  selected: boolean;
  onSelect: (slotIds: string[], on: boolean) => void;
  allDays: string[];
  onReplace: () => void;
  onUnavailable: () => void;
  onConfirmPreferred: () => void;
  onOther: () => void;
}) {
  const text = useText();
  const canFill = fillable(detail, shift, slot);
  const word = slotWord(slot, text);
  return (
    <li data-slot={slot.id} data-slot-state={slot.state} className="flex flex-col gap-2 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          {canFill ? (
            <Checkbox name={`slot-${slot.id}`} checked={selected} onChange={(on) => onSelect([slot.id], on)}>
              {word}
            </Checkbox>
          ) : (
            <span className="text-[14px] leading-[22px]">
              {slot.name ? <span className="font-medium">{slot.name}</span> : null}
              {slot.name ? " · " : null}
              <span className="text-text-secondary">{word}</span>
            </span>
          )}
          {slot.companyState === "signed_off" && <span className="text-[13px] leading-5 text-text-secondary">{text("crewRequests.slot.signedOff.note")}</span>}
          {slot.state === "unavailable" && slot.message && <span className="text-[13px] leading-5 text-text-secondary">{slot.message}</span>}
          {slot.state === "open" && slot.lastReason === "returned" && slot.returnedName && (
            <span data-returned="" className="text-[13px] leading-5 text-text-secondary">
              {text("crewAsk.returned.title", { orgName: detail.clientName, name: slot.returnedName })}
              {slot.returnNote ? `: ${slot.returnNote}` : ""}
            </span>
          )}
          {slot.state === "open" && slot.lastName && slot.lastReason !== "returned" && <span className="text-[13px] leading-5 text-text-secondary">{text("crewRequests.slot.notTaken", { name: slot.lastName })}</span>}
          <span className="flex flex-wrap gap-3">
            {slot.missing === true && <CertificateFlag state="missing">{text("status.slot.missing")}</CertificateFlag>}
            {slot.clash && <ClashMark audience="planner" ownProject={slot.clash.kind === "own_project" ? { id: slot.clash.projectId, name: slot.clash.projectName } : undefined} />}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canFill && allDays.length > 1 && (
            <Button variant="ghost" onClick={() => onSelect(allDays, true)}>
              {text("crewRequests.select.allDays")}
            </Button>
          )}
          {replaceable(detail, shift, slot) && (
            <Dropdown
              align="end"
              trigger={<span>{text("crewRequests.slot.menu")}</span>}
              items={[
                { label: text("crewRequests.replace"), onSelect: onReplace },
                { label: text("crewRequests.unavailable.action"), onSelect: onUnavailable },
              ]}
            />
          )}
        </div>
      </div>
      {slot.state === "open" && slot.preferred && (
        <PreferredSlot orgName={detail.clientName} preferred={slot.preferred} canFill={canFill} onConfirm={onConfirmPreferred} onOther={onOther} />
      )}
    </li>
  );
}
