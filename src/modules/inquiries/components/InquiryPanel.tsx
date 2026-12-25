// The panel Uitvraag in Inhuur (E14 11, J2 4, ARCHITECTUUR 3.104): E14 for a project with shifts. The places chosen
// in Inhuur are already lines (a shift or a day, a role and how many); more lines of this project and of other
// projects with shifts can be picked per day. Then the same blocks as E14: to whom, and sending. A concept is saved
// through save_shift_inquiry_draft and waits in Inhuur at Wat op je wacht; sending saves first and then goes through
// send-inquiry. A project lead only adds projects he leads, and does not see the standing agreements (E00).
import "~/core/i18n/inquiries";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { errorText } from "~/core/data/functionError";
import { formatDay, formatShortDay, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { ShiftLine, useShiftText } from "~/core/patterns";
import { Accordion, AccordionItem, Button, Card, Checkbox, ErrorState, Field, Modal, NumberInput, Skeleton, useToast } from "~/core/ui";
import { InquirySendBlock } from "~/modules/inquiries/components/InquirySendBlock";
import { WhoBlock } from "~/modules/inquiries/components/WhoBlock";
import {
  type AskLine,
  askedLineDays,
  checkShiftDraft,
  contextProjects,
  type DraftField,
  emptyShiftDraft,
  fetchDraft,
  fetchShiftContext,
  findShift,
  joinLines,
  lineNeed,
  linesFromSlots,
  reachedShiftPeople,
  saveShiftDraft,
  sendInquiry,
  type ShiftContext,
  type ShiftDraftForm,
  shiftFormFromDraft,
  type ShiftProject,
} from "~/modules/inquiries/inquiries";

const errorKey: Record<DraftField, TextKey> = {
  title: "inquiry.new.error.title",
  message: "inquiry.new.error.message",
  deadline: "inquiry.new.error.deadline",
  items: "inquiry.new.error.items.shifts",
  who: "inquiry.new.error.who",
};

export interface InquiryPanelProps {
  open: boolean;
  /** The project of Inhuur: its lines come first. */
  projectId: string;
  /** The places chosen in Inhuur, one per place. */
  slots?: Array<{ shiftId: string; roleId: string }>;
  /** A concept to go on with (team.waiting.inquiryDraft). */
  inquiryId?: string | null;
  /** People who came along, such as ?verbinding= from E10 or E12. */
  connections?: string[];
  /** He is the project lead here: he adds only projects he leads (inquiry.new.other.lead). */
  lead?: boolean;
  onClose: () => void;
  /** Saved as a concept: it waits in Inhuur. */
  onSaved: (inquiryId: string) => void;
  /** Sent: the places stand on Uitgevraagd. */
  onSent: (inquiryId: string) => void;
}

export function InquiryPanel({ open, projectId, slots = [], inquiryId = null, connections = [], lead = false, onClose, onSaved, onSent }: InquiryPanelProps) {
  const text = useText();
  const party = useActiveParty();
  const context = useQuery({ queryKey: ["inquiryShiftContext", projectId], queryFn: () => fetchShiftContext(projectId), enabled: open });
  const draft = useQuery({ queryKey: ["inquiryDraft", inquiryId], queryFn: () => fetchDraft(inquiryId!), enabled: open && inquiryId !== null });
  const title = inquiryId ? text("inquiry.new.edit") : text("inquiry.new.title");

  let body;
  if (context.isError || draft.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void context.refetch()} />;
  } else if (context.isPending || (inquiryId !== null && draft.isPending) || party.status !== "ready") {
    body = <Skeleton shape="card" />;
  } else if (!context.data || (inquiryId !== null && (!draft.data || !draft.data.perShift))) {
    body = <ErrorState title={text("common.error.notFound")} />;
  } else {
    body = (
      <PanelEditor
        key={inquiryId ?? "new"}
        party={party.party}
        context={context.data}
        inquiryId={inquiryId}
        initial={draft.data ? shiftFormFromDraft(draft.data) : null}
        slots={slots}
        connections={connections}
        lead={lead}
        onSaved={onSaved}
        onSent={onSent}
      />
    );
  }
  return (
    <Modal open={open} onClose={onClose} title={title} wide>
      {body}
    </Modal>
  );
}

function PanelEditor({
  party,
  context,
  inquiryId,
  initial,
  slots,
  connections,
  lead,
  onSaved,
  onSent,
}: {
  party: ActiveParty;
  context: ShiftContext;
  inquiryId: string | null;
  initial: ShiftDraftForm | null;
  slots: Array<{ shiftId: string; roleId: string }>;
  connections: string[];
  lead: boolean;
  onSaved: (inquiryId: string) => void;
  onSent: (inquiryId: string) => void;
}) {
  const text = useText();
  const toast = useToast();
  const hire = useHireState(party);
  const [form, setForm] = useState<ShiftDraftForm>(() => {
    if (initial) return initial;
    const start = emptyShiftDraft(context.feedbackDays, linesFromSlots(context, slots));
    return { ...start, connections: connections.filter((c) => context.people.some((p) => p.connectionId === c)) };
  });
  const [id, setId] = useState(inquiryId);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"draft" | "send" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  // A new inquiry asks the right to hire; a concept can always be opened (E00 2, E14 5).
  if (inquiryId === null && hire && !hire.canHire) {
    return (
      <HireGate state={hire}>
        <Button variant="primary">{text("inquiries.create")}</Button>
      </HireGate>
    );
  }

  const errors = tried ? checkShiftDraft(form, context) : [];
  const err = (f: DraftField) => (errors.includes(f) ? text(errorKey[f]) : undefined);
  const reached = reachedShiftPeople(form, context);
  const projects = contextProjects(context);
  const inLines = projects.filter((p) => form.lines.some((l) => l.projectId === p.id)).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  const lateProject = inLines[0] && form.feedbackBy && form.feedbackBy > inLines[0].startsOn ? inLines[0].name : null;
  const setLines = (lines: AskLine[]) => setForm({ ...form, lines });

  async function save(): Promise<string | null> {
    const result = await saveShiftDraft(context.orgId, id, form);
    if (result.code !== "ok" || !result.inquiryId) {
      if (result.code === "invalid_input" && result.field) {
        setTried(true);
        setFailed(text(errorKey[result.field] ?? "common.error.generic"));
      } else {
        const e = errorText({ code: result.code as never });
        setFailed(text(e.key, e.values));
      }
      return null;
    }
    setId(result.inquiryId);
    return result.inquiryId;
  }

  async function onDraft() {
    setBusy("draft");
    setFailed(null);
    try {
      const saved = await save();
      if (saved) {
        toast.confirm(text("inquiry.new.saved.planning"));
        onSaved(saved);
      }
    } catch {
      setFailed(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  async function onSend() {
    setTried(true);
    setFailed(null);
    if (checkShiftDraft(form, context).length > 0) return;
    setBusy("send");
    try {
      const saved = await save();
      if (!saved) return;
      const sent = await sendInquiry(saved);
      if (!sent.ok) {
        const e = errorText(sent.error);
        setFailed(sent.error.code === "invalid_input" && sent.error.field ? text(errorKey[sent.error.field as DraftField] ?? e.key) : text(e.key, e.values));
        return;
      }
      toast.confirm(text("inquiry.new.done.planning", { count: sent.data.sent }));
      onSent(saved);
    } catch {
      setFailed(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div data-panel="inquiry" className="flex flex-col gap-6">
      <Card title={text("inquiry.new.what")}>
        <div data-block="what" className="flex flex-col gap-5">
          {slots.length > 0 && inquiryId === null && <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.fromTeam")}</p>}
          {err("items") && (
            <p role="alert" className="m-0 text-[14px] leading-5 text-alert-fg">
              {err("items")}
            </p>
          )}
          <AskedLines context={context} lines={form.lines} onChange={setLines} />
          <Accordion>
            <AccordionItem
              title={context.project.name}
              meta={text("common.period", { from: formatDay(context.project.startsOn), to: formatDay(context.project.endsOn) })}
              defaultOpen={form.lines.length === 0}
            >
              <LinePicker context={context} project={context.project} lines={form.lines} onChange={setLines} />
            </AccordionItem>
          </Accordion>
          <section data-block="other" className="flex flex-col gap-2">
            <h3 className="m-0 text-[15px] leading-6 font-semibold">{text("inquiry.new.other")}</h3>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.other.hint")}</p>
            {lead && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("inquiry.new.other.lead")}</p>}
            {context.others.length === 0 ? (
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.other.none")}</p>
            ) : (
              <Accordion>
                {context.others.map((project) => (
                  <AccordionItem
                    key={project.id}
                    title={project.name}
                    meta={text("common.period", { from: formatDay(project.startsOn), to: formatDay(project.endsOn) })}
                  >
                    <LinePicker context={context} project={project} lines={form.lines} onChange={setLines} />
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </section>
        </div>
      </Card>
      <WhoBlock
        context={{ projects: projects.map((p) => ({ id: p.id, name: p.name })), people: context.people, groups: context.groups }}
        days={askedLineDays(form.lines)}
        projectIds={[context.project.id, ...form.lines.map((l) => l.projectId)]}
        chosen={form.connections}
        onChange={(chosen) => setForm({ ...form, connections: chosen })}
        error={err("who")}
      />
      <InquirySendBlock
        title={form.title}
        onTitle={(t) => setForm({ ...form, title: t })}
        message={form.message}
        onMessage={(message) => setForm({ ...form, message })}
        feedbackBy={form.feedbackBy}
        onFeedbackBy={(feedbackBy) => setForm({ ...form, feedbackBy })}
        minDate={today()}
        lateProject={lateProject}
        lines={form.lines.length}
        people={reached.length}
        errors={{ title: err("title"), message: err("message"), deadline: err("deadline") }}
        busy={busy}
        onDraft={() => void onDraft()}
        onSend={() => void onSend()}
        failed={failed}
      />
    </div>
  );
}

/** The lines as they go out: per project, each with how many and, on a shift, what it needs. */
function AskedLines({ context, lines, onChange }: { context: ShiftContext; lines: AskLine[]; onChange: (lines: AskLine[]) => void }) {
  const text = useText();
  const shiftText = useShiftText();
  if (lines.length === 0) return null;
  const projects = contextProjects(context).filter((p) => lines.some((l) => l.projectId === p.id));
  const roleName = (project: ShiftProject, roleId: string) => project.roles.find((r) => r.id === roleId)?.name ?? "";
  return (
    <div className="flex flex-col gap-4">
      {projects.map((project) => (
        <section key={project.id} data-project={project.id} className="flex flex-col gap-2">
          <h3 className="m-0 text-[15px] leading-6 font-semibold">{project.name}</h3>
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
            {lines
              .filter((l) => l.projectId === project.id)
              .map((line) => {
                const found = line.shiftId ? findShift(context, line.shiftId) : null;
                const need = lineNeed(context, line);
                const role = need?.roleName ?? roleName(project, line.roleId);
                const label = found
                  ? text("inquiry.new.line.shift", {
                      count: line.count,
                      role,
                      shift: shiftText({ day: found.day, startsAt: found.shift.startsAt, endsAt: found.shift.endsAt, name: found.shift.name }),
                      date: formatShortDay(found.day),
                    })
                  : text("inquiry.new.line.day", { count: line.count, role, date: formatShortDay(line.day) });
                return (
                  <li key={line.key} data-line={line.shiftId ? `${line.shiftId}|${line.roleId}` : `${line.day}|${line.roleId}`} className="flex flex-wrap items-end justify-between gap-3 py-2">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[14px] leading-[22px] font-medium">{label}</span>
                      {need && <span className="text-[13px] leading-5 text-text-secondary">{text("inquiry.new.what.need.shifts", { needed: need.needed, filled: need.filled })}</span>}
                    </span>
                    <span className="flex items-end gap-2">
                      <span className="w-[110px]">
                        <Field label={text("inquiry.new.places")}>
                          <NumberInput
                            name={`${line.key}-count`}
                            value={line.count}
                            min={1}
                            max={need ? Math.max(need.open, 1) : 999}
                            onChange={(count) => onChange(lines.map((l) => (l.key === line.key ? { ...l, count: count ?? 0 } : l)))}
                          />
                        </Field>
                      </span>
                      <Button variant="ghost" onClick={() => onChange(lines.filter((l) => l.key !== line.key))}>
                        {text("inquiry.new.removeLine")}
                      </Button>
                    </span>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Picks lines of one project per day: on a shift every role with an open place, on a day without shifts every
 * role as a day line. Ticking adds the line with all its open places; untick takes it off.
 */
function LinePicker({ context, project, lines, onChange }: { context: ShiftContext; project: ShiftProject; lines: AskLine[]; onChange: (lines: AskLine[]) => void }) {
  const text = useText();
  const has = (roleId: string, shiftId: string | null, day: string) =>
    lines.some((l) => l.projectId === project.id && l.roleId === roleId && l.shiftId === shiftId && l.day === day);
  const toggle = (roleId: string, shiftId: string | null, day: string, count: number, on: boolean) =>
    onChange(
      on
        ? joinLines(context, lines, [{ projectId: project.id, roleId, shiftId, day, count }])
        : lines.filter((l) => !(l.projectId === project.id && l.roleId === roleId && l.shiftId === shiftId && l.day === day)),
    );
  const days = project.days.filter((d) => (d.shifts.length > 0 ? d.shifts.some((s) => s.needs.some((n) => n.open > 0)) : project.roles.length > 0));
  if (days.length === 0) return <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.other.none")}</p>;
  return (
    <div data-picker={project.id} className="flex flex-col gap-4 pt-2">
      {days.map((day) => (
        <section key={day.day} data-day={day.day} className="flex flex-col gap-2">
          <h4 className="m-0 text-[14px] leading-[22px] font-semibold">{formatShortDay(day.day)}</h4>
          {day.shifts.length === 0
            ? project.roles.map((role) => (
                <Checkbox
                  key={role.id}
                  name={`ask-${project.id}-${day.day}-${role.id}`}
                  checked={has(role.id, null, day.day)}
                  onChange={(on) => toggle(role.id, null, day.day, 1, on)}
                >
                  {text("inquiry.new.line.day", { count: 1, role: role.name, date: formatShortDay(day.day) })}
                </Checkbox>
              ))
            : day.shifts
                .filter((s) => s.needs.some((n) => n.open > 0))
                .map((shift) => (
                  <div key={shift.id} data-shift={shift.id} className="flex flex-col gap-1">
                    <ShiftLine day={day.day} startsAt={shift.startsAt} endsAt={shift.endsAt} name={shift.name} hideDay />
                    <div className="flex flex-col gap-1 pl-4">
                      {shift.needs
                        .filter((n) => n.open > 0)
                        .map((need) => (
                          <Checkbox
                            key={need.roleId}
                            name={`ask-${shift.id}-${need.roleId}`}
                            checked={has(need.roleId, shift.id, day.day)}
                            onChange={(on) => toggle(need.roleId, shift.id, day.day, need.open, on)}
                          >
                            <span className="font-medium">{need.roleName}</span>{" "}
                            <span className="text-text-secondary">{text("inquiry.new.what.need.shifts", { needed: need.needed, filled: need.filled })}</span>
                          </Checkbox>
                        ))}
                    </div>
                  </div>
                ))}
        </section>
      ))}
    </div>
  );
}
