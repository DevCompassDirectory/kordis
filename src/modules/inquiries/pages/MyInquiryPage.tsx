// F8 Uitvraag beantwoorden, /mijn-uitvragen/:id (F8, ARCHITECTUUR 3.76): the same answer as D4, in the app, with
// per shift what clashes in his own diary. Answering goes through respond-to-inquiry. Since U.8 every inquiry
// belongs to a project: the answer is that of U.5.
import "~/core/i18n/inquiries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import type { FunctionError } from "~/core/data/callFunction";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { ErrorState, Skeleton, useToast } from "~/core/ui";
import { isProjectAsk, sendAnswers, takeChoices } from "~/modules/inquiries/askAnswer";
import { AskAnswer } from "~/modules/inquiries/components/askAnswer/AskAnswer";
import { fetchMyInquiry, type MyInquiry } from "~/modules/inquiries/inquiries";
import { fetchOwnTerms, saveOwnTerms } from "~/modules/passport";
import { formatDay } from "~/core/i18n/format";

/** An inquiry of a project (U.5): per shift Ja, Nee or other times, with his terms from Mijn voorwaarden. */
function ProjectAskAnswer({ inquiry }: { inquiry: MyInquiry }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const sets = useQuery({ queryKey: ["ownTerms", orgId], queryFn: () => fetchOwnTerms(orgId!), enabled: orgId !== null });
  const [kept] = useState(() => takeChoices(inquiry.id));
  if (sets.isError) return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void sets.refetch()} />;
  if (!sets.data) return <Skeleton shape="card" />;
  return (
    <AskAnswer
      inquiry={inquiry}
      kept={kept}
      ownSets={sets.data}
      onSaveFirstTerms={async (name, terms) => {
        try {
          const saved = await saveOwnTerms(orgId!, null, name, terms);
          if (saved.outcome !== "ok") return false;
          await sets.refetch();
          toast.confirm(text("askAnswer.terms.none.done"));
          return true;
        } catch {
          return false;
        }
      }}
      send={async (answers) => {
        try {
          const result = await sendAnswers(inquiry.id, answers);
          if (!result.ok) {
            if (result.error.code === "conflict") void queryClient.invalidateQueries({ queryKey: ["myInquiry", inquiry.id] });
            return askProblem(result.error, inquiry, text);
          }
          const until = result.data.validUntil;
          toast.confirm([text("askAnswer.sent", { orgName: inquiry.orgName }), until ? text("askAnswer.sent.hold", { date: formatDay(until) }) : ""].filter(Boolean).join(" "));
          void queryClient.invalidateQueries({ queryKey: ["myInquiries"] });
          void queryClient.invalidateQueries({ queryKey: ["myInquiry", inquiry.id] });
          return null;
        } catch {
          return text("askAnswer.error.failed");
        }
      }}
    />
  );
}

/** The text for what respond-to-inquiry says no to on an inquiry of a project (D4 5). */
export function askProblem(error: FunctionError, inquiry: MyInquiry, text: (key: TextKey, values?: Record<string, string | number>) => string): string {
  const orgName = inquiry.orgName;
  if (error.code === "conflict" && error.reason === "closed") return text("askAnswer.error.closed");
  if (error.code === "conflict" && error.reason === "decided") return text("askAnswer.error.decided", { orgName });
  if (error.code === "conflict" && error.reason === "lapsed") return text("askAnswer.error.lapsed");
  if (error.code === "conflict" && error.reason === "changed") return text("askAnswer.error.changed", { orgName });
  if (error.code === "invalid_input" && error.field === "terms") return text("askAnswer.error.terms");
  if (error.code === "invalid_input" && error.field === "agreement") return text("askAnswer.error.agreement");
  if (error.code === "invalid_input" && error.field === "times") return text("askAnswer.error.times");
  return text("askAnswer.error.failed");
}

export default function MyInquiryPage() {
  const text = useText();
  const { id = "" } = useParams();
  const inquiry = useQuery({ queryKey: ["myInquiry", id], queryFn: () => fetchMyInquiry(id) });

  if (inquiry.isError) {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void inquiry.refetch()} />
      </PageShell>
    );
  }
  if (inquiry.isPending) {
    return (
      <PageShell title={null} primaryAction={null}>
        <Skeleton shape="card" />
      </PageShell>
    );
  }
  if (!inquiry.data || !isProjectAsk(inquiry.data)) {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  const data = inquiry.data;
  const key = data.items.map((it) => it.response?.changedAt ?? it.response?.respondedAt ?? "").join();
  return (
    <PageShell title={null} primaryAction={null} back={{ label: text("askAnswer.list.title"), href: href("myInquiries") }}>
      <div data-page="my-inquiry" className="max-w-[1040px]">
        <ProjectAskAnswer key={key} inquiry={data} />
      </div>
    </PageShell>
  );
}
