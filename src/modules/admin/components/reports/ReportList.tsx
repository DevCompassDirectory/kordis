// The reports on T2 (T2 3, BH-2): Open or Alles, the newest first, each with what it is about, the version,
// the page, what was written, who reported it and when. Antwoorden on an open one.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type ContentReport, fetchReports } from "~/core/auth/admin";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { countryLabel } from "~/core/patterns";
import { Button, Card, ChoiceGroup, EmptyState, ErrorState, Field, Skeleton } from "~/core/ui";
import { Badge } from "~/modules/admin/components/Badge";
import { AnswerDialog } from "./AnswerDialog";

function ReportItem({ report, onAnswer }: { report: ContentReport; onAnswer: (subject: string) => void }) {
  const text = useText();
  const subject =
    report.kind === "country_rule" && report.country_code
      ? text("admin.reports.subject.rule", { name: report.subject, country: countryLabel(text, report.country_code) })
      : report.subject;
  return (
    <Card>
      <article data-report={report.id} className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
          <Badge>{text(`admin.reports.kind.${report.kind}`)}</Badge>
          <Badge>{text(`admin.reports.state.${report.state}`)}</Badge>
          {report.version && <span>{text("admin.reports.version", { version: report.version })}</span>}
          {report.page && <span>{text("admin.reports.page", { page: report.page })}</span>}
        </div>
        <h2 className="m-0 text-[15px] font-semibold">{subject}</h2>
        {report.source_url && (
          <p className="m-0 text-[13px]">
            <a href={report.source_url} target="_blank" rel="noreferrer">
              {text("common.source.link")}
            </a>
          </p>
        )}
        <p className="m-0 whitespace-pre-line text-[14px] leading-6">{report.message}</p>
        <p className="m-0 text-[13px] text-text-secondary">
          {text("admin.reports.by", { email: report.email, date: formatMomentDate(report.created_at) })}
        </p>
        {report.state === "answered" && report.answer && report.answered_at ? (
          <div className="border-t border-border-subtle pt-2">
            <p className="m-0 text-[13px] text-text-secondary">{text("admin.reports.answered", { date: formatMomentDate(report.answered_at) })}</p>
            <p className="m-0 whitespace-pre-line text-[14px] leading-6">{report.answer}</p>
          </div>
        ) : (
          <div>
            <Button variant="secondary" onClick={() => onAnswer(subject)}>
              {text("admin.reports.answer")}
            </Button>
          </div>
        )}
      </article>
    </Card>
  );
}

export function ReportList() {
  const text = useText();
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [answering, setAnswering] = useState<{ report: ContentReport; subject: string } | null>(null);
  const reports = useQuery({ queryKey: ["adminReports", filter], queryFn: () => fetchReports(filter === "open") });

  return (
    <div className="flex flex-col gap-4">
      <Field label={text("admin.reports.filter.label")}>
        <ChoiceGroup
          name="reports-filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: text("admin.reports.filter.open") },
            { value: "all", label: text("admin.reports.filter.all") },
          ]}
        />
      </Field>
      {reports.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void reports.refetch()} />
      ) : !reports.data ? (
        <Skeleton shape="card" />
      ) : reports.data.length === 0 ? (
        <EmptyState title={filter === "open" ? text("admin.reports.empty.open") : text("admin.reports.empty.all")} />
      ) : (
        <div className="flex flex-col gap-3">
          {reports.data.map((report) => (
            <ReportItem key={report.id} report={report} onAnswer={(subject) => setAnswering({ report, subject })} />
          ))}
        </div>
      )}
      {answering && (
        <AnswerDialog
          report={answering.report}
          subject={answering.subject}
          onClose={() => setAnswering(null)}
          onDone={() => void reports.refetch()}
        />
      )}
    </div>
  );
}
