// E4.1 Mensen (step 2.8, ARCHITECTUUR 3.69): per role who is on the project, where each stands and the one
// action that is next, for owner, planner and the lead of this project (E00 1). On top the way to Persoon
// inhuren (E6) and the proposals of zzp'ers at their jobs (2.7). The list refreshes itself: a change of a
// job is a signal, the tab reads the list again.
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, EmptyState, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { JobProposals } from "~/modules/jobs";
import { PeopleList } from "~/modules/projects/components/PeopleList";
import { fetchPeople, type People, watchProject } from "~/modules/projects/people";
import { useOpenDossier } from "~/modules/projects/useOpenDossier";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectPeopleTab() {
  const text = useText();
  const toast = useToast();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const people = useQuery({ queryKey: ["projectPeople", project.id], queryFn: () => fetchPeople(project.id) });
  const { refetch } = people;
  const canHire = party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: project.viewer === "project_lead" });

  useEffect(
    () =>
      watchProject(project.id, () => {
        void refetch().then(() => toast.confirm(text("people.updated")));
      }),
    [project.id, refetch, toast, text],
  );

  const hireButton = canHire && party.status === "ready" ? <HireButton party={party.party} projectId={project.id} /> : null;
  const refresh = () => void refetch();

  let body;
  if (people.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />;
  } else if (people.isPending) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (!people.data) {
    body = <EmptyState title={text("common.error.notFound")} />;
  } else if (people.data.roles.length === 0) {
    body = (
      <EmptyState
        title={text("people.empty.title")}
        body={text("people.empty.noRoles")}
        action={
          <Button variant="secondary" href={href("projectRoles", { id: project.id })}>
            {text("project.tab.project")}
          </Button>
        }
      />
    );
  } else if (people.data.people.length === 0) {
    body = (
      <>
        <EmptyState title={text("people.empty.title")} body={text("people.empty.body")} action={hireButton ?? undefined} />
        <PeopleList projectId={project.id} data={people.data} canHire={canHire} onChanged={refresh} />
      </>
    );
  } else {
    body = <PeopleList projectId={project.id} data={people.data} canHire={canHire} onChanged={refresh} />;
  }

  return (
    <div data-tab="people" className="flex flex-col gap-6">
      {hireButton && people.data && people.data.people.length > 0 && <div>{hireButton}</div>}
      {people.data && <CompletedNotice data={people.data} />}
      {canHire && <JobProposals projectId={project.id} />}
      {body}
    </div>
  );
}

function HireButton({ party, projectId }: { party: Parameters<typeof useHireState>[0]; projectId: string }) {
  const text = useText();
  const hire = useHireState(party);
  return (
    <HireGate state={hire}>
      <Button variant="primary" href={href("projectHire", { id: projectId })}>
        {text("project.hire")}
      </Button>
    </HireGate>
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
  const next = data.people.find((person) => person.step === "you_complete" && person.id !== finished);
  return (
    <InlineNotice
      title={text("complete.done")}
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => void openComplete(finished, "dossier")}>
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
