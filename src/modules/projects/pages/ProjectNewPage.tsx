// E3 Project aanmaken, in the shape of the proef (O.45): only what is needed to begin, then straight to Opzet
// (ARCHITECTUUR 3.62). Without the right to hire, no form but the reason and the way to Modules en abonnement (E3 5).
// Begin met een eerder project fills the fields from that project, except the period; saving then makes the new
// project from it, with its roles, its days with shifts moved along, and its documents (0129).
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
import { Button, Card, Select, Skeleton, useToast } from "~/core/ui";
import { ProjectForm } from "~/modules/projects/components/ProjectForm";
import { emptyProject } from "~/modules/projects/projectSchema";
import { createProject, duplicateProject, fetchLeadCandidates, fetchProject, fetchProjects, projectValues } from "~/modules/projects/projects";

export default function ProjectNewPage() {
  const party = useActiveParty();
  if (party.status !== "ready") return null;
  return <NewProject party={party.party} />;
}

function NewProject({ party }: { party: Parameters<typeof useHireState>[0] }) {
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
  const projects = useQuery({
    queryKey: ["projects", party.orgId],
    queryFn: () => fetchProjects(party.orgId),
  });
  const [from, setFrom] = useState("");
  const source = useQuery({
    queryKey: ["project", from],
    queryFn: () => fetchProject(from),
    enabled: from !== "",
  });
  // A project that is gone or not his: an ordinary new project.
  const copy = from !== "" ? (source.data ?? null) : null;
  const ready = hire !== null && (!assigns || candidates.data !== undefined || candidates.isError) && (from === "" || !source.isPending);
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  // The handlings stand in the bar at the bottom. Without the right to hire there is no form, so no handlings:
  // HireGate shows the button with the reason.
  const withForm = ready && hire.canHire;
  const earlier = (projects.data ?? []).filter((p) => !p.isAutoCreated);

  return (
    <div data-page="project-new">
      <PageShell
        title={text("project.new.title")}
        primaryAction={null}
        bar={
          withForm
            ? {
                primary: {
                  label: text("project.new.submit"),
                  onClick: () => form.current?.requestSubmit(),
                  loading: busy,
                },
                secondary: { label: text("common.cancel"), href: href("projects") },
              }
            : undefined
        }
        width="form"
        crumb={[{ label: text("projects.title"), href: href("projects") }, { label: text("project.new.title") }]}
      >
        {hire !== null && !hire.canHire ? (
          <HireGate state={hire}>
            <Button variant="primary" disabled>
              {text("project.new.submit")}
            </Button>
          </HireGate>
        ) : (
          <div className="flex flex-col gap-4">
            {earlier.length > 0 && (
              <Card>
                <div data-start-from="" className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[14px] leading-[22px] font-semibold">{text("project.new.from.title")}</p>
                    <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.new.from.body")}</p>
                  </div>
                  <div className="flex-none">
                    <Select
                      name="from"
                      size="sm"
                      label={text("project.new.from.choose")}
                      value={from}
                      onChange={setFrom}
                      options={[{ value: "", label: text("project.new.from.choose") }, ...earlier.map((p) => ({ value: p.id, label: p.name }))]}
                    />
                  </div>
                </div>
              </Card>
            )}
            {!ready ? (
              <Skeleton shape="card" />
            ) : (
              <ProjectForm
                key={copy?.id ?? "new"}
                ref={form}
                initial={copy ? { ...projectValues(copy), startsOn: "", endsOn: "", confirmed: false } : emptyProject()}
                candidates={assigns ? (candidates.data ?? []) : null}
                withStand={assigns}
                withBudget={assigns}
                onBusyChange={setBusy}
                onSubmit={async (values) => {
                  const id = copy
                    ? await duplicateProject(copy.id, values, assigns, { documents: true, people: false })
                    : await createProject(party.orgId, values, assigns);
                  await queryClient.invalidateQueries({ queryKey: ["projects"] });
                  toast.confirm(text("project.new.done"));
                  void navigate(href("projectRoles", { id }));
                  return null;
                }}
              />
            )}
          </div>
        )}
      </PageShell>
    </div>
  );
}
