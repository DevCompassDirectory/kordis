// E8 Dossierdetail (step 2.10, ARCHITECTUUR 3.71): the outcome with its grounds, the nine viewpoints with
// where every answer comes from, the notes and clauses at Aandachtspunten, the ways out at Twijfel, the
// terms and the decisions. The same page for the company and, once locked, for the zzp'er.
// Vastleggen with the confirmation and its signatures came with 2.11 (ARCHITECTUUR 3.72); the worker's
// signing came with 2.12 and Exporteren, the bundle as a pdf, with 2.16 (ARCHITECTUUR 3.78).
// Since 26-12 every part is a card with its title in the header, as on the Startpunt, and the head says where
// it stands: Vastleggen or Exporteren top right, Dossier intrekken in Meer, the state of the whole under it.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { useParams } from "react-router";
// The head of the zzp'er uses the words of his job (D.8).
import "~/core/i18n/jobs";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { type PageAction, PageShell } from "~/core/layout";
import { DetailLayout, InviteHead, PropertiesPanel } from "~/core/patterns";
import { OutcomeSummary } from "~/core/patterns/evidence/OutcomeSummary";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  Dropdown,
  ErrorState,
  InlineNotice,
  Pill,
  Skeleton,
} from "~/core/ui";
import { AttentionPanel } from "~/modules/dossiers/components/AttentionPanel";
import { DecisionList } from "~/modules/dossiers/components/DecisionList";
import { DocumentList } from "~/modules/dossiers/components/DocumentList";
import { DoubtPanel } from "~/modules/dossiers/components/DoubtPanel";
import { LockDialog } from "~/modules/dossiers/components/LockDialog";
import { SnapshotFacts } from "~/modules/dossiers/components/SnapshotFacts";
import { ViewpointList } from "~/modules/dossiers/components/ViewpointList";
import { WithdrawDialog } from "~/modules/dossiers/components/WithdrawDialog";
import {
  type Dossier,
  fetchDossier,
  lockDossier,
} from "~/modules/dossiers/dossier";
import { useDossierExport } from "~/modules/dossiers/useDossierExport";

export default function DossierPage() {
  const text = useText();
  const { id = "" } = useParams();
  const dossier = useQuery({
    queryKey: ["dossier", id],
    queryFn: () => fetchDossier(id),
  });
  const queryClient = useQueryClient();
  const [locking, setLocking] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const exporting = useDossierExport(id);

  if (dossier.isSuccess && dossier.data === null) notFound();
  const d = dossier.data ?? null;
  const refresh = (projectId: string) => {
    void queryClient.invalidateQueries({ queryKey: ["dossier", id] });
    void queryClient.invalidateQueries({
      queryKey: ["projectPeople", projectId],
    });
  };

  let body;
  if (dossier.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void dossier.refetch()}
      />
    );
  } else if (!d) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else {
    body = <DossierBody dossier={d} notice={noticeLines(d, text)} />;
  }

  // Owner and planner decide; who leads the project reads (E8 5).
  const manages = d?.viewer === "manager";
  const draft = d?.state === "draft";
  // Locking waits for a decision at Twijfel: Toch doorgaan (lock_dossier, decision_required).
  const waitsForDecision = d?.outcome === "doubt" && !d.proceeded;
  let primaryAction: PageAction | null = null;
  if (d && manages && draft && d.outcome !== null) {
    primaryAction = {
      label: text("dossier.lock"),
      onClick: () => setLocking(true),
      disabled: waitsForDecision,
      disabledReason: waitsForDecision
        ? text("dossier.doubt.blocked")
        : undefined,
    };
  } else if (d && draft && d.outcome === null && d.viewer !== "worker") {
    // Not completed yet: the one way on is afronden (E8 5).
    primaryAction = {
      label: text("dossier.draft.todo.link"),
      href: href("dossierComplete", { id: d.id }),
    };
  }
  // Exporteren for owner and planner once it was locked, also when withdrawn and after the subscription ended.
  const secondaryAction: PageAction | undefined =
    d && manages && d.lockedAt !== null ? exporting : undefined;
  // Intrekken ends the dossier and is rare: in Meer next to the title, with a line above it (rule 2).
  const menu =
    d && manages && d.state !== "withdrawn" ? (
      <Dropdown
        align="end"
        trigger={text("common.more")}
        items={[
          {
            label: text("dossier.withdraw"),
            onSelect: () => setWithdrawing(true),
            danger: true,
            divider: true,
          },
        ]}
      />
    ) : undefined;

  return (
    <div data-page="dossier">
      {/* The head with the gradient is the title, for everyone who reads the dossier (D.8). */}
      <PageShell
        title={null}
        titleInBody={Boolean(d)}
        pageName={
          d
            ? text("dossier.title", {
                name: d.personName,
                projectName: d.projectName,
              })
            : undefined
        }
        // The back link names the project: Dossiers in the top bar goes to the overview of all dossiers.
        back={
          d && d.viewer !== "worker"
            ? {
                label: d.parentBookingId
                  ? text("dossier.back.job")
                  : text("dossier.back.project", { project: d.projectName }),
                href: d.parentBookingId
                  ? href("job", { id: d.parentBookingId })
                  : href("projectDossiers", { id: d.projectId }),
              }
            : undefined
        }
        titleAside={menu}
        primaryAction={primaryAction}
        secondaryAction={secondaryAction}
        width="wide"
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
            refresh(d.projectId);
          }}
        />
      )}
      {withdrawing && d && (
        <WithdrawDialog
          dossierId={d.id}
          name={d.personName}
          onClose={() => setWithdrawing(false)}
          onDone={() => {
            setWithdrawing(false);
            refresh(d.projectId);
          }}
        />
      )}
    </div>
  );
}

/**
 * The roles and the days: the person and the project already stand in the title (E8 3.1). The days as
 * everywhere in the app (common.period, as Period writes them): the year once when both days fall in it, one
 * day when it is one day.
 */
function subtitleOf(d: Dossier, text: ReturnType<typeof useText>): string {
  const to = formatDay(d.endsOn);
  const from = formatDay(d.startsOn);
  const period =
    d.startsOn === d.endsOn
      ? to
      : text("common.period", {
          from:
            d.startsOn.slice(0, 4) === d.endsOn.slice(0, 4)
              ? from.slice(0, 5)
              : from,
          to,
        });
  return d.roles.length > 0
    ? text("dossier.subtitle", { roles: d.roles.join(", "), period })
    : period;
}

/**
 * The state of the whole, under the head (rule 10): withdrawn, on whose signature it waits, or that it is not
 * completed yet. Who locked it and when stands at the outcome, and that both signed stands at the document, so
 * a locked and signed dossier has no line here (E08 3). For who leads the project, that locking waits for a
 * decision; for a party abroad, which rules the dossier follows. For the zzp'er and for who leads the project
 * a line says how they read it. Empty when there is nothing to say, so the page then has no notice at all.
 */
function noticeLines(
  dossier: Dossier,
  text: ReturnType<typeof useText>,
): string[] {
  const lines: string[] = [];
  if (dossier.state === "withdrawn") {
    lines.push(
      text("dossier.withdrawn.notice", {
        actor: dossier.withdrawnBy ?? "",
        date: dossier.withdrawnAt ? formatMomentDate(dossier.withdrawnAt) : "",
        reason: dossier.withdrawnReason ?? "",
      }),
    );
  } else if (dossier.state === "locked") {
    const confirmation = dossier.documents[0];
    const waiting = (confirmation?.signers ?? [])
      .filter((s) => s.signedAt === null)
      .map((s) => s.name);
    if (!confirmation) lines.push(text("dossier.lock.pending"));
    else if (waiting.length > 0)
      lines.push(text("dossier.locked.waiting", { name: waiting.join(", ") }));
  } else if (dossier.outcome === null && dossier.viewer !== "worker") {
    lines.push(text("dossier.draft.todo"));
  } else if (
    dossier.viewer === "project_lead" &&
    dossier.outcome === "doubt" &&
    !dossier.proceeded
  ) {
    // The manager reads this under Vastleggen; who leads the project has no Vastleggen, so it stands here.
    lines.push(text("dossier.doubt.blocked"));
  }
  if (dossier.facts?.foreign) lines.push(text("dossier.foreign"));
  if (dossier.viewer === "worker")
    lines.push(text("dossier.worker.note", { orgName: dossier.orgName }));
  if (dossier.viewer === "project_lead") lines.push(text("dossier.lead.note"));
  return lines;
}

function PageNotice({ dossier, lines }: { dossier: Dossier; lines: string[] }) {
  const text = useText();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  let action: ReactNode;
  if (dossier.state === "withdrawn" && dossier.newDossierId) {
    action = (
      <Button
        variant="secondary"
        size="sm"
        href={href("dossier", { id: dossier.newDossierId })}
      >
        {text("dossier.withdrawn.new")}
      </Button>
    );
  } else if (
    dossier.state === "locked" &&
    !dossier.documents[0] &&
    dossier.viewer === "manager"
  ) {
    // Locked, but the confirmation was not made: try again (E8 5).
    action = (
      <Button
        variant="secondary"
        size="sm"
        loading={busy}
        onClick={() => {
          setBusy(true);
          void lockDossier(dossier.id).finally(() => {
            setBusy(false);
            void queryClient.invalidateQueries({
              queryKey: ["dossier", dossier.id],
            });
          });
        }}
      >
        {text("dossier.lock.retry")}
      </Button>
    );
  }

  const [first, ...rest] = lines;
  return (
    <InlineNotice
      variant="neutral"
      title={first!}
      body={
        rest.length > 0 ? (
          <div className="flex flex-col gap-0.5">
            {rest.map((line) => (
              <p key={line} className="m-0">
                {line}
              </p>
            ))}
          </div>
        ) : undefined
      }
      action={action}
    />
  );
}

function DossierBody({ dossier, notice }: { dossier: Dossier; notice: string[] }) {
  const text = useText();
  const queryClient = useQueryClient();

  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: ["dossier", dossier.id] });
  const draft = dossier.state === "draft";
  const completes = dossier.viewer !== "worker";
  const name = dossier.personName;

  // One block of properties, beginning at the height of the first card (rule 7). The roles and the days
  // stand under the title, the person and the project in it.
  const aside = (
    <PropertiesPanel
      blocks={[
        {
          key: "dossier",
          title: text("dossier.aside.title"),
          rows: [
            {
              label: text("dossier.aside.state"),
              value: (
                <Pill
                  tone={
                    dossier.state === "locked"
                      ? "brand"
                      : dossier.state === "withdrawn"
                        ? "neutral"
                        : "lila"
                  }
                >
                  {text(`status.dossier.${dossier.state}`)}
                </Pill>
              ),
            },
            ...(dossier.snapshotHash
              ? [
                  {
                    label: text("dossier.aside.hash"),
                    value: (
                      <span className="font-mono text-[12px] leading-5 break-all">
                        {dossier.snapshotHash.slice(0, 16)}
                      </span>
                    ),
                  },
                ]
              : []),
          ],
        },
      ]}
    />
  );

  // The head as on his job: for the zzp'er Het dossier, for the company the person (D.8, ARCHITECTUUR 3.140).
  const worker = dossier.viewer === "worker";
  const head = (
    <InviteHead
      as="h1"
      from={worker ? `${dossier.orgName} · ${dossier.projectName}` : dossier.projectName}
      title={worker ? text("job.dossier.title") : dossier.personName}
      sub={worker ? (dossier.roles.length > 0 ? dossier.roles.join(", ") : undefined) : subtitleOf(dossier, text)}
      facts={[
        text(`status.dossier.${dossier.state}`),
        ...(dossier.lockedAt ? [formatMomentDate(dossier.lockedAt)] : []),
      ]}
    />
  );

  return (
    <div className="flex flex-col gap-4">
    {head}
    {notice.length > 0 && <PageNotice dossier={dossier} lines={notice} />}
    <DetailLayout aside={aside}>
      <div className="flex flex-col gap-4">
        {dossier.outcome !== null && (
          <div data-outcome-card="">
            <Card
              title={text("dossier.outcome.title")}
              as="h2"
              region
              action={
                draft && completes ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    href={href("dossierComplete", { id: dossier.id })}
                  >
                    {text("dossier.edit")}
                  </Button>
                ) : undefined
              }
            >
              <OutcomeSummary
                outcome={dossier.outcome}
                viewpoints={dossier.viewpoints}
                // The roles stand in the subtitle of the page, so the facts under the outcome do not repeat them.
                roles={[]}
                source={dossier.source}
                assessment={
                  dossier.lockedAt && dossier.lockedBy
                    ? {
                        state: "locked",
                        by: { name: dossier.lockedBy },
                        at: dossier.lockedAt,
                      }
                    : { state: "draft" }
                }
                size="lg"
              />
            </Card>
          </div>
        )}

        {draft && dossier.outcome === "doubt" && (
          <DoubtPanel dossier={dossier} onSaved={refresh} />
        )}
        {dossier.outcome === "attention" && (
          <AttentionPanel
            dossierId={dossier.id}
            viewpoints={dossier.viewpoints}
            editable={draft && completes}
            onSaved={refresh}
          />
        )}
        {dossier.viewpoints.length > 0 && (
          <ViewpointList viewpoints={dossier.viewpoints} />
        )}

        <div data-terms="">
          <Card title={text("dossier.terms.title")} as="h2" region>
            {dossier.terms.values ? (
              <div className="flex flex-col gap-4">
                <p className="m-0 text-[13px] leading-5 text-text-secondary">
                  {dossier.terms.agreementName &&
                  dossier.terms.agreementSignedAt
                    ? text("dossier.terms.agreement", {
                        name: dossier.terms.agreementName,
                        date: formatMomentDate(dossier.terms.agreementSignedAt),
                      })
                    : text("dossier.terms.job")}
                </p>
                <TermsSummary terms={dossier.terms.values} heading={false} />
              </div>
            ) : (
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {text("dossier.terms.none")}
              </p>
            )}
          </Card>
        </div>

        {dossier.facts && <SnapshotFacts facts={dossier.facts} name={name} />}

        {dossier.state !== "draft" && (
          <DocumentList
            documents={dossier.documents}
            canWithdraw={dossier.viewer === "manager"}
            onChanged={refresh}
          />
        )}

        {/* Besluiten only when there is one, or when the outcome asks for one (E8 3.11). */}
        {(dossier.decisions.length > 0 || dossier.outcome === "doubt") && (
          <DecisionList decisions={dossier.decisions} />
        )}
      </div>
    </DetailLayout>
    </div>
  );
}
