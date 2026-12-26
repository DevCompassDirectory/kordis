// E3 Project aanmaken: as few fields as possible, then straight to the roles (ARCHITECTUUR 3.62). Without
// the right to hire, no form but the reason and the way to Modules en abonnement (E3 5). With ?van=<id> it makes a
// new project from an old one (PL-12, E3 10): the fields filled in except the period, Wat gaat mee, and after
// saving straight to Inhuur (ARCHITECTUUR 3.125).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Skeleton, useToast } from "~/core/ui";
import {
  DuplicateWhat,
  type DuplicateChoice,
} from "~/modules/projects/components/DuplicateWhat";
import { ProjectForm } from "~/modules/projects/components/ProjectForm";
import { emptyProject } from "~/modules/projects/projectSchema";
import {
  createProject,
  daysOutside,
  duplicateProject,
  fetchDuplicateSource,
  fetchLeadCandidates,
  fetchProject,
  projectValues,
} from "~/modules/projects/projects";

export default function ProjectNewPage() {
  const text = useText();
  const party = useActiveParty();
  const [search] = useSearchParams();
  const from = search.get("van");
  if (party.status !== "ready") return null;
  return (
    <NewProject
      key={from ?? "new"}
      party={party.party}
      from={from}
      title={text("project.new.title")}
    />
  );
}

function NewProject({
  party,
  from,
  title,
}: {
  party: Parameters<typeof useHireState>[0];
  from: string | null;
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
  const source = useQuery({
    queryKey: ["duplicateSource", from],
    queryFn: async () => {
      const [project, facts] = await Promise.all([
        fetchProject(from as string),
        fetchDuplicateSource(from as string),
      ]);
      return project && facts ? { project, facts } : null;
    },
    enabled: from !== null,
  });
  const [what, setWhat] = useState<DuplicateChoice>({
    roles: true,
    days: true,
  });
  // A source that is gone or not his: an ordinary new project, as if there were no ?van=.
  const copy = from !== null ? (source.data ?? null) : null;
  const ready =
    hire !== null &&
    (!assigns || candidates.data !== undefined || candidates.isError) &&
    (from === null || source.data !== undefined || source.isError);
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  // The handlings stand under the form, and on a phone in the bar at the bottom. Without the right to hire there is
  // no form, so no handlings: HireGate shows the button with the reason.
  const withForm = ready && hire.canHire;

  return (
    <div data-page="project-new">
      <PageShell
        title={
          copy
            ? text("project.duplicate.title", { project: copy.project.name })
            : title
        }
        subtitle={
          copy
            ? text("project.duplicate.lead", { project: copy.project.name })
            : undefined
        }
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
            initial={
              copy
                ? { ...projectValues(copy.project), startsOn: "", endsOn: "" }
                : emptyProject()
            }
            candidates={assigns ? (candidates.data ?? []) : null}
            onBusyChange={setBusy}
            periodHint={
              copy
                ? text("project.duplicate.period.hint", {
                    project: copy.project.name,
                  })
                : undefined
            }
            notes={
              copy
                ? (values) => (
                    <DuplicateWhat
                      project={copy.project.name}
                      roles={copy.facts.roles}
                      shiftDays={copy.facts.shiftDays.length}
                      outside={daysOutside(
                        copy.facts,
                        values.startsOn,
                        values.endsOn,
                      )}
                      value={what}
                      onChange={setWhat}
                    />
                  )
                : undefined
            }
            onSubmit={async (values) => {
              if (copy) {
                const id = await duplicateProject(
                  copy.project.id,
                  values,
                  assigns,
                  {
                    roles: what.roles && copy.facts.roles > 0,
                    days: what.days && copy.facts.shiftDays.length > 0,
                  },
                );
                await queryClient.invalidateQueries({ queryKey: ["projects"] });
                toast.confirm(text("project.duplicate.done"));
                void navigate(href("projectTeam", { id }));
                return null;
              }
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
