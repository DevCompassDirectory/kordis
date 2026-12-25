// E8 Dossierdetail (step 2.10, ARCHITECTUUR 3.71): the outcome with its grounds, the nine viewpoints with
// where every answer comes from, the notes and clauses at Aandachtspunten, the ways out at Twijfel, the
// terms and the decisions. The same page for the company and, once locked, for the zzp'er.
// Vastleggen with the confirmation and its signatures came with 2.11 (ARCHITECTUUR 3.72); the worker's
// signing came with 2.12 and Exporteren, the bundle as a pdf, with 2.16 (ARCHITECTUUR 3.78).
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
import { DocumentList } from "~/modules/dossiers/components/DocumentList";
import { DoubtPanel } from "~/modules/dossiers/components/DoubtPanel";
import { ExportButton } from "~/modules/dossiers/components/ExportButton";
import { LockDialog } from "~/modules/dossiers/components/LockDialog";
import { SnapshotFacts } from "~/modules/dossiers/components/SnapshotFacts";
import { ViewpointList } from "~/modules/dossiers/components/ViewpointList";
import { WithdrawDialog } from "~/modules/dossiers/components/WithdrawDialog";
import { type Dossier, fetchDossier, lockDossier } from "~/modules/dossiers/dossier";

export default function DossierPage() {
  const text = useText();
  const { id = "" } = useParams();
  const dossier = useQuery({ queryKey: ["dossier", id], queryFn: () => fetchDossier(id) });
  const queryClient = useQueryClient();
  const [locking, setLocking] = useState(false);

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
        back={d && d.viewer !== "worker" ? { label: text("complete.back.dossiers"), href: href("projectDossiers", { id: d.projectId }) } : undefined}
        primaryAction={
          d && d.viewer === "manager" && d.state === "draft" && d.outcome !== null
            ? { label: text("dossier.lock"), onClick: () => setLocking(true) }
            : null
        }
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
          ) : d?.state === "locked" ? (
            <LockedNotice dossier={d} />
          ) : undefined
        }
      >
        {body}
      </PageShell>
      {locking && d && (
        <LockDialog
          dossierId={d.id}
          actor={d.viewerName}
          name={d.personName}
          onClose={() => setLocking(false)}
          onDone={() => {
            setLocking(false);
            void queryClient.invalidateQueries({ queryKey: ["dossier", d.id] });
            void queryClient.invalidateQueries({ queryKey: ["projectPeople", d.projectId] });
          }}
        />
      )}
    </div>
  );
}

/** Vastgelegd: by whom and when, and on whose signature it waits. Not ready yet: try again. */
function LockedNotice({ dossier }: { dossier: Dossier }) {
  const text = useText();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const title = text("dossier.locked.notice", { actor: dossier.lockedBy ?? "", date: dossier.lockedAt ? formatMomentDate(dossier.lockedAt) : "" });
  const confirmation = dossier.documents[0];
  if (!confirmation) {
    return (
      <InlineNotice
        title={title}
        body={text("dossier.lock.pending")}
        action={
          dossier.viewer === "manager" ? (
            <Button
              variant="secondary"
              size="sm"
              loading={busy}
              onClick={() => {
                setBusy(true);
                void lockDossier(dossier.id).finally(() => {
                  setBusy(false);
                  void queryClient.invalidateQueries({ queryKey: ["dossier", dossier.id] });
                });
              }}
            >
              {text("dossier.lock.retry")}
            </Button>
          ) : undefined
        }
      />
    );
  }
  const waiting = confirmation.signers.filter((s) => s.signedAt === null).map((s) => s.name);
  return <InlineNotice title={title} body={waiting.length > 0 ? text("dossier.locked.waiting", { name: waiting.join(", ") }) : text("dossier.locked.complete")} />;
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

      {dossier.facts && <SnapshotFacts facts={dossier.facts} name={name} />}
      {dossier.facts?.foreign && <InlineNotice title={text("dossier.foreign")} />}

      <DecisionList decisions={dossier.decisions} />

      {dossier.state !== "draft" && <DocumentList documents={dossier.documents} canWithdraw={dossier.viewer === "manager"} onChanged={refresh} />}
      {dossier.snapshotHash && <p className="m-0 font-mono text-[12px] text-text-muted">{text("dossier.locked.hash", { hash: dossier.snapshotHash.slice(0, 16) })}</p>}

      {dossier.viewer === "project_lead" && <p className="m-0 text-[13px] text-text-muted">{text("dossier.lead.note")}</p>}
      {dossier.viewer === "manager" && (dossier.lockedAt !== null || dossier.state !== "withdrawn") && (
        <div className="flex flex-wrap gap-2">
          {/* Exporteren for owner and planner once it was locked, also when withdrawn and after the subscription ended. */}
          {dossier.lockedAt !== null && <ExportButton dossierId={dossier.id} />}
          {dossier.state !== "withdrawn" && (
            <Button variant="danger" onClick={() => setWithdrawing(true)}>
              {text("dossier.withdraw")}
            </Button>
          )}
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
