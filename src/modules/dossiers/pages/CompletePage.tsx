// E9 Afronden per persoon (step 2.9, ARCHITECTUUR 3.70 and 3.105): owner, planner or the lead of the project
// reads the answers of the role for this one person and confirms them with Ik heb alles gelezen, or changes
// one with a note; the same for the other people of the role at once. Question 12 and 13, with the intake next
// to it, and the outcome stay per person. The outcome is shown on the dossier (E8, step 2.10), never here.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { callWithSession } from "~/core/auth/session";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { ConfirmOthersSheet } from "~/modules/dossiers/components/ConfirmOthersSheet";
import { QuestionStep } from "~/modules/dossiers/components/QuestionStep";
import { RoleAnswerRow } from "~/modules/dossiers/components/RoleAnswerRow";
import {
  adoptRoleAnswers,
  type Completion,
  confirmAnswer,
  confirmRoleAnswers,
  coveredByAllRead,
  evaluateDossier,
  fetchCompletion,
  isConfirmed,
  lastConfirmation,
  type OtherRole,
  rolesDiffer,
} from "~/modules/dossiers/completion";

export default function CompletePage() {
  const text = useText();
  const { id = "" } = useParams();
  const completion = useQuery({
    queryKey: ["dossierCompletion", id],
    queryFn: () => fetchCompletion(id),
  });

  if (completion.isSuccess && completion.data === null) notFound();
  const data = completion.data ?? null;

  // A draft renders its own shell, with Bekijk de uitkomst and Later verder under the questions.
  if (data?.state === "draft") return <CompletionBody completion={data} />;

  let body;
  if (completion.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void completion.refetch()}
      />
    );
  } else if (!data) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else {
    // Locked: afronden is over, and the way on is the dossier itself, top right (rule 3).
    body = (
      <Card>
        <EmptyState title={text("complete.locked")} />
      </Card>
    );
  }

  const locked = data?.state === "locked" ? data : null;
  return (
    <div data-page="dossier-complete">
      <PageShell
        title={locked ? text("complete.locked.title") : null}
        primaryAction={
          locked
            ? {
                label: text("complete.locked.link"),
                href: href("dossier", { id: locked.id }),
              }
            : null
        }
        width="content"
      >
        {body}
      </PageShell>
    </div>
  );
}

function CompletionBody({ completion }: { completion: Completion }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [evaluating, setEvaluating] = useState(false);
  const [adopting, setAdopting] = useState(false);
  const [reminding, setReminding] = useState(false);
  const name = completion.personName;
  const key = ["dossierCompletion", completion.id];
  const refresh = () => queryClient.invalidateQueries({ queryKey: key });

  const roleQuestions = completion.questions.filter((q) => q.scope === "role");
  const personQuestions = completion.questions.filter(
    (q) => q.scope === "person",
  );
  const total = completion.questions.length;
  const done = completion.questions.filter(isConfirmed).length;
  const step1Done = roleQuestions.every(isConfirmed);
  const chosen = roleQuestions.filter(rolesDiffer);
  const rows = roleQuestions.filter((q) => !rolesDiffer(q));
  const pending = roleQuestions.filter(coveredByAllRead).length;
  const [allReading, setAllReading] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [othersOf, setOthersOf] = useState<OtherRole | null>(null);
  const others = completion.others.filter((role) =>
    role.people.some((p) => p.reason === null),
  );
  const confirmation = lastConfirmation(roleQuestions);

  // Step 1 already confirmed when the page opens, as after Volgende: the page starts at step 2 (E4.1 4).
  const step2 = useRef<HTMLElement>(null);
  const startedDone = useRef(step1Done);
  useEffect(() => {
    if (startedDone.current)
      step2.current?.scrollIntoView?.({ block: "start" });
  }, []);
  const step2Blocked = !completion.intakeVisible
    ? "notAccepted"
    : !completion.intake
      ? "intake"
      : null;
  const current = personQuestions.find((q) => !isConfirmed(q));

  async function save(questionId: string, value: string, note: string | null) {
    const open =
      completion.questions.find((q) => q.id === questionId)?.open === true;
    const result = await confirmAnswer(
      completion.id,
      questionId,
      value,
      note,
      open ? completion.termsFingerprint : null,
    );
    if (result === "failed") toast.problem(text("common.state.failed.title"));
    if (result === "stale") toast.problem(text("complete.stale"));
    if (result === "ok" || result === "stale") await refresh();
    return result === "stale" ? "failed" : result;
  }

  async function allRead() {
    setAllReading(true);
    const result = await confirmRoleAnswers(completion);
    setAllReading(false);
    if (result.code === "stale") toast.problem(text("complete.stale"));
    else if (result.code !== "ok")
      toast.problem(text("common.state.failed.title"));
    setUnfolded(false);
    await refresh();
  }

  async function adopt() {
    setAdopting(true);
    const ok = await adoptRoleAnswers(completion.id);
    setAdopting(false);
    if (ok) await refresh();
    else toast.problem(text("common.state.failed.title"));
  }

  async function remind() {
    setReminding(true);
    const result = await callWithSession("remind-booking", {
      bookingId: completion.bookingId,
    });
    setReminding(false);
    if (result.ok) {
      toast.confirm(text("status.step.reminded"));
      await refresh();
    } else if (result.error.code === "rate_limited") {
      toast.confirm(text("status.step.remindLimit"));
    } else {
      toast.problem(text("common.state.failed.title"));
    }
  }

  async function evaluate() {
    setEvaluating(true);
    const result = await evaluateDossier(completion.id);
    setEvaluating(false);
    if (result.ok) {
      await queryClient.invalidateQueries({
        queryKey: ["projectPeople", completion.projectId],
      });
      void navigate(
        completion.parentBookingId
          ? href("job", { id: completion.parentBookingId })
          : `${href("projectDossiers", { id: completion.projectId })}?afgerond=${completion.bookingId}`,
      );
      return;
    }
    const left = /^incomplete:(\d+)$/.exec(result.error.reason ?? "");
    if (left)
      toast.problem(
        text("complete.error.incomplete", { count: Number(left[1]) }),
      );
    else toast.problem(text("common.state.failed.title"));
    await refresh();
  }

  // The state of the whole page stands under the head (rule 10): the role changed, or it was completed before.
  const notices = [
    completion.roleChanged && (
      <InlineNotice
        key="roleChanged"
        variant="neutral"
        title={text("complete.roleChanged")}
        action={
          <Button
            variant="secondary"
            size="sm"
            loading={adopting}
            onClick={() => void adopt()}
          >
            {text("complete.roleChanged.adopt")}
          </Button>
        }
      />
    ),
    completion.hasOutcome && (
      <InlineNotice
        key="reopened"
        variant="neutral"
        title={text("complete.reopened")}
      />
    ),
  ].filter(Boolean);

  // In a chain the project is the company's: back to his own job, where Mijn mensen is (P.23).
  const back = completion.parentBookingId
    ? href("job", { id: completion.parentBookingId })
    : href("projectDossiers", { id: completion.projectId });
  const head = "m-0 text-[15px] leading-6 font-semibold";
  return (
    <div data-page="dossier-complete">
      <PageShell
        title={text("complete.title", { name })}
        subtitle={completion.projectName}
        // The back link names the project: Dossiers in the top bar goes to the overview of all dossiers.
        back={{
          label: completion.parentBookingId
            ? text("dossier.back.job")
            : text("dossier.back.project", {
                project: completion.projectName,
              }),
          href: back,
        }}
        notice={
          notices.length > 0 ? (
            <div className="flex flex-col gap-2">{notices}</div>
          ) : undefined
        }
        // Under the questions, primary first, as under a form; on a phone in the bar (rule 3).
        actionPlacement="form"
        // How far it is stands under Bekijk de uitkomst while the button waits, also in the bar on a phone.
        primaryAction={{
          label: text("complete.outcome"),
          onClick: () => void evaluate(),
          loading: evaluating,
          disabled: done < total,
          disabledReason:
            done < total
              ? text("complete.progress", { done, total })
              : undefined,
        }}
        secondaryAction={{
          label: text("complete.later"),
          href: back,
        }}
        width="content"
      >
        <div className="flex flex-col gap-6">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("complete.lead")}
          </p>

          <section data-step="1" className="flex flex-col gap-4">
            <h2 className={head}>{text("complete.step1")}</h2>
            {step1Done && !unfolded ? (
              <Card>
                <div
                  data-step1-folded=""
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
                >
                  <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                    {text("complete.allRead.done", {
                      name: confirmation?.by ?? "",
                      date: confirmation
                        ? formatMomentDate(confirmation.at)
                        : "",
                    })}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setUnfolded(true)}
                  >
                    {text("complete.allRead.view")}
                  </Button>
                </div>
              </Card>
            ) : (
              <>
                <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                  {text("complete.step1.lead", { name })}
                </p>
                {chosen.map((q) => (
                  <QuestionStep
                    key={`${q.id}-${q.answer?.value ?? ""}-${q.answer?.confirmed ?? false}`}
                    completion={completion}
                    question={q}
                    total={total}
                    onSave={(v, n) => save(q.id, v, n)}
                  />
                ))}
                {rows.length > 0 && (
                  <Card flush>
                    <ul
                      data-rows=""
                      className="m-0 list-none divide-y divide-border-subtle p-0"
                    >
                      {rows.map((q) => (
                        <li
                          key={`${q.id}-${q.answer?.value ?? ""}-${q.answer?.confirmed ?? false}`}
                        >
                          <RoleAnswerRow
                            completion={completion}
                            question={q}
                            total={total}
                            onSave={(v, n) => save(q.id, v, n)}
                          />
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
                {pending > 0 && (
                  // After reading, at the left where the rows start, with what it confirms under it.
                  <div className="flex flex-col items-start gap-1.5">
                    <Button loading={allReading} onClick={() => void allRead()}>
                      {text("complete.allRead")}
                    </Button>
                    <p className="m-0 text-[13px] leading-5 text-text-secondary">
                      {text("complete.allRead.note", { count: pending, name })}
                    </p>
                  </div>
                )}
              </>
            )}
            {step1Done && others.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {others.map((role) => (
                  <Button
                    key={role.roleId}
                    variant="secondary"
                    onClick={() => setOthersOf(role)}
                  >
                    {text("complete.others", {
                      count: role.people.filter((p) => p.reason === null)
                        .length,
                      role: role.roleName,
                    })}
                  </Button>
                ))}
              </div>
            )}
            {othersOf && (
              <ConfirmOthersSheet
                completion={completion}
                role={othersOf}
                open
                onClose={() => setOthersOf(null)}
                onDone={() => void refresh()}
              />
            )}
          </section>

          <section
            ref={step2}
            data-step="2"
            className="flex scroll-mt-6 flex-col gap-4"
          >
            <h2 className={head}>{text("complete.step2", { name })}</h2>
            {step2Blocked ? (
              <InlineNotice
                variant="neutral"
                title={text(
                  step2Blocked === "notAccepted"
                    ? "complete.blocked.notAccepted"
                    : "complete.blocked.intake",
                  { name },
                )}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={reminding}
                    disabled={completion.remindedToday}
                    onClick={() => void remind()}
                  >
                    {text("complete.remind", { name })}
                  </Button>
                }
                body={
                  completion.remindedToday
                    ? text("status.step.remindLimit")
                    : undefined
                }
              />
            ) : !step1Done ? null : current ? (
              <QuestionStep
                key={current.id}
                completion={completion}
                question={current}
                total={total}
                onSave={(v, n) => save(current.id, v, n)}
              />
            ) : (
              // All confirmed: one card with a row per question, as the rows of step 1.
              <Card flush>
                <ul className="m-0 list-none divide-y divide-border-subtle p-0">
                  {personQuestions.map((q) => (
                    <li key={`${q.id}-${q.answer?.value ?? ""}`}>
                      <QuestionStep
                        completion={completion}
                        question={q}
                        total={total}
                        onSave={(v, n) => save(q.id, v, n)}
                        inRow
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>

          {/* Right above Bekijk de uitkomst and Later verder, what each means in one line. How far it is stands
              under the button while it waits, so it is said once. */}
          <footer
            data-completion-footer=""
            className="border-t border-border-subtle pt-4"
          >
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("complete.outcome.note")} {text("complete.later.note")}
            </p>
          </footer>
        </div>
      </PageShell>
    </div>
  );
}
