// E3 Project aanmaken: as few fields as possible, then straight to the roles (ARCHITECTUUR 3.62). Without
// the right to hire, no form but the reason and the way to Modules en abonnement (E3 5).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Skeleton, useToast } from "~/core/ui";
import { ProjectForm } from "~/modules/projects/components/ProjectForm";
import { emptyProject } from "~/modules/projects/projectSchema";
import {
  createProject,
  fetchLeadCandidates,
} from "~/modules/projects/projects";

export default function ProjectNewPage() {
  const text = useText();
  const party = useActiveParty();
  if (party.status !== "ready") return null;
  return <NewProject party={party.party} title={text("project.new.title")} />;
}

function NewProject({
  party,
  title,
}: {
  party: Parameters<typeof useHireState>[0];
  title: string;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hire = useHireState(party);
  const assigns = party.role === "owner" || party.role === "planner";
  const candidates = useQuery({
    queryKey: ["leadCandidates", party.orgId],
    queryFn: () => fetchLeadCandidates(party.orgId),
    enabled: assigns,
  });
  const ready =
    hire !== null &&
    (!assigns || candidates.data !== undefined || candidates.isError);
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  // The handlings stand under the form, and on a phone in the bar at the bottom. Without the right to hire there is
  // no form, so no handlings: HireGate shows the button with the reason.
  const withForm = ready && hire.canHire;

  return (
    <div data-page="project-new">
      <PageShell
        title={title}
        actionPlacement="form"
        primaryAction={
          withForm
            ? {
                label: text("project.new.submit"),
                onClick: () => form.current?.requestSubmit(),
                loading: busy,
              }
            : null
        }
        secondaryAction={
          withForm
            ? { label: text("common.cancel"), href: href("projects") }
            : undefined
        }
        width="form"
        back={{ label: text("projects.title"), href: href("projects") }}
      >
        {!ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="card" />
          </div>
        ) : !hire.canHire ? (
          <HireGate state={hire}>
            <Button variant="primary" disabled>
              {text("project.new.submit")}
            </Button>
          </HireGate>
        ) : (
          <ProjectForm
            ref={form}
            initial={emptyProject()}
            candidates={assigns ? (candidates.data ?? []) : null}
            onBusyChange={setBusy}
            onSubmit={async (values) => {
              const id = await createProject(party.orgId, values, assigns);
              await queryClient.invalidateQueries({ queryKey: ["projects"] });
              toast.confirm(text("project.new.done"));
              void navigate(href("projectRoles", { id }));
              return null;
            }}
          />
        )}
      </PageShell>
    </div>
  );
}
