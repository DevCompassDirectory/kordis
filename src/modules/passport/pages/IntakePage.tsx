// F2 Ondernemers-intake on /paspoort/intake (step 1.3, ARCHITECTUUR 3.59). For a sole trader: the route
// sits behind SoleTraderLayout. Once a year, ten questions; a saved intake never changes, a new one is a
// new row. What is filled in stays in this browser until it is saved.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useSession } from "~/core/auth/session";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/intake";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { intakeStatus } from "~/core/status/intakeStatus";
import {
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { IntakeAnswers } from "~/modules/passport/components/IntakeAnswers";
import { IntakeHistory } from "~/modules/passport/components/IntakeHistory";
import { IntakeQuestion } from "~/modules/passport/components/IntakeQuestion";
import {
  fetchCurrentVersion,
  fetchIntakes,
  type IntakeRecord,
  type IntakeVersion,
  submitIntake,
} from "~/modules/passport/intake";
import {
  clearDraft,
  finalAnswers,
  type FormState,
  firstProblem,
  loadDraft,
  type Problem,
  questionChanges,
  type Renewal,
  saveDraft,
} from "~/modules/passport/intakeForm";

/** Where to go after saving: the page that sent you here, or the passport. */
function useReturnPath(): string {
  const location = useLocation();
  const from = (location.state as { from?: unknown } | null)?.from;
  return typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//")
    ? from
    : href("passport");
}

function IntakeForm({
  userId,
  version,
  latest,
  onSaved,
}: {
  userId: string;
  version: IntakeVersion;
  latest: IntakeRecord | null;
  onSaved: (validUntil: string) => void;
}) {
  const text = useText();
  const [state, setState] = useState<FormState>(
    () => loadDraft(userId, version.version) ?? { answers: {}, choices: {} },
  );
  const [problem, setProblem] = useState<{
    key: string;
    problem: Problem;
  } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const renewal: Renewal | null = useMemo(
    () =>
      latest
        ? {
            answers: latest.answers,
            changes: questionChanges(
              latest.version.questions,
              version.questions,
            ),
          }
        : null,
    [latest, version],
  );

  useEffect(
    () => saveDraft(userId, version.version, state),
    [userId, version.version, state],
  );

  function check() {
    const found = firstProblem(version.questions, state, renewal);
    setProblem(found);
    if (found) {
      const element = document.getElementById(`intake-${found.key}`);
      element?.scrollIntoView?.({ block: "start", behavior: "smooth" });
      element?.focus({ preventScroll: true });
      return;
    }
    setConfirming(true);
  }

  async function submit() {
    setFailed(false);
    const answer = await submitIntake(
      finalAnswers(version.questions, state, renewal),
    ).catch(() => null);
    setConfirming(false);
    if (answer?.outcome === "ok") {
      clearDraft(userId, version.version);
      onSaved(answer.validUntil);
    } else setFailed(true);
  }

  return (
    <Card>
      <form
        noValidate
        data-form="intake"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        {version.questions.map((q, index) => (
          <IntakeQuestion
            key={q.key}
            question={q}
            index={index}
            answer={state.answers[q.key]}
            problem={problem?.key === q.key ? problem.problem : null}
            onAnswer={(value) =>
              setState((s) => {
                const answers = { ...s.answers };
                if (value === undefined) delete answers[q.key];
                else answers[q.key] = value;
                return { ...s, answers };
              })
            }
            renewal={
              renewal && latest
                ? {
                    change: renewal.changes[q.key] ?? "new",
                    previous: renewal.answers[q.key],
                    filledAt: latest.filledAt,
                    choice: state.choices[q.key],
                    onChoose: (choice) =>
                      setState((s) => ({
                        ...s,
                        choices: { ...s.choices, [q.key]: choice },
                      })),
                  }
                : undefined
            }
          />
        ))}
        <div className="flex flex-col items-start gap-3 pt-5">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("intake.truth")}
          </p>
          {failed && (
            <InlineNotice
              variant="alert"
              title={text("common.state.failed.body")}
            />
          )}
          <Button type="submit" variant="primary">
            {text("intake.submit")}
          </Button>
        </div>
      </form>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={text("intake.confirm.title")}
        body={text("intake.confirm.body")}
        confirmVerb={text("intake.submit")}
        onConfirm={submit}
      />
    </Card>
  );
}

export default function IntakePage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const back = useReturnPath();
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const [editing, setEditing] = useState(false);
  const version = useQuery({
    queryKey: ["intakeVersion"],
    queryFn: fetchCurrentVersion,
    staleTime: Infinity,
  });
  const intakes = useQuery({
    queryKey: ["intakes", userId],
    queryFn: () => fetchIntakes(userId!),
    enabled: userId !== null,
  });

  const latest = intakes.data?.[0] ?? null;
  const status = intakeStatus(latest?.validUntil ?? null);
  const reading = latest !== null && status === "filled" && !editing;
  const statusLine = !latest
    ? text("status.intake.missing")
    : status === "expired"
      ? text("status.intake.expired", { date: formatDay(latest.validUntil) })
      : status === "renew"
        ? text("status.intake.renew", { until: formatDay(latest.validUntil) })
        : text("status.intake.filled", {
            date: formatMomentDate(latest.filledAt),
            until: formatDay(latest.validUntil),
          });

  function saved(validUntil: string) {
    toast.confirm(text("intake.saved", { until: formatDay(validUntil) }));
    void queryClient.invalidateQueries({ queryKey: ["intakes", userId] });
    void queryClient.invalidateQueries({ queryKey: ["intake", userId] });
    navigate(back);
  }

  // Renew or expired: the notice under the head says it and what to do, so no status line repeats it.
  const late = latest !== null && (status === "renew" || status === "expired");

  return (
    <div data-page="intake">
      <PageShell
        title={text("intake.title")}
        subtitle={intakes.data && !reading && !late ? statusLine : undefined}
        primaryAction={null}
        back={{ label: text("passport.title"), href: href("passport") }}
        width="form"
        notice={
          late && latest ? (
            <InlineNotice
              variant="alert"
              title={text(
                status === "expired"
                  ? "intake.renew.notice.expired"
                  : "intake.renew.notice.soon",
                { date: formatDay(latest.validUntil) },
              )}
            />
          ) : undefined
        }
      >
        {version.isError || intakes.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() =>
              void Promise.all([version.refetch(), intakes.refetch()])
            }
          />
        ) : !version.data || !intakes.data || !userId ? (
          <Skeleton shape="card" count={2} />
        ) : (
          <div className="flex flex-col gap-4" data-intake={status}>
            <div
              className="flex flex-col gap-2 text-[14px] leading-[22px]"
              data-block="intake-lead"
            >
              <p className="m-0">{text("intake.lead.1")}</p>
              <p className="m-0 text-text-secondary">{text("intake.lead.2")}</p>
              <p className="m-0 text-text-secondary">{text("intake.lead.3")}</p>
            </div>
            {reading && latest ? (
              // The intake that holds: its date is the head of the card, Opnieuw invullen on its right.
              <Card
                title={statusLine}
                as="h2"
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditing(true)}
                  >
                    {text("intake.read.again")}
                  </Button>
                }
              >
                <IntakeAnswers intake={latest} />
              </Card>
            ) : (
              <IntakeForm
                userId={userId}
                version={version.data}
                latest={latest}
                onSaved={saved}
              />
            )}
            <IntakeHistory
              intakes={reading ? intakes.data.slice(1) : intakes.data}
            />
          </div>
        )}
      </PageShell>
    </div>
  );
}
