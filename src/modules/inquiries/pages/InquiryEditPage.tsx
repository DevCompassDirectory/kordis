// E14 Uitvraag maken, /uitvragen/nieuw and for a concept /uitvragen/:id/bewerken (E14, ARCHITECTUUR 3.76).
// Since P.11 /uitvragen/nieuw asks the project first: a project with shifts asks from its Inhuur (the panel),
// one without shifts comes back here with ?project=. A concept per shift opens the panel in its project.
// Three blocks under each other: what, to whom, and sending. A concept is saved through save_inquiry_draft;
// sending saves first and then goes through send-inquiry, which makes one link per person. From E10 or E12
// people come along with ?verbinding=, from a role with ?rol=.
import "~/core/i18n/inquiries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { errorText } from "~/core/data/functionError";
import { today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton, useToast } from "~/core/ui";
import { ChooseProject } from "~/modules/inquiries/components/ChooseProject";
import { InquirySendBlock } from "~/modules/inquiries/components/InquirySendBlock";
import { WhatBlock } from "~/modules/inquiries/components/WhatBlock";
import { WhoBlock } from "~/modules/inquiries/components/WhoBlock";
import {
  askedDays,
  checkDraft,
  type DraftContext,
  type DraftField,
  type DraftForm,
  emptyDraft,
  fetchDraft,
  fetchDraftContext,
  formFromDraft,
  newLineKey,
  reachedPeople,
  saveDraft,
  sendInquiry,
} from "~/modules/inquiries/inquiries";

const errorKey: Record<DraftField, TextKey> = {
  title: "inquiry.new.error.title",
  message: "inquiry.new.error.message",
  deadline: "inquiry.new.error.deadline",
  items: "inquiry.new.error.items",
  who: "inquiry.new.error.who",
};

export default function InquiryEditPage() {
  const text = useText();
  const party = useActiveParty();
  const { id = null } = useParams();
  const [params] = useSearchParams();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const context = useQuery({
    queryKey: ["inquiryContext", orgId],
    queryFn: () => fetchDraftContext(orgId!),
    enabled: orgId !== null,
  });
  const draft = useQuery({
    queryKey: ["inquiryDraft", id],
    queryFn: () => fetchDraft(id!),
    enabled: id !== null,
  });
  const title = id ? text("inquiry.new.edit") : text("inquiry.new.title");

  // A concept per shift is edited in the panel in Inhuur of its project (E14 11).
  const shiftProject = draft.data?.perShift
    ? (draft.data.items[0]?.projectId ?? null)
    : null;
  if (shiftProject)
    return (
      <Navigate
        replace
        to={`${href("projectTeam", { id: shiftProject })}?uitvraag=${id}`}
      />
    );
  if (context.isError || draft.isError) {
    return (
      <PageShell title={title} primaryAction={null}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void context.refetch()}
        />
      </PageShell>
    );
  }
  if (
    party.status !== "ready" ||
    context.isPending ||
    (id !== null && draft.isPending)
  ) {
    return (
      <PageShell title={title} primaryAction={null}>
        <Skeleton shape="card" />
      </PageShell>
    );
  }
  // A new inquiry asks the project first (E13 10), unless it came for a project or a role without shifts.
  const project = params.get("project");
  const role = params.get("rol");
  const known = !!context.data?.projects.some(
    (p) => p.id === project || p.roles.some((r) => r.id === role),
  );
  if (id === null && !known)
    return (
      <ChooseProject
        party={party.party}
        connections={params.getAll("verbinding")}
      />
    );
  if (!context.data || (id !== null && !draft.data) || draft.data?.perShift) {
    return (
      <PageShell title={title} primaryAction={null}>
        <ErrorState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  // The chosen project first; the others stay, as E14 always had them.
  const chosenFirst = project
    ? {
        ...context.data,
        projects: [...context.data.projects].sort(
          (a, b) => Number(b.id === project) - Number(a.id === project),
        ),
      }
    : context.data;
  return (
    <Editor
      key={id ?? "new"}
      party={party.party}
      inquiryId={id}
      context={chosenFirst}
      initial={draft.data ? formFromDraft(draft.data) : null}
      title={title}
    />
  );
}

function Editor({
  party,
  inquiryId,
  context,
  initial,
  title,
}: {
  party: Parameters<typeof useHireState>[0];
  inquiryId: string | null;
  context: DraftContext;
  initial: DraftForm | null;
  title: string;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hire = useHireState(party);
  const [params] = useSearchParams();
  const [form, setForm] = useState<DraftForm>(() => {
    if (initial) return initial;
    const start = emptyDraft(context.feedbackDays);
    const role = params.get("rol");
    const project = context.projects.find((p) =>
      p.roles.some((r) => r.id === role),
    );
    const r = project?.roles.find((x) => x.id === role);
    return {
      ...start,
      connections: params
        .getAll("verbinding")
        .filter((c) => context.people.some((p) => p.connectionId === c)),
      lines:
        project && r
          ? [
              {
                key: newLineKey(),
                projectId: project.id,
                roleId: r.id,
                startsOn: r.startsOn,
                endsOn: r.endsOn,
                places: Math.max(1, r.needed - r.hired),
              },
            ]
          : [],
    };
  });
  const [id, setId] = useState(inquiryId);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"draft" | "send" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  // A new inquiry asks the right to hire; a concept can always be opened (E00 2, E14 5).
  if (inquiryId === null && hire && !hire.canHire) {
    return (
      <PageShell title={title} primaryAction={null}>
        <HireGate state={hire}>
          <Button variant="primary">{text("inquiries.create")}</Button>
        </HireGate>
      </PageShell>
    );
  }

  const errors = tried ? checkDraft(form, context) : [];
  const err = (f: DraftField) =>
    errors.includes(f) ? text(errorKey[f]) : undefined;
  const reached = reachedPeople(form, context);
  const firstDay =
    form.lines.length > 0
      ? form.lines
          .map((l) => context.projects.find((p) => p.id === l.projectId)!)
          .sort((a, b) => a.startsOn.localeCompare(b.startsOn))[0]!
      : null;
  const lateProject =
    firstDay && form.feedbackBy && form.feedbackBy > firstDay.startsOn
      ? firstDay.name
      : null;

  async function save(): Promise<string | null> {
    const result = await saveDraft(party.orgId, id, form);
    if (result.code !== "ok" || !result.inquiryId) {
      if (result.code === "invalid_input" && result.field) setTried(true);
      const e = errorText({ code: result.code as never });
      setFailed(text(e.key, e.values));
      return null;
    }
    setId(result.inquiryId);
    void queryClient.invalidateQueries({
      queryKey: ["inquiries", party.orgId],
    });
    return result.inquiryId;
  }

  async function onDraft() {
    setBusy("draft");
    setFailed(null);
    try {
      const saved = await save();
      if (saved) {
        toast.confirm(text("inquiry.new.saved"));
        if (!inquiryId)
          void navigate(href("inquiryEdit", { id: saved }), { replace: true });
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
    if (checkDraft(form, context).length > 0) return;
    setBusy("send");
    try {
      const saved = await save();
      if (!saved) return;
      const sent = await sendInquiry(saved);
      if (!sent.ok) {
        const e = errorText(sent.error);
        setFailed(
          sent.error.code === "invalid_input" && sent.error.field
            ? text(errorKey[sent.error.field as DraftField] ?? e.key)
            : text(e.key, e.values),
        );
        return;
      }
      void queryClient.invalidateQueries({
        queryKey: ["inquiries", party.orgId],
      });
      toast.confirm(text("inquiry.new.done", { count: sent.data.sent }));
      void navigate(href("inquiry", { id: saved }), { replace: true });
    } catch {
      setFailed(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <PageShell
      title={title}
      primaryAction={null}
      back={{ label: text("inquiries.title"), href: href("inquiries") }}
    >
      <div data-page="inquiry-edit" className="flex flex-col gap-4">
        <WhatBlock
          projects={context.projects}
          lines={form.lines}
          onChange={(lines) => setForm({ ...form, lines })}
          error={err("items")}
        />
        <WhoBlock
          context={context}
          days={askedDays(form.lines)}
          projectIds={form.lines.map((l) => l.projectId)}
          chosen={form.connections}
          onChange={(connections) => setForm({ ...form, connections })}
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
          errors={{
            title: err("title"),
            message: err("message"),
            deadline: err("deadline"),
          }}
          busy={busy}
          onDraft={() => void onDraft()}
          onSend={() => void onSend()}
          failed={failed}
        />
      </div>
    </PageShell>
  );
}
