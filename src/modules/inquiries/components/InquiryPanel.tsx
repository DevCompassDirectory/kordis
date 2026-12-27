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
import { formatDay, formatShortDay, formatTime, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { ShiftLine } from "~/core/patterns";
import { Accordion, AccordionItem, Button, Card, Checkbox, cx, ErrorState, Modal, NumberInput, Skeleton, useToast } from "~/core/ui";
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
  joinLines,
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
    const result = await saveShiftDraft(context.orgId, id, form, context);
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
          <Accordion>
            <AccordionItem
              title={context.project.name}
              meta={text("common.period", { from: formatDay(context.project.startsOn), to: formatDay(context.project.endsOn) })}
              defaultOpen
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
        titleOptional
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

/** One row of the picker: a role on the same shift (name and times) over one or more days, or a role on days without shifts. */
interface PickGroup {
  key: string;
  roleId: string;
  roleName: string;
  shift: { name: string | null; startsAt: string; endsAt: string } | null;
  entries: Array<{ shiftId: string | null; day: string; open: number; needed: number; filled: number }>;
}

/** The rows of one project: the same role on the same shift over several days is one row (27-12), in order of the first day. */
function pickGroups(project: ShiftProject, lines: AskLine[]): PickGroup[] {
  const chosen = (roleId: string, shiftId: string | null, day: string) =>
    lines.some((l) => l.projectId === project.id && l.roleId === roleId && l.shiftId === shiftId && l.day === day);
  const groups = new Map<string, PickGroup>();
  const add = (key: string, base: Omit<PickGroup, "key" | "entries">, entry: PickGroup["entries"][number]) => {
    const group = groups.get(key) ?? { key, ...base, entries: [] };
    group.entries.push(entry);
    groups.set(key, group);
  };
  for (const day of project.days) {
    if (day.shifts.length === 0) {
      for (const role of project.roles)
        add(`day|${role.id}`, { roleId: role.id, roleName: role.name, shift: null }, { shiftId: null, day: day.day, open: 999, needed: 0, filled: 0 });
      continue;
    }
    for (const shift of day.shifts)
      for (const need of shift.needs) {
        // A row stays while it is chosen, also when its shift has no open place anymore.
        if (need.open <= 0 && !chosen(need.roleId, shift.id, day.day)) continue;
        add(
          // The same shift on another day: same name, same time of day, same length.
          `shift|${need.roleId}|${shift.name ?? ""}|${formatTime(shift.startsAt)}|${Date.parse(shift.endsAt) - Date.parse(shift.startsAt)}`,
          { roleId: need.roleId, roleName: need.roleName, shift: { name: shift.name, startsAt: shift.startsAt, endsAt: shift.endsAt } },
          { shiftId: shift.id, day: day.day, open: need.open, needed: need.needed, filled: need.filled },
        );
      }
  }
  return [...groups.values()].sort((a, b) => a.entries[0]!.day.localeCompare(b.entries[0]!.day) || a.roleName.localeCompare(b.roleName, "nl"));
}

/**
 * Picks lines of one project (27-12): one row per role on the same shift, over all its days, so a large project
 * stays a short list. Ticking the row chooses every day with all its open places, Plekken sets them together,
 * and Per dag kiezen opens the days one by one. Every row keeps its height, so nothing moves when you tick one.
 */
function LinePicker({ context, project, lines, onChange }: { context: ShiftContext; project: ShiftProject; lines: AskLine[]; onChange: (lines: AskLine[]) => void }) {
  const text = useText();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const groups = pickGroups(project, lines);
  if (groups.length === 0) return <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.other.none")}</p>;

  const same = (l: AskLine, roleId: string, e: PickGroup["entries"][number]) =>
    l.projectId === project.id && l.roleId === roleId && l.shiftId === e.shiftId && l.day === e.day;
  const lineOf = (roleId: string, e: PickGroup["entries"][number]) => lines.find((l) => same(l, roleId, e)) ?? null;
  const choose = (roleId: string, entries: PickGroup["entries"], on: boolean) =>
    onChange(
      on
        ? joinLines(
            context,
            lines,
            entries.filter((e) => !lineOf(roleId, e)).map((e) => ({ projectId: project.id, roleId, shiftId: e.shiftId, day: e.day, count: e.shiftId ? e.open : 1 })),
          )
        : lines.filter((l) => !entries.some((e) => same(l, roleId, e))),
    );
  const setCount = (roleId: string, entries: PickGroup["entries"], count: number | null) =>
    onChange(
      lines.map((l) => {
        const e = entries.find((x) => same(l, roleId, x));
        return e ? { ...l, count: count === null ? 0 : e.shiftId ? Math.min(count, Math.max(e.open, 1)) : count } : l;
      }),
    );

  const places = (roleId: string, entries: PickGroup["entries"], name: string) => {
    const chosen = entries.map((e) => lineOf(roleId, e)).filter((l): l is AskLine => l !== null);
    if (chosen.length === 0) return null;
    const max = entries.some((e) => e.shiftId) ? Math.max(1, ...entries.map((e) => e.open)) : 999;
    return (
      <label className="flex flex-none items-center gap-2 text-[13px] leading-5 text-text-secondary">
        {text("inquiry.new.places")}
        <span className="w-[72px]">
          <NumberInput name={name} value={chosen[0]!.count} min={1} max={max} onChange={(count) => setCount(roleId, entries, count)} />
        </span>
      </label>
    );
  };

  return (
    <ul data-picker={project.id} className="m-0 flex list-none flex-col gap-2 p-0 pt-2">
      {groups.map((group) => {
        const chosen = group.entries.filter((e) => lineOf(group.roleId, e));
        const all = chosen.length === group.entries.length;
        const several = group.entries.length > 1;
        const expanded = several && (open.has(group.key) || (chosen.length > 0 && !all));
        const first = group.entries[0]!.day;
        const last = group.entries[group.entries.length - 1]!.day;
        const openCount = group.entries.reduce((n, e) => n + (e.shiftId ? e.open : 0), 0);
        const when = text("inquiry.new.group.days", { count: group.entries.length, from: formatShortDay(first), to: formatShortDay(last) });
        return (
          <li key={group.key} data-group={group.key} data-chosen={all ? "true" : chosen.length > 0 ? "some" : "false"} className="flex flex-col gap-1">
            <div
              className={cx(
                "flex min-h-14 items-center justify-between gap-3 rounded-md px-3 py-1.5 transition-colors duration-[120ms]",
                chosen.length > 0 ? "bg-interactive-subtle" : "hover:bg-surface-sunken",
              )}
            >
              <Checkbox name={`ask-${project.id}-${group.key}`} checked={all} onChange={(on) => choose(group.roleId, group.entries, on)}>
                <span className="flex flex-col">
                  <span>
                    <span className="font-medium text-text-primary">{group.roleName}</span>
                    {group.shift && (
                      <span className="text-text-secondary">
                        {" · "}
                        <ShiftLine day={first} startsAt={group.shift.startsAt} endsAt={group.shift.endsAt} name={group.shift.name ?? undefined} hideDay />
                      </span>
                    )}
                  </span>
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {group.shift ? `${when} · ${text("inquiry.new.group.open", { open: openCount })}` : when}
                  </span>
                </span>
              </Checkbox>
              <span className="flex flex-none items-center gap-3">
                {places(group.roleId, group.entries, `ask-${group.key}-count`)}
              </span>
            </div>
            {several && (
              <div className="pl-10">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setOpen((s) => {
                      const next = new Set(s);
                      if (expanded) next.delete(group.key);
                      else next.add(group.key);
                      return next;
                    })
                  }
                >
                  {expanded ? text("inquiry.new.group.together") : text("inquiry.new.group.perDay")}
                </Button>
              </div>
            )}
            {expanded && (
              <ul className="m-0 flex list-none flex-col gap-1 p-0 pl-8">
                {group.entries.map((e) => {
                  const line = lineOf(group.roleId, e);
                  return (
                    <li
                      key={`${e.shiftId ?? e.day}`}
                      data-line={`${e.shiftId ?? e.day}|${group.roleId}`}
                      data-chosen={line ? "true" : "false"}
                      className={cx(
                        "flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-1 transition-colors duration-[120ms]",
                        line ? "bg-interactive-subtle" : "hover:bg-surface-sunken",
                      )}
                    >
                      <Checkbox name={`ask-${e.shiftId ?? `${project.id}-${e.day}`}-${group.roleId}`} checked={line !== null} onChange={(on) => choose(group.roleId, [e], on)}>
                        <span className="font-medium text-text-primary">{formatShortDay(e.day)}</span>{" "}
                        {e.shiftId && <span className="text-text-secondary">{text("inquiry.new.what.need.shifts", { needed: e.needed, filled: e.filled })}</span>}
                      </Checkbox>
                      {places(group.roleId, [e], `ask-${e.shiftId ?? e.day}-${group.roleId}-count`)}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
