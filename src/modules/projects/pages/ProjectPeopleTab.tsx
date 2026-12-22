// E4.1 Mensen. The list of people comes with step 2.8; until then the tab says who is on the project, and
// holds the way to Persoon inhuren (E6) for who may hire (E00 1), and the proposals of zzp'ers at their
// jobs (2.7, ARCHITECTUUR 3.68).
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, EmptyState } from "~/core/ui";
import { JobProposals } from "~/modules/jobs";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectPeopleTab() {
  const text = useText();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  return (
    <div data-tab="people" className="flex flex-col gap-4">
      {party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: project.viewer === "project_lead" }) && (
        <HireButton party={party.party} projectId={project.id} />
      )}
      {party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: project.viewer === "project_lead" }) && (
        <JobProposals projectId={project.id} />
      )}
      <EmptyState title={text("project.count.none")} />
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
