// The panel Bekijk antwoorden in Inhuur (E15 10, J2 4, ARCHITECTUUR 3.104): the answers of one inquiry per shift for
// this project only. Per place who can, then per person in the order the answers came in, with his one agreement or
// proposal for the project, Toewijzen on the shifts he could (all or a part) and Dit keer niet. Kordis proposes
// no one and ranks no one (E15 8). Herinner, Uitvraag sluiten and Intrekken hold for every project of the inquiry.
// Every step goes through its function: assign-inquiry, remind-inquiry, close-inquiry.
import "~/core/i18n/inquiries";
import "~/core/i18n/projects";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import type { FunctionError } from "~/core/data/callFunction";
import { errorText } from "~/core/data/functionError";
import {
  formatDay,
  formatMomentDate,
  formatShortDay,
  today,
} from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftLine, StatusChip, TermsSummary } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { inquiryAnswerState } from "~/core/status/inquiry";
import {
  Button,
  Checkbox,
  ConfirmDialog,
  Disclosure,
  ErrorState,
  InlineNotice,
  Modal,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type AnswerLine,
  type AnswerPerson,
  answersPerLine,
  assignable,
  assignIsPartly,
  assignShifts,
  closeInquiry,
  fetchProjectAnswers,
  type PersonAnswer,
  type ProjectAnswers,
  remindInquiry,
  sameShift,
  untickedAtStart,
} from "~/modules/inquiries/inquiries";

const dayMs = 86_400_000;
const daysUntil = (day: string) =>
  Math.round(
    (Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today()}T12:00:00Z`)) /
      dayMs,
  );

export interface AnswersPanelProps {
  open: boolean;
  inquiryId: string;
  projectId: string;
  onClose: () => void;
  /** Something was assigned, closed or withdrawn: the planning has to be read again. */
  onChanged: () => void;
}

export function answersKey(inquiryId: string, projectId: string) {
  return ["projectInquiryAnswers", inquiryId, projectId] as const;
}

export function AnswersPanel({
  open,
  inquiryId,
  projectId,
  onClose,
  onChanged,
}: AnswersPanelProps) {
  const text = useText();
  const answers = useQuery({
    queryKey: answersKey(inquiryId, projectId),
    queryFn: () => fetchProjectAnswers(inquiryId, projectId),
    enabled: open,
  });
  let body;
  if (answers.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void answers.refetch()}
      />
    );
  } else if (answers.isPending) {
    body = <Skeleton shape="card" />;
  } else if (!answers.data || answers.data.state === "draft") {
    body = <ErrorState title={text("common.error.notFound")} />;
  } else {
    body = <Answers answers={answers.data} onChanged={onChanged} />;
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("team.answers.title")}
      wide
    >
      {body}
    </Modal>
  );
}

/** A line as one row: the shift with its times and role, or the day and the role. */
function LineLabel({ line }: { line: AnswerLine }) {
  const text = useText();
  if (line.shiftId && line.startsAt && line.endsAt) {
    return (
      <ShiftLine
        day={line.startsOn}
        startsAt={line.startsAt}
        endsAt={line.endsAt}
        name={line.shiftName ?? undefined}
        roleName={line.roleName}
      />
    );
  }
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 text-[14px] leading-[22px]">
      <span className="font-medium">{formatShortDay(line.startsOn)}</span>
      <span className="text-text-secondary">
        {text("shift.role", { role: line.roleName })}
      </span>
    </span>
  );
}

const total = (line: AnswerLine) => line.slotCount ?? line.places;
const yes = (a: PersonAnswer) => a.answer === "yes";

function Answers({
  answers,
  onChanged,
}: {
  answers: ProjectAnswers;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"close" | "cancel" | null>(null);
  const open = answers.state === "sent";
  const lapsedAll = open && answers.feedbackBy < today();
  const perLine = answersPerLine(answers);
  const others = answers.projects.filter((p) => p.id !== answers.projectId);
  const people = answers.people.filter((p) => !p.skipped);
  const unheard = people.filter(
    (p) =>
      p.answers.length === 0 || p.answers.some((a) => yes(a) && !a.outcome),
  ).length;

  const refresh = () => {
    void queryClient.invalidateQueries({
      queryKey: answersKey(answers.id, answers.projectId),
    });
    void queryClient.invalidateQueries({
      queryKey: ["projectInquiries", answers.projectId],
    });
    void queryClient.invalidateQueries({
      queryKey: ["inquiryProjects", answers.id],
    });
    void queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    onChanged();
  };

  function problem(error: FunctionError, name: string) {
    const known: Record<string, string> = {
      full: text("inquiry.full"),
      closed: text("inquiry.error.closed"),
      decided: text("inquiry.error.decided"),
      connection: text("inquiry.error.connection", { name }),
      reminded: text("inquiry.remind.already"),
    };
    const e = errorText(error);
    toast.problem(
      error.code === "conflict" && error.reason && known[error.reason]
        ? known[error.reason]!
        : text(e.key, e.values),
    );
  }

  async function decide(
    person: AnswerPerson,
    responseIds: string[],
    action: "assign" | "not_this_time",
  ) {
    setBusy(person.recipientId);
    try {
      const result = await assignShifts({
        recipientId: person.recipientId,
        projectId: answers.projectId,
        responseIds,
        action,
      });
      if (!result.ok) return problem(result.error, person.name);
      const done = result.data;
      // Without terms Toewijzen makes a concept: Persoon inhuren opens on it (ARCHITECTUUR 3.76).
      if (done.result === "draft" && done.bookingId) {
        refresh();
        void navigate(
          `${href("projectHire", { id: answers.projectId })}?concept=${done.bookingId}`,
        );
        return;
      }
      toast.confirm(
        done.result === "accepted"
          ? text("inquiry.assign.done.planning", { name: person.name })
          : done.result === "invited"
            ? text("inquiry.assign.invited", { name: person.name })
            : done.result === "added"
              ? text("team.who.network.added", { name: person.name })
              : text("inquiry.notThisTime.done", { name: person.name }),
      );
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  async function remind() {
    setBusy("remind");
    try {
      const result = await remindInquiry(answers.id);
      if (!result.ok) return problem(result.error, "");
      toast.confirm(
        result.data.reminded > 0
          ? text("inquiry.remind.done", { count: result.data.reminded })
          : text("inquiry.remind.none"),
      );
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  async function finish(action: "close" | "cancel") {
    const result = await closeInquiry(answers.id, action);
    if (!result.ok) throw new Error(result.error.code);
    toast.confirm(
      action === "close"
        ? text("inquiry.close.done")
        : text("inquiry.cancel.done"),
    );
    refresh();
  }

  const scope =
    others.length > 0 ? (
      <p className="m-0">
        {text("inquiry.scope.allProjects", { count: others.length })}
      </p>
    ) : null;

  return (
    <div data-panel="answers" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 text-[17px] leading-6 font-semibold">
            {answers.title ?? text("inquiries.title")}
          </h3>
          {!open && (
            <StatusChip status={{ kind: "inquiry", state: answers.state }} />
          )}
        </div>
        {answers.sentAt && (
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
            {text("inquiries.row.sent", {
              date: formatMomentDate(answers.sentAt),
              until: formatDay(answers.feedbackBy),
            })}
          </p>
        )}
        {open && !lapsedAll && (
          <p className="m-0 text-[15px] leading-6">
            {text("inquiry.until", {
              date: formatDay(answers.feedbackBy),
              days: daysUntil(answers.feedbackBy),
            })}
          </p>
        )}
        {lapsedAll && <InlineNotice title={text("inquiry.lapsed")} />}
        {!open && <InlineNotice title={text("inquiry.closedNote")} />}
        {answers.message && (
          <p className="m-0 text-[14px] leading-[21px]">
            <span className="text-text-secondary">
              {text("inquiry.message", { name: answers.createdBy ?? "" })}:{" "}
            </span>
            {answers.message}
          </p>
        )}
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("inquiry.order")}
        </p>
      </div>

      {others.length > 0 && (
        <section
          data-block="other-projects"
          className="flex flex-col gap-2 rounded-md border border-border-subtle bg-surface-sunken px-4 py-3"
        >
          <p className="m-0 text-[14px] leading-[21px]">
            {text("team.answers.otherProjects", { count: others.length })}
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {others.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-baseline justify-between gap-2"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  href={`${href("projectTeam", { id: p.id })}?uitvraag=${answers.id}`}
                >
                  {text("inquiry.projects.toTeam", { project: p.name })}
                </Button>
                <span className="text-[13px] leading-5 text-text-secondary">
                  {text("inquiries.row.places", {
                    assigned: p.assigned,
                    total: p.total,
                  })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section data-block="places" className="flex flex-col gap-3">
        <h3 className="m-0 text-[15px] leading-6 font-semibold">
          {text("inquiry.new.places")}
        </h3>
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
          {answers.lines.map((line) => {
            const list = perLine.get(line.id) ?? [];
            const full = line.open === 0;
            const yesOpen = list.some(
              ({ answer }) => yes(answer) && !answer.outcome,
            );
            return (
              <li
                key={line.id}
                data-line={line.id}
                className="flex flex-col gap-1 py-2"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <LineLabel line={line} />
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {text("inquiries.row.places", {
                      assigned: line.assigned,
                      total: total(line),
                    })}
                  </span>
                </span>
                {list.length > 0 && (
                  <ul className="m-0 flex list-none flex-col gap-0.5 p-0 pl-4">
                    {list.map(({ person, answer }) => (
                      <li
                        key={answer.id}
                        data-answer={answer.id}
                        className="flex flex-wrap items-baseline gap-x-2 text-[14px] leading-[21px]"
                      >
                        <span className="font-medium">{person.name}</span>
                        <span className="text-text-secondary">
                          {text(
                            `inquiry.answer.${answer.answer === "no" ? "no" : "yes"}`,
                          )}
                        </span>
                        {answer.outcome && (
                          <StatusChip
                            status={{
                              kind: "inquiry_answer",
                              state: inquiryAnswerState(answer),
                            }}
                          />
                        )}
                        {answer.alsoProject && yes(answer) && (
                          <span className="text-[13px] leading-5 text-text-secondary">
                            {text("inquiry.answer.alsoProject", {
                              project: answer.alsoProject,
                            })}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {full && yesOpen && open && (
                  <InlineNotice title={text("inquiry.full")} />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section data-block="people" className="flex flex-col gap-3">
        <h3 className="m-0 text-[15px] leading-6 font-semibold">
          {text("inquiry.view.person")}
        </h3>
        <ul className="m-0 flex list-none flex-col p-0">
          {people.map((person) => (
            <PersonCard
              key={person.recipientId}
              person={person}
              lines={answers.lines}
              open={open}
              busy={busy === person.recipientId}
              disabled={busy !== null}
              onAssign={(ids) => void decide(person, ids, "assign")}
              onNotThisTime={(ids) => void decide(person, ids, "not_this_time")}
            />
          ))}
        </ul>
      </section>

      {open && (
        <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-5">
          <Button
            onClick={() => void remind()}
            loading={busy === "remind"}
            disabled={busy !== null}
          >
            {text("inquiry.remind")}
          </Button>
          <Button onClick={() => setDialog("close")}>
            {text("inquiry.close")}
          </Button>
          <Button variant="ghost" onClick={() => setDialog("cancel")}>
            {text("inquiry.cancel")}
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={dialog === "close"}
        onClose={() => setDialog(null)}
        title={text("inquiry.close.title")}
        body={
          <div className="flex flex-col gap-2">
            <p className="m-0">
              {text("inquiry.close.body", { count: unheard })}
            </p>
            {scope}
          </div>
        }
        confirmVerb={text("inquiry.close")}
        onConfirm={() => finish("close")}
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title={text("inquiry.cancel")}
        body={
          <div className="flex flex-col gap-2">
            <p className="m-0">{text("inquiry.cancel.body")}</p>
            {scope}
          </div>
        }
        confirmVerb={text("inquiry.cancel")}
        variant="danger"
        onConfirm={() => finish("cancel")}
      />
    </div>
  );
}

/**
 * One person: his answers on this project, his agreement or proposal, his remark, and the decision. Toewijzen takes
 * the ticked yes lines (all of them to begin with); his other yes lines get Dit keer niet in the same step.
 */
function PersonCard({
  person,
  lines,
  open,
  busy,
  disabled,
  onAssign,
  onNotThisTime,
}: {
  person: AnswerPerson;
  lines: AnswerLine[];
  open: boolean;
  busy: boolean;
  disabled: boolean;
  onAssign: (responseIds: string[]) => void;
  onNotThisTime: (responseIds: string[]) => void;
}) {
  const text = useText();
  const canTake = assignable(person, lines);
  const [unticked, setUnticked] = useState<Set<string>>(() =>
    untickedAtStart(canTake, lines),
  );
  const chosen = canTake.filter((a) => !unticked.has(a.id)).map((a) => a.id);
  const waiting = person.answers.filter((a) => yes(a) && !a.outcome);
  const lineOf = new Map(lines.map((l) => [l.id, l] as const));
  const said = person.answers.length > 0;
  const anyYes = person.answers.some(yes);
  const terms = person.terms;
  const lapsed = canTake.some(
    (a) =>
      !unticked.has(a.id) && a.validUntil !== null && a.validUntil < today(),
  );
  const holdsUntil =
    waiting
      .map((a) => a.validUntil)
      .filter((d): d is string => !!d)
      .sort()[0] ?? null;
  const assignLabel =
    terms?.proposedTerms && !lapsed
      ? text("inquiry.assign.accept")
      : lapsed
        ? text("inquiry.assign.invite")
        : text("inquiry.assign");
  const taken = new Set(canTake.map((a) => a.id));

  return (
    <li
      data-person={person.recipientId}
      className="flex flex-col gap-2 border-t border-border-subtle py-3 first:border-t-0"
    >
      <span className="text-[15px] leading-6 font-medium">
        {person.name}
        {person.orgName && person.orgName !== person.name ? (
          <span className="font-normal text-text-secondary">
            {" "}
            · {person.orgName}
          </span>
        ) : null}
      </span>
      {!said ? (
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {text("inquiry.answer.none")} ·{" "}
          {person.viewedAt
            ? text("inquiry.answer.opened")
            : text("inquiry.answer.notOpened")}
        </p>
      ) : (
        <>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {person.answers.map((answer) => {
              const line = lineOf.get(answer.itemId);
              if (!line) return null;
              const label = (
                <span className="inline-flex flex-wrap items-baseline gap-x-2">
                  <LineLabel line={line} />
                  <span className="text-[14px] leading-[22px] text-text-secondary">
                    {text(
                      `inquiry.answer.${answer.answer === "no" ? "no" : "yes"}`,
                    )}
                  </span>
                </span>
              );
              return (
                <li
                  key={answer.id}
                  data-person-answer={answer.id}
                  className="flex flex-col gap-0.5"
                >
                  {open && taken.has(answer.id) ? (
                    <Checkbox
                      name={`assign-${answer.id}`}
                      checked={!unticked.has(answer.id)}
                      onChange={(on) =>
                        setUnticked((current) => {
                          const next = new Set(current);
                          if (on) {
                            next.delete(answer.id);
                            // One place per shift: ticking one role unticks his other role on that shift.
                            for (const other of sameShift(
                              answer.id,
                              canTake,
                              lines,
                            ))
                              next.add(other);
                          } else next.add(answer.id);
                          return next;
                        })
                      }
                    >
                      {label}
                    </Checkbox>
                  ) : (
                    <span className="flex flex-wrap items-baseline gap-2">
                      {label}
                      {answer.outcome && (
                        <StatusChip
                          status={{
                            kind: "inquiry_answer",
                            state: inquiryAnswerState(answer),
                          }}
                        />
                      )}
                    </span>
                  )}
                  {answer.alsoProject && yes(answer) && (
                    <span className="pl-7 text-[13px] leading-5 text-text-secondary">
                      {text("inquiry.answer.alsoProject", {
                        project: answer.alsoProject,
                      })}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {open && holdsUntil && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("inquiry.answer.validUntil", {
                date: formatDay(holdsUntil),
              })}
            </p>
          )}
          {terms?.note && (
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
              {terms.note}
            </p>
          )}
          {/* A project lead reads no standing agreements (hasAgreement null): no line about them. */}
          {anyYes && person.hasAgreement !== null && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {terms?.agreementName
                ? text("answer.line.terms", { name: terms.agreementName })
                : !terms?.proposedTerms
                  ? text("answer.line.noTerms")
                  : ""}
            </p>
          )}
          {terms?.proposedTerms && (
            <Disclosure summary={text("inquiry.answer.otherTerms")}>
              <div className="flex flex-col gap-2">
                <TermsSummary
                  terms={terms.proposedTerms}
                  origin={{ kind: "job" }}
                  heading={false}
                />
                {terms.termsNote && (
                  <p className="m-0 text-[14px] leading-[21px]">
                    {text("inquiry.answer.termsNote", {
                      note: terms.termsNote,
                    })}
                  </p>
                )}
                {!lapsed && (
                  <p className="m-0 text-[13px] leading-5 text-text-secondary">
                    {text("inquiry.assign.acceptNote", { name: person.name })}
                  </p>
                )}
              </div>
            </Disclosure>
          )}
          {open && waiting.length > 0 && (
            <div className="flex flex-col gap-2">
              {chosen.length > 0 && assignIsPartly(person, chosen) && (
                <p className="m-0 text-[13px] leading-5 text-text-secondary">
                  {text("inquiry.assign.partly", { name: person.name })}
                </p>
              )}
              {person.hasAgreement === false &&
                !terms?.proposedTerms &&
                chosen.length > 0 && (
                  <p className="m-0 text-[13px] leading-5 text-text-secondary">
                    {text("inquiry.assign.noAgreement", { name: person.name })}
                  </p>
                )}
              <div className="flex flex-wrap gap-2">
                {canTake.length > 0 && (
                  <Button
                    variant="primary"
                    onClick={() => onAssign(chosen)}
                    loading={busy}
                    disabled={disabled || chosen.length === 0}
                  >
                    {assignLabel}
                  </Button>
                )}
                <Button
                  onClick={() => onNotThisTime(waiting.map((a) => a.id))}
                  disabled={disabled}
                >
                  {text("inquiry.notThisTime")}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </li>
  );
}
