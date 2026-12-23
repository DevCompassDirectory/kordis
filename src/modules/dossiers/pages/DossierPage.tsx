// E8 Dossierdetail (step 2.10, ARCHITECTUUR 3.71): the outcome with its grounds, the nine viewpoints with
// where every answer comes from, the notes and clauses at Aandachtspunten, the ways out at Twijfel, the
// terms and the decisions. The same page for the company and, once locked, for the zzp'er.
// Vastleggen, the documents and exporting come with 2.11, 2.12 and 2.16.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { OutcomeSummary } from "~/core/patterns/evidence/OutcomeSummary";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, Card, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { AttentionPanel } from "~/modules/dossiers/components/AttentionPanel";
import { DecisionList } from "~/modules/dossiers/components/DecisionList";
import { DoubtPanel } from "~/modules/dossiers/components/DoubtPanel";
import { ViewpointList } from "~/modules/dossiers/components/ViewpointList";
import { WithdrawDialog } from "~/modules/dossiers/components/WithdrawDialog";
import { type Dossier, fetchDossier } from "~/modules/dossiers/dossier";

export default function DossierPage() {
  const text = useText();
  const { id = "" } = useParams();
  const dossier = useQuery({ queryKey: ["dossier", id], queryFn: () => fetchDossier(id) });

  if (dossier.isSuccess && dossier.data === null) notFound();
  const d = dossier.data ?? null;

  let body;
  if (dossier.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void dossier.refetch()} />;
  } else if (!d) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else {
    body = <DossierBody dossier={d} />;
  }

  return (
    <div data-page="dossier">
      <PageShell
        title={d ? text("dossier.title", { name: d.personName, projectName: d.projectName }) : null}
        subtitle={d ? text("dossier.subtitle", { projectName: d.projectName, from: formatDay(d.startsOn), to: formatDay(d.endsOn) }) : undefined}
        back={d && d.viewer !== "worker" ? { label: text("complete.back"), href: href("projectPeople", { id: d.projectId }) } : undefined}
        primaryAction={null}
        width="content"
        notice={
          d?.state === "withdrawn" ? (
            <InlineNotice
              title={text("dossier.withdrawn.notice", { actor: d.withdrawnBy ?? "", date: d.withdrawnAt ? formatMomentDate(d.withdrawnAt) : "", reason: d.withdrawnReason ?? "" })}
              action={
                d.newDossierId ? (
                  <Button variant="secondary" size="sm" href={href("dossier", { id: d.newDossierId })}>
                    {text("dossier.withdrawn.new")}
                  </Button>
                ) : undefined
              }
            />
          ) : undefined
        }
      >
        {body}
      </PageShell>
    </div>
  );
}

function DossierBody({ dossier }: { dossier: Dossier }) {
  const text = useText();
  const queryClient = useQueryClient();
  const [withdrawing, setWithdrawing] = useState(false);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["dossier", dossier.id] });
  const draft = dossier.state === "draft";
  const completes = dossier.viewer !== "worker";
  const name = dossier.personName;

  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 text-[13px] text-text-secondary">
        {text(`status.dossier.${dossier.state}`)}
        {dossier.roles.length > 0 && <>{" · "}{dossier.roles.join(", ")}</>}
      </p>
      {dossier.viewer === "worker" && <p className="m-0 text-[14px] text-text-secondary">{text("dossier.worker.note", { orgName: dossier.orgName })}</p>}

      {dossier.outcome === null ? (
        draft && completes ? (
          <InlineNotice
            title={text("dossier.draft.todo")}
            action={
              <Button variant="secondary" size="sm" href={href("dossierComplete", { id: dossier.id })}>
                {text("dossier.draft.todo.link")}
              </Button>
            }
          />
        ) : null
      ) : (
        <Card>
          <OutcomeSummary
            outcome={dossier.outcome}
            viewpoints={dossier.viewpoints}
            roles={dossier.roles}
            source={dossier.source}
            assessment={dossier.lockedAt && dossier.lockedBy ? { state: "locked", by: { name: dossier.lockedBy }, at: dossier.lockedAt } : { state: "draft" }}
            size="lg"
          />
          {draft && completes && (
            <div className="mt-4">
              <Button variant="secondary" href={href("dossierComplete", { id: dossier.id })}>
                {text("dossier.edit")}
              </Button>
            </div>
          )}
        </Card>
      )}

      {draft && dossier.outcome === "doubt" && <DoubtPanel dossier={dossier} onSaved={refresh} />}
      {dossier.outcome === "attention" && <AttentionPanel dossierId={dossier.id} viewpoints={dossier.viewpoints} editable={draft && completes} onSaved={refresh} />}
      {dossier.viewpoints.length > 0 && <ViewpointList viewpoints={dossier.viewpoints} />}

      <section data-terms className="flex flex-col gap-2">
        <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.terms.title")}</h2>
        {dossier.terms.values ? (
          <>
            <p className="m-0 text-[13px] text-text-secondary">
              {dossier.terms.agreementName && dossier.terms.agreementSignedAt
                ? text("dossier.terms.agreement", { name: dossier.terms.agreementName, date: formatMomentDate(dossier.terms.agreementSignedAt) })
                : text("dossier.terms.job")}
            </p>
            <TermsSummary terms={dossier.terms.values} />
          </>
        ) : (
          <p className="m-0 text-[14px] text-text-secondary">{text("dossier.terms.none")}</p>
        )}
      </section>

      <DecisionList decisions={dossier.decisions} />

      {dossier.viewer === "project_lead" && <p className="m-0 text-[13px] text-text-muted">{text("dossier.lead.note")}</p>}
      {dossier.viewer === "manager" && dossier.state !== "withdrawn" && (
        <div>
          <Button variant="danger" onClick={() => setWithdrawing(true)}>
            {text("dossier.withdraw")}
          </Button>
        </div>
      )}
      {withdrawing && (
        <WithdrawDialog
          dossierId={dossier.id}
          name={name}
          onClose={() => setWithdrawing(false)}
          onDone={() => {
            setWithdrawing(false);
            refresh();
            void queryClient.invalidateQueries({ queryKey: ["projectPeople", dossier.projectId] });
          }}
        />
      )}
    </div>
  );
}
