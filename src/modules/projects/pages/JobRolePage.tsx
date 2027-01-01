// De rol op je klus (E11 in een keten, P.23). A zzp'er who takes someone along gives him a role of his own business
// (E6 in de keten). The project is the company's, so he does not see its pages; here, under his own job, he answers
// the eleven questions of that role, once for whoever he takes along in it. Each choice is saved at once, a note a
// moment after the last key (answer_role_question). Then on to the dossier (F4 9, E9).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { PageShell } from "~/core/layout";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton, useToast } from "~/core/ui";
import { choose, confirmAll, draftFrom, nextOpen, type RoleDraft, setNote } from "~/modules/projects/components/role/roleDraft";
import { RoleQuestionsList } from "~/modules/projects/components/role/RoleQuestionsList";
import { answerQuestion, fetchRoleQuestions, type RoleQuestion } from "~/modules/projects/roles";
import { roleKey, useRole } from "~/modules/projects/useRoles";

export default function JobRolePage() {
  const text = useText();
  const { id, roleId } = useParams();
  const role = useRole(roleId);
  const questions = useQuery({
    queryKey: ["roleQuestions", roleId],
    queryFn: () => fetchRoleQuestions(roleId!),
    enabled: Boolean(roleId),
  });
  if (role.isSuccess && role.data === null) notFound();
  const back = { label: text("hire.chain.back"), href: href("job", { id: id ?? "" }) };

  let body;
  if (role.isError || questions.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => {
          void role.refetch();
          void questions.refetch();
        }}
      />
    );
  } else if (!role.data || !questions.data) {
    body = <Skeleton shape="card" />;
  } else {
    body = (
      <div data-page="job-role" className="flex max-w-[720px] flex-col gap-6">
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("hire.chain.role.body")}</p>
        <Answers key={role.data.id} roleId={role.data.id} initial={draftFrom(role.data)} questions={questions.data} />
        <div>
          <Button variant="secondary" href={href("job", { id: id ?? "" })}>
            {text("hire.chain.role.toDossier")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PageShell title={role.data?.name ?? null} primaryAction={null} back={back}>
      {body}
    </PageShell>
  );
}

function Answers({ roleId, initial, questions }: { roleId: string; initial: RoleDraft; questions: RoleQuestion[] }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(initial);
  const [open, setOpen] = useState<string | null>(null);
  const pending = useRef<{ questionId: string; value: string; note: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const order = questions.map((q) => q.id);

  const send = async (questionId: string, value: string, note: string) => {
    try {
      const outcome = await answerQuestion(roleId, questionId, value, note.trim());
      if (outcome !== "ok") throw new Error(outcome);
      void queryClient.invalidateQueries({ queryKey: roleKey(roleId) });
    } catch {
      toast.problem(text("common.error.generic"));
    }
  };
  /** Send a note that is still waiting now, or with drop forget it because a choice sends it along. */
  const flush = (drop = false) => {
    const waiting = pending.current;
    if (!waiting) return;
    clearTimeout(waiting.timer);
    pending.current = null;
    if (!drop) void send(waiting.questionId, waiting.value, waiting.note);
  };
  // A note waiting to go is sent when the page closes, so nothing typed is lost.
  useEffect(
    () => () => {
      const waiting = pending.current;
      if (!waiting) return;
      clearTimeout(waiting.timer);
      void answerQuestion(roleId, waiting.questionId, waiting.value, waiting.note.trim());
    },
    [roleId],
  );

  return (
    <RoleQuestionsList
      questions={questions}
      answers={draft.answers}
      review={draft.review}
      open={open}
      onOpen={setOpen}
      onChoose={(questionId, value) => {
        flush(pending.current?.questionId === questionId);
        const next = choose(draft, questionId, value);
        setDraft(next);
        setOpen(nextOpen(order, next, questionId));
        void send(questionId, value, next.answers[questionId]?.note ?? "");
      }}
      onConfirmAll={() => {
        // A note still waiting goes first. Its question is checked already (setNote), so it is not sent twice.
        flush();
        const checked = draft.review.filter((id) => draft.answers[id]);
        setDraft(confirmAll(draft));
        setOpen(null);
        for (const id of checked) void send(id, draft.answers[id]!.value, draft.answers[id]!.note);
      }}
      onNote={(questionId, note) => {
        const next = setNote(draft, questionId, note);
        setDraft(next);
        const answer = next.answers[questionId];
        if (!answer) return;
        flush(pending.current?.questionId === questionId);
        pending.current = { questionId, value: answer.value, note, timer: setTimeout(() => flush(), 800) };
      }}
    />
  );
}
