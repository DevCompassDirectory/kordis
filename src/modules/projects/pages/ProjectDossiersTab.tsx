// E4.1 Dossiers, step 4 of the project (ARCHITECTUUR 3.101, 3.201, O.53a): is it arranged? The dossier stands
// apart from the planning: whoever is on a place keeps it, the company rounds off before the first shift. On top
// what waits on you and how it stands; then a row per party with whom you have afspraken; then the people that
// came along via someone, and the documents. Buitenland and Keten when they apply. Employees and crew stand in
// Inplannen. The list refreshes itself: a change of a job is a signal.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { formatList, today } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Button, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { fetchProjectAbroad } from "~/modules/projects/abroad";
import { fetchProjectChain, hasChain } from "~/modules/projects/chain";
import { DossiersBand } from "~/modules/projects/components/dossiers/DossiersBand";
import { DossiersWaiting } from "~/modules/projects/components/dossiers/DossiersWaiting";
import { PartiesCard } from "~/modules/projects/components/dossiers/PartiesCard";
import type { PartyAction } from "~/modules/projects/components/dossiers/partyView";
import { ViaCard } from "~/modules/projects/components/dossiers/ViaCard";
import { fetchProjectDocuments, remindSigner } from "~/modules/projects/documents";
import {
  daysUntil,
  fetchParties,
  type Parties,
  partiesKey,
  type Party,
  prepareDossier,
  type ReadyParty,
  remindParty,
} from "~/modules/projects/parties";
import { watchProject } from "~/modules/projects/people";
import ProjectAbroadTab from "~/modules/projects/pages/ProjectAbroadTab";
import ProjectChainTab, { chainKey } from "~/modules/projects/pages/ProjectChainTab";
import ProjectDocumentsTab from "~/modules/projects/pages/ProjectDocumentsTab";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { dossierSections } from "~/modules/projects/projectSteps";
import { projectKey } from "~/modules/projects/useProject";
import { useOpenDossier } from "~/modules/projects/useOpenDossier";

const [documentsAnchor, abroadAnchor, chainAnchor] = dossierSections;

export default function ProjectDossiersTab() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const parties = useQuery({ queryKey: partiesKey(project.id), queryFn: () => fetchParties(project.id) });
  // The same queries as the parts, so a part that does not apply is not there (E4.1 3).
  const abroad = useQuery({ queryKey: ["projectAbroad", project.id], queryFn: () => fetchProjectAbroad(project.id) });
  const chain = useQuery({ queryKey: chainKey(project.id), queryFn: () => fetchProjectChain(project.id) });
  // The same read as the Documenten card (one request): without documents the card is not there, and Via takes the width.
  const documents = useQuery({ queryKey: ["projectDocuments", project.id], queryFn: () => fetchProjectDocuments(project.id) });
  const openDossier = useOpenDossier();
  const [busy, setBusy] = useState<string | null>(null);
  const { refetch } = parties;

  useEffect(
    () =>
      watchProject(project.id, () => {
        void refetch().then(() => toast.confirm(text("people.updated")));
        void queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
      }),
    [project.id, refetch, toast, text, queryClient],
  );
  const refresh = () => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
    void queryClient.invalidateQueries({ queryKey: ["projects"] });
  };

  const act = async (party: Party, kind: PartyAction) => {
    setBusy(party.bookingId);
    if (kind === "remind") {
      // Wacht op handtekening (3.139): a reminder for owner and planner, at most one a day.
      const result = party.signatureRequestId ? await remindSigner(party.signatureRequestId) : null;
      setBusy(null);
      if (result?.ok) toast.confirm(text("status.step.reminded"));
      else toast.confirm(text(result?.error.code === "rate_limited" ? "status.step.remindLimit" : "common.error.generic"));
      return;
    }
    await openDossier(party.bookingId, kind === "complete" ? "complete" : "dossier");
    setBusy(null);
  };

  // Klaarzetten (O.53b): the dossier in concept with the answers of his role; he sees it once you vastleggen.
  const prepare = async (r: ReadyParty) => {
    setBusy(r.recipientId);
    const result = await prepareDossier(project.id, r.recipientId);
    setBusy(null);
    if (result.code === "ok") toast.confirm(text("people.parties.ready.toast", { name: r.name }));
    else if (result.code === "gone") toast.confirm(text("people.parties.ready.error.gone", { name: r.name }));
    else if (result.code === "role" && r.openRole) toast.confirm(text("people.parties.ready.error.role", { role: r.openRole.name }));
    else if (result.code === "mixed") toast.confirm(text("people.parties.ready.note.mixed", { name: r.name }));
    else toast.confirm(text("common.error.generic"));
    void refetch();
  };

  // Herinner {naam}: to the party, about his people who still have to sign. Once a day per party.
  const remind = async (party: Party) => {
    setBusy(`via-${party.bookingId}`);
    const result = await remindParty(party.bookingId);
    setBusy(null);
    if (result.ok) toast.confirm(text("people.parties.via.reminded", { name: party.name, names: formatList(result.data.names) }));
    else if (result.error.code === "conflict" && result.error.reason === "recent")
      toast.confirm(text("people.parties.via.recent", { name: party.name }));
    else toast.confirm(text(result.error.code === "rate_limited" ? "status.step.remindLimit" : "common.error.generic"));
  };

  // An old address such as /documenten arrives with its part as anchor (E4 6).
  const location = useLocation();
  const sections = useRef<HTMLDivElement>(null);
  const ready = parties.isSuccess && abroad.isSuccess && chain.isSuccess;
  useEffect(() => {
    const id = location.hash.slice(1);
    if (ready && id) sections.current?.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView?.({ block: "start" });
  }, [ready, location.hash]);

  let body: ReactNode;
  if (parties.isError) {
    body = (
      <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
    );
  } else if (parties.isPending || !parties.data) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="card" />
      </div>
    );
  } else {
    body = (
      <DossiersBody
        projectId={project.id}
        data={parties.data}
        busy={busy}
        onAction={(p, k) => void act(p, k)}
        onPrepare={(r) => void prepare(r)}
      />
    );
  }

  const via = (parties.data?.parties ?? []).filter((p) => p.people.length > 0);
  const side = via.length > 0 && documents.data?.length !== 0;
  return (
    <div data-tab="dossiers" className="flex flex-col gap-3.5">
      {parties.data && <CompletedNotice parties={parties.data.parties} />}
      {body}
      <div ref={sections} className="flex flex-col gap-8">
        {/* Via and Documenten side by side, as the proef; either alone over the width when the other is not there. */}
        <div className={side ? "grid grid-cols-1 gap-3.5 min-[1100px]:grid-cols-[minmax(0,1fr)_290px]" : "flex flex-col gap-3.5"}>
          {via.length > 0 && (
            <div className="flex flex-col gap-3.5">
              {via.map((party) => (
                <ViaCard
                  key={party.bookingId}
                  party={party}
                  busy={busy === `via-${party.bookingId}`}
                  onRemind={parties.data?.viewer === "manager" ? (p) => void remind(p) : undefined}
                />
              ))}
            </div>
          )}
          <div id={documentsAnchor} className="scroll-mt-6">
            <ProjectDocumentsTab />
          </div>
        </div>
        {abroad.data?.active && (
          <Section id={abroadAnchor} title={text("project.section.abroad")}>
            <ProjectAbroadTab />
          </Section>
        )}
        {hasChain(chain.data) && (
          <Section id={chainAnchor} title={text("project.section.chain")}>
            <ProjectChainTab />
          </Section>
        )}
      </div>
    </div>
  );
}

function DossiersBody({
  projectId,
  data,
  busy,
  onAction,
  onPrepare,
}: {
  projectId: string;
  data: Parties;
  busy: string | null;
  onAction: (party: Party, kind: PartyAction) => void;
  onPrepare: (ready: ReadyParty) => void;
}) {
  return (
    <>
      <DossiersBand firstShiftOn={data.firstShiftOn} daysLeft={daysUntil(today(), data.firstShiftOn)} />
      <DossiersWaiting parties={data.parties} busy={busy} onOpen={(p) => onAction(p, p.step === "you_complete" ? "complete" : "lock")} />
      <PartiesCard
        projectId={projectId}
        parties={data.parties}
        viewer={data.viewer}
        busy={busy}
        onAction={onAction}
        ready={data.ready}
        onPrepare={onPrepare}
      />
    </>
  );
}

/** Buitenland and Keten hold more cards, so their title stands above them, as the parts of Opzet (rule 5). */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-6 flex-col gap-4">
      <h2 id={`${id}-title`} className="m-0 text-[15px] leading-6 font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** After Bekijk de uitkomst on E9 (E9 4): the outcome is ready on the dossier, and the next person to complete. */
function CompletedNotice({ parties }: { parties: Party[] }) {
  const text = useText();
  const [params] = useSearchParams();
  const openDossier = useOpenDossier();
  const [busy, setBusy] = useState(false);
  const finished = params.get("afgerond");
  if (!finished) return null;
  const next = parties.find((p) => p.step === "you_complete" && p.bookingId !== finished);
  return (
    <InlineNotice
      variant="neutral"
      title={text("complete.done")}
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => void openDossier(finished, "dossier")}>
            {text("status.step.action.you_lock")}
          </Button>
          {next && (
            <Button
              variant="secondary"
              size="sm"
              loading={busy}
              onClick={() => {
                setBusy(true);
                void openDossier(next.bookingId).finally(() => setBusy(false));
              }}
            >
              {text("complete.next", { name: next.name })}
            </Button>
          )}
        </div>
      }
    />
  );
}
