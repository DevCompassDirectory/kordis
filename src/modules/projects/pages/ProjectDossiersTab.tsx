// E4.1 Rond maken, step 4 of the project (ARCHITECTUUR 3.101, 3.134): is it arranged? On top what waits on you,
// Afronden and Vastleggen; then everyone who accepted, per role, with where his dossier stands and the one next
// action; beside it the overview with Planning bevestigen (J3): who is ready is confirmed, a zzp'er once his
// dossier is afgerond. Then the parts for everyone: Documenten, and Buitenland and Keten when they apply. Who has
// not answered, employees and crew stand in Inplannen (J2). The list refreshes itself: a change of a job is a signal.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { DetailLayout, personStepColumns, WaitingList } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  InlineNotice,
  List,
  ListGroup,
  Skeleton,
  useToast,
} from "~/core/ui";
import { fetchProjectAbroad } from "~/modules/projects/abroad";
import { fetchProjectChain, hasChain } from "~/modules/projects/chain";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import { TeamOverview } from "~/modules/projects/components/team/TeamOverview";
import { planningTotals } from "~/modules/projects/planning";
import { remindSigner } from "~/modules/projects/documents";
import {
  confirmPlanning,
  signedOffJobs,
  waitingDossierPeople,
} from "~/modules/projects/team";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { PersonRow } from "~/modules/projects/components/PersonRow";
import {
  fetchPeople,
  groupByRole,
  type People,
  type PeoplePerson,
  watchProject,
} from "~/modules/projects/people";
import ProjectAbroadTab from "~/modules/projects/pages/ProjectAbroadTab";
import ProjectChainTab, {
  chainKey,
} from "~/modules/projects/pages/ProjectChainTab";
import ProjectDocumentsTab from "~/modules/projects/pages/ProjectDocumentsTab";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { stepFigures } from "~/modules/projects/projectSteps";
import { dossierSections } from "~/modules/projects/projectSteps";
import { ClientConfirmedButton } from "~/modules/projects/components/ClientConfirmedButton";
import { projectKey } from "~/modules/projects/useProject";
import { useOpenDossier } from "~/modules/projects/useOpenDossier";

const [documentsAnchor, abroadAnchor, chainAnchor] = dossierSections;

export default function ProjectDossiersTab() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const dossierCount = stepFigures(project.people).dossiers;
  const people = useQuery({
    queryKey: ["projectPeople", project.id],
    queryFn: () => fetchPeople(project.id),
  });
  // The same queries as the parts, so a part that does not apply is not there (E4.1 3).
  const abroad = useQuery({
    queryKey: ["projectAbroad", project.id],
    queryFn: () => fetchProjectAbroad(project.id),
  });
  const chain = useQuery({
    queryKey: chainKey(project.id),
    queryFn: () => fetchProjectChain(project.id),
  });
  const { refetch } = people;
  const [messaging, setMessaging] = useState<PeoplePerson | null>(null);
  // Planning bevestigen (P.24): the overview of the places, and who waits on his dossier before he is confirmed.
  const planning = usePlanning(project.id);
  const [confirming, setConfirming] = useState(false);

  useEffect(
    () =>
      watchProject(project.id, () => {
        void refetch().then(() => toast.confirm(text("people.updated")));
        void queryClient.invalidateQueries({
          queryKey: projectKey(project.id),
        });
      }),
    [project.id, refetch, toast, text, queryClient],
  );
  const refresh = () => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
    void queryClient.invalidateQueries({ queryKey: planningKey(project.id) });
    void queryClient.invalidateQueries({ queryKey: ["projects"] });
  };
  const plan = planning.data ?? null;
  const canConfirm = Boolean(plan?.open && !project.archivedAt);
  const waitingDossier = plan ? waitingDossierPeople(plan).length : 0;
  const openCount = plan ? planningTotals(plan).count.open : 0;

  // An old address such as /documenten arrives with its part as anchor (E4 6).
  const location = useLocation();
  const sections = useRef<HTMLDivElement>(null);
  const ready = people.isSuccess && abroad.isSuccess && chain.isSuccess;
  useEffect(() => {
    const id = location.hash.slice(1);
    if (ready && id)
      sections.current
        ?.querySelector(`#${CSS.escape(id)}`)
        ?.scrollIntoView?.({ block: "start" });
  }, [ready, location.hash]);

  let body;
  if (people.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={refresh}
      />
    );
  } else if (people.isPending) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (!people.data) {
    body = <EmptyState title={text("common.error.notFound")} />;
  } else {
    body = (
      <DossierPeople
        projectId={project.id}
        data={people.data}
        // The count of Dossiers stands in words at the top of its card (E4 7); the steps are tabs without counts (D.7).
        count={
          dossierCount.total > 0
            ? text("project.steps.dossiers.done", {
                complete: dossierCount.complete,
                total: dossierCount.total,
              })
            : null
        }
        signedOff={plan ? signedOffJobs(plan) : new Set<string>()}
        onMessage={setMessaging}
        onChanged={refresh}
      />
    );
  }

  return (
    <div data-tab="dossiers" className="flex flex-col gap-8">
      {people.data && <CompletedNotice data={people.data} />}
      {plan && plan.shifts.length > 0 ? (
        <DetailLayout
          wide
          aside={
            <TeamOverview
              planning={plan}
              canEdit={canConfirm}
              onConfirm={() => setConfirming(true)}
              waitingDossier={waitingDossier}
              option={
                project.clientConfirmedAt ? undefined : (
                  <div data-overview-option="" className="flex flex-col gap-2">
                    <ClientConfirmedButton project={project} primary />
                    <p className="m-0 text-center text-[12px] leading-4 text-text-secondary">
                      {text(project.viewer === "manager" ? "project.stand.wait" : "project.stand.wait.lead")}
                    </p>
                  </div>
                )
              }
            />
          }
        >
          {body}
        </DetailLayout>
      ) : (
        body
      )}
      <div ref={sections} className="flex flex-col gap-8">
        {/* Documenten is one card with its title in the header; the part keeps its anchor. */}
        <Section id={documentsAnchor}>
          <ProjectDocumentsTab add={false} />
        </Section>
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
      {messaging && (
        <MessagesDialog
          person={messaging}
          onClose={() => setMessaging(null)}
          onSent={refresh}
        />
      )}
      {plan && (
        <ConfirmDialog
          open={confirming}
          onClose={() => setConfirming(false)}
          title={text(
            plan.confirmedAt ? "team.confirm.again" : "team.confirm.title",
          )}
          body={
            <div className="flex flex-col gap-2">
              <p className="m-0">{text("team.confirm.body")}</p>
              {waitingDossier > 0 && (
                <p className="m-0" data-confirm-waiting={waitingDossier}>
                  {text("team.confirm.waitingDossier", {
                    count: waitingDossier,
                  })}
                </p>
              )}
              {openCount > 0 && (
                <p className="m-0">
                  {text("team.confirm.open", { count: openCount })}
                </p>
              )}
            </div>
          }
          confirmVerb={text("team.confirm.confirm")}
          onConfirm={async () => {
            const result = await confirmPlanning(project.id);
            if (!result.ok) throw new Error(result.error.code);
            const still = result.data.waitingDossier ?? 0;
            toast.confirm(
              still > 0
                ? text("team.confirm.done.waiting", { count: still })
                : text("team.confirm.done"),
            );
            refresh();
          }}
        />
      )}
    </div>
  );
}

/**
 * A part of Dossiers with its anchor (E4 6). Buitenland and Keten hold more cards, so their title stands above
 * them, as the parts of Opzet (rule 5). Without a title the part is one card that names itself.
 */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title?: string;
  children: ReactNode;
}) {
  if (!title)
    return (
      <div id={id} className="scroll-mt-6">
        {children}
      </div>
    );
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-6 flex-col gap-4"
    >
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-3">
        <h2
          id={`${id}-title`}
          className="m-0 text-[15px] leading-6 font-semibold"
        >
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/** Wat op je wacht and the dossiers per role (E4.1 3). Only who accepted: he comes, and has a dossier. */
function DossierPeople({
  projectId,
  data,
  count,
  signedOff,
  onMessage,
  onChanged,
}: {
  projectId: string;
  data: People;
  /** Jobs whose places are all signed off: under Afgemeld, with their dossier (R.4). */
  signedOff: Set<string>;
  /** How many dossiers are complete, in words, on the right of the header. */
  count: string | null;
  onMessage: (person: PeoplePerson) => void;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const openComplete = useOpenDossier();
  const [busy, setBusy] = useState<string | null>(null);
  const accepted = data.people.filter(
    (p) => p.accepted && p.step !== "cancelled" && p.step !== "declined",
  );
  const roleName = (id: string) =>
    data.roles.find((r) => r.id === id)?.name ?? "";
  const others = data.people.some(
    (p) => !p.accepted && p.step !== "cancelled" && p.step !== "declined",
  );

  const open = async (person: PeoplePerson, page: "complete" | "dossier") => {
    setBusy(person.id);
    await openComplete(person.id, page);
    setBusy(null);
  };
  // A project lead locks nothing: his step there is Wacht op planner (E4.1 3).
  const waiting = accepted
    .filter((p) => (p.step === "you_complete" || p.step === "you_lock") && !signedOff.has(p.id))
    .map((p) => ({
      key: p.id,
      text: text(
        p.step === "you_complete"
          ? "people.waiting.complete"
          : "people.waiting.lock",
        { name: p.personName },
      ),
      action: (
        <Button
          variant="secondary"
          size="sm"
          loading={busy === p.id}
          onClick={() =>
            void open(p, p.step === "you_complete" ? "complete" : "dossier")
          }
        >
          {text(
            p.step === "you_complete"
              ? "status.step.action.you_complete"
              : "status.step.action.you_lock",
          )}
        </Button>
      ),
    }));

  // Wacht op handtekening (3.139): Herinneren for owner and planner, never for the project lead.
  const remind = async (person: PeoplePerson) => {
    if (!person.signatureRequestId) return;
    setBusy(person.id);
    const result = await remindSigner(person.signatureRequestId);
    setBusy(null);
    if (result.ok) return toast.confirm(text("status.step.reminded"));
    toast.confirm(text(result.error.code === "rate_limited" ? "status.step.remindLimit" : "common.error.generic"));
  };
  const signing = accepted
    .filter((p) => p.step === "awaiting_signature" && !signedOff.has(p.id))
    .map((p) => ({
      key: `sign-${p.id}`,
      text: text("people.waiting.signature", { name: p.personName }),
      action:
        data.viewer === "manager" && p.signatureRequestId ? (
          <Button variant="secondary" size="sm" loading={busy === p.id} onClick={() => void remind(p)}>
            {text("people.waiting.signature.action")}
          </Button>
        ) : undefined,
    }));

  // Who is not here stands in Inhuur: a line under the people, with the way there (E4.1 3).
  const notHere = others ? (
    <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5 text-text-secondary">
      {text("people.notHere")}
      <Button
        variant="ghost"
        size="sm"
        href={href("projectTeam", { id: projectId })}
      >
        {text("people.notHere.link")}
      </Button>
    </p>
  ) : undefined;

  const gone = accepted.filter((p) => signedOff.has(p.id));
  const groups = groupByRole(
    accepted.filter((p) => !signedOff.has(p.id)),
    data.roles,
  ).filter((g) => g.people.length > 0);
  const row = (person: PeoplePerson) => (
    <PersonRow
      key={person.id}
      place="dossiers"
      projectId={projectId}
      person={person}
      viewer={data.viewer}
      roleName={roleName}
      onMessage={() => onMessage(person)}
      onChanged={onChanged}
    />
  );
  return (
    <div data-dossier-people="" className="flex flex-col gap-4">
      <WaitingList title={text("people.waiting.title")} items={[...waiting, ...signing]} />
      {/* One card, a group per role inside one list, as on Projecten (rule 4). */}
      <Card
        title={text("project.section.people")}
        as="h2"
        region
        flush
        action={
          count ? (
            <span
              data-dossiers-count=""
              className="text-[13px] leading-5 text-text-secondary tabular-nums"
            >
              {count}
            </span>
          ) : undefined
        }
        // With nobody here yet the empty state already gives the way to Inhuur.
        footer={groups.length > 0 || gone.length > 0 ? notHere : undefined}
      >
        {groups.length === 0 && gone.length === 0 ? (
          // The empty state stands where the people would be, with the way to Inhuur (rule 10).
          <EmptyState
            title={text("people.empty.dossiers.title")}
            body={text("people.empty.dossiers.body")}
            action={
              <Button
                variant="secondary"
                href={href("projectTeam", { id: projectId })}
              >
                {text("people.notHere.link")}
              </Button>
            }
          />
        ) : (
          <List bare columns={personStepColumns}>
            {groups.map(({ role, people }) => (
              <ListGroup
                key={role.id}
                heading="h3"
                title={role.name}
                count={people.length}
              >
                {people.map(row)}
              </ListGroup>
            ))}
            {gone.length > 0 && (
              <ListGroup heading="h3" title={text("people.signedOff.title")} count={gone.length}>
                {gone.map(row)}
              </ListGroup>
            )}
          </List>
        )}
      </Card>
    </div>
  );
}

/** After Bekijk de uitkomst on E9 (E9 4): the outcome is ready on the dossier, and the next person to complete. */
function CompletedNotice({ data }: { data: People }) {
  const text = useText();
  const [params] = useSearchParams();
  const openComplete = useOpenDossier();
  const [busy, setBusy] = useState(false);
  const finished = params.get("afgerond");
  if (!finished) return null;
  const next = data.people.find(
    (person) => person.step === "you_complete" && person.id !== finished,
  );
  return (
    <InlineNotice
      variant="neutral"
      title={text("complete.done")}
      action={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void openComplete(finished, "dossier")}
          >
            {text("status.step.action.you_lock")}
          </Button>
          {next && (
            <Button
              variant="secondary"
              size="sm"
              loading={busy}
              onClick={() => {
                setBusy(true);
                void openComplete(next.id).finally(() => setBusy(false));
              }}
            >
              {text("complete.next", { name: next.personName })}
            </Button>
          )}
        </div>
      }
    />
  );
}
