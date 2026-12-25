// F8 Uitvraag beantwoorden, /mijn-uitvragen/:id (F8, ARCHITECTUUR 3.76): the same list as D4, in the app, with
// per line what clashes in his own diary. Answering goes through respond-to-inquiry. The small calendar
// beside the list comes with the agenda (G1). An inquiry per shift or per day (P.11) gets the list per project of D4 10.
import "~/core/i18n/inquiries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import { errorText } from "~/core/data/functionError";
import type { FunctionError } from "~/core/data/callFunction";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { ErrorState, Skeleton } from "~/core/ui";
import { AnswerList } from "~/modules/inquiries/components/AnswerList";
import { isShiftInquiry, ShiftAnswerList } from "~/modules/inquiries/components/ShiftAnswerList";
import { fetchMyInquiry, type MyInquiry, respond, respondShifts } from "~/modules/inquiries/inquiries";

/** The text for what respond-to-inquiry says no to (D4 5). */
export function answerProblem(error: FunctionError, inquiry: MyInquiry, text: (key: TextKey, values?: Record<string, string | number>) => string): string {
  if (error.code === "conflict" && error.reason === "closed") return text("answer.closed");
  if (error.code === "conflict" && error.reason === "lapsed") return text("answer.lapsedAll", { orgName: inquiry.orgName });
  if (error.code === "conflict" && error.reason === "decided") return text("answer.error.decided");
  const e = errorText(error);
  return text(e.key, e.values);
}

export default function MyInquiryPage() {
  const text = useText();
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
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
  if (!inquiry.data) {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  const data = inquiry.data;
  const key = data.items.map((it) => it.response?.changedAt ?? it.response?.respondedAt ?? "").join();
  async function answered(result: Awaited<ReturnType<typeof respond>>): Promise<"ok" | string> {
    if (!result.ok) {
      if (result.error.code === "conflict") void queryClient.invalidateQueries({ queryKey: ["myInquiry", id] });
      return answerProblem(result.error, data, text);
    }
    void queryClient.invalidateQueries({ queryKey: ["myInquiries"] });
    return "ok";
  }
  return (
    <PageShell title={null} primaryAction={null} back={{ label: text("myInquiries.title"), href: href("myInquiries") }}>
      <div data-page="my-inquiry" className="max-w-[720px]">
        {isShiftInquiry(data) ? (
          <ShiftAnswerList
            key={key}
            inquiry={data}
            editable
            onSend={async (replies, projects) => {
              try {
                return await answered(await respondShifts(data.id, data, replies, projects));
              } catch {
                return text("common.error.generic");
              }
            }}
          />
        ) : (
          <AnswerList
            key={key}
            inquiry={data}
            editable
            onSend={async (replies) => {
              try {
                return await answered(await respond(data.id, replies, data));
              } catch {
                return text("common.error.generic");
              }
            }}
          />
        )}
      </div>
    </PageShell>
  );
}
