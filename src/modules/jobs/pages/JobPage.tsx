// F4 Klusdetail, /klussen/:id (F4, ARCHITECTUUR 3.68). The same job as D2, in the app: on top what is asked
// of him now, then the job, the terms, the certificates and the messages. While the job waits on his answer,
// the buttons of D2 stand on top. A job of someone else does not exist for him (F4 5). The dossier links to
// E8 after locking (2.11). The chat of the project (J4) follows the messages since P.14. Abroad came with 2.13; his own people come with their step. Ik kan toch niet came with 2.8 (ARCHITECTUUR 3.69).
import "~/core/i18n/jobs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import type { TextKey } from "~/core/i18n/resources";
import { Band, DetailLayout } from "~/core/patterns";
import { jobBlock } from "~/modules/jobs/components/block";
import { EmptyState, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { CrewBlock } from "~/modules/jobs/components/CrewBlock";
import { JobDocuments } from "~/modules/jobs/components/JobDocuments";
import { JobDossierBlock } from "~/modules/jobs/components/JobDossierBlock";
import { JobAbroad } from "~/modules/jobs/components/JobAbroad";
import { JobActions } from "~/modules/jobs/components/JobActions";
import { JobMessages } from "~/modules/jobs/components/JobMessages";
import { JobRequired } from "~/modules/jobs/components/JobRequired";
import { JobRoles } from "~/modules/jobs/components/JobRoles";
import { JobShifts } from "~/modules/jobs/components/JobShifts";
import { JobShiftTimes } from "~/modules/jobs/components/JobShiftTimes";
import { JobChainReplacements } from "~/modules/jobs/components/JobChainReplacements";
import { JobReplacements } from "~/modules/jobs/components/JobReplacements";
import { JobSignOff } from "~/modules/jobs/components/JobSignOff";
import { JobTerms } from "~/modules/jobs/components/JobTerms";
import { JobTodo } from "~/modules/jobs/components/JobTodo";
import { JobWhat } from "~/modules/jobs/components/JobWhat";
import { JobWithdraw } from "~/modules/jobs/components/JobWithdraw";
import { fetchJobAbroad } from "~/core/data/abroad";
import { chatOpen, fetchJob, stageWords } from "~/modules/jobs/jobs";
import { JobChat } from "~/modules/messages";

export default function JobPage() {
  const { id } = useParams();
  const text = useText();
  const toast = useToast();
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const queryClient = useQueryClient();
  const job = useQuery({ queryKey: ["job", id], queryFn: () => fetchJob(id!), enabled: Boolean(id) });
  const abroad = useQuery({ queryKey: ["jobAbroad", id], queryFn: () => fetchJobAbroad(id!), enabled: Boolean(id) });
  const back = { label: text("jobs.title"), href: href("jobs") };

  if (job.isError) {
    return (
      <PageShell title={text("jobs.title")} primaryAction={null} back={back}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void job.refetch()} />
      </PageShell>
    );
  }
  if (job.isPending) {
    return (
      <PageShell title={null} primaryAction={null} back={back}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const j = job.data;
  if (!j) {
    return (
      <PageShell title={text("jobs.title")} primaryAction={null} back={back}>
        <EmptyState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  const refresh = () => {
    void job.refetch();
    void queryClient.invalidateQueries({ queryKey: ["jobReplacements", j.id] });
  };
  const waiting = j.state === "sent" && !j.past;
  const stage = j.stage ? stageWords(j.stage) : null;

  const roleTitle = j.roles.map((r) => r.name).join(", ") || j.projectName;
  const facts = [
    text(`status.booking.${j.state}` as TextKey),
    text("job.days", { from: formatDay(j.startsOn), to: formatDay(j.endsOn) }),
    ...(j.city ? [j.city] : []),
  ];
  // What he has to do stands on the right on a laptop, and first on a phone (D.8, ARCHITECTUUR 3.140).
  const aside = (
    <div className="flex flex-col gap-4">
      {waiting && (
        <div className={jobBlock}>
          <JobActions
            job={j}
            unchecked={unchecked}
            answer={{ bookingId: j.id }}
            onAccepted={() => {
              toast.confirm(text("job.accepted", { orgName: j.orgName }));
              refresh();
            }}
            onDeclined={() => {
              toast.confirm(text("job.declined", { orgName: j.orgName }));
              refresh();
            }}
            onProposed={refresh}
          />
        </div>
      )}
      {j.state === "accepted" && !j.past && <JobTodo job={j} />}
      {j.state === "accepted" && <JobDocuments bookingId={j.id} />}
      {j.state === "accepted" && !j.past && (
        // Afmelden and Ik kan toch niet in one card: what he does when he cannot (D.8).
        <div data-job-block="leave" className={jobBlock}>
          <JobSignOff job={j} onDone={refresh} inCard />
          <JobWithdraw job={j} onDone={refresh} />
        </div>
      )}
      {j.state === "accepted" && !j.crewJob && <JobReplacements bookingId={j.id} orgName={j.orgName} />}
      <JobWhat job={j} compact />
    </div>
  );

  return (
    <PageShell title={null} titleInBody pageName={j.projectName} primaryAction={null} back={back} width="wide">
      <div data-page-job={j.state} data-stage={j.stage ?? ""} className="flex flex-col gap-4">
        {/* The head is the title of the page, with the project in its top line, as in the proef (D.8). */}
        <Band
          as="h1"
          from={`${j.orgName} · ${j.projectName}`}
          title={roleTitle}
          body={stage ? text(stage.label, { orgName: j.orgName }) : undefined}
          facts={facts}
        />
        {j.state === "cancelled" &&
          (j.cancelledBySide === "worker" ? (
            <InlineNotice title={text("job.cancelled.byYou", { date: formatMomentDate(j.cancelledAt ?? "") })} />
          ) : (
            <InlineNotice
              title={text("job.cancelled.byOrg", { orgName: j.orgName, date: formatMomentDate(j.cancelledAt ?? "") })}
              body={j.cancelReason ? text("job.cancelled.byOrg.reason", { reason: j.cancelReason }) : undefined}
            />
          ))}
        {j.state === "declined" && <InlineNotice title={text("job.declined", { orgName: j.orgName })} />}
        {j.past && <InlineNotice title={text("job.past")} />}
        <DetailLayout wide asideFirstOnPhone aside={aside}>
          <div className="flex flex-col gap-4">
            <JobShifts
              job={j}
              picking={waiting ? { unchecked, setUnchecked } : undefined}
              onChanged={refresh}
              footer={<JobShiftTimes job={j} onChanged={refresh} inCard />}
            />
            {j.state === "accepted" && <JobDossierBlock bookingId={j.id} orgName={j.orgName} />}
            <JobTerms job={j} />
            <JobRoles job={j} />
            <JobRequired job={j} />
            {abroad.data && (j.state === "sent" || j.state === "accepted") && (
              <JobAbroad
                abroad={abroad.data}
                orgName={j.orgName}
                bookingId={j.id}
                accepted={j.state === "accepted" && !j.past}
                onChanged={() => void abroad.refetch()}
              />
            )}
            {j.state === "accepted" && !j.past && <JobChainReplacements bookingId={j.id} />}
            {j.state === "accepted" && !j.past && <CrewBlock jobId={j.id} />}
            <JobMessages job={j} onSent={refresh} />
            {/* The chat of the project (J4), never on a crew job: crewleden do not read along (J4 7). */}
            {!j.crewJob && (j.state === "sent" || j.state === "accepted") && (
              <div className={jobBlock}>
                <JobChat projectId={j.projectId} readable={j.state === "accepted" && chatOpen(j)} />
              </div>
            )}
          </div>
        </DetailLayout>
      </div>
    </PageShell>
  );
}
