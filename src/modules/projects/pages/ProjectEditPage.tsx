// E5 Project bewerken: the form of E3, filled in. What was agreed with a person never changes here; the
// database refuses a period that a job falls outside of, and an archived project (ARCHITECTUUR 3.62).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type Ref, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { ProjectForm } from "~/modules/projects/components/ProjectForm";
import { fetchLeadCandidates, type Lead, type Project, projectValues, setClientConfirmed, updateProject } from "~/modules/projects/projects";
import { projectKey, useProject } from "~/modules/projects/useProject";

export default function ProjectEditPage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const project = useProject(id);
  const p = project.data ?? null;
  const party = useActiveParty();
  const role = party.status === "ready" ? party.party.role : null;
  const assigns = p?.viewer === "manager" && (role === "owner" || role === "planner");
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const candidates = useQuery({
    queryKey: ["leadCandidates", orgId],
    queryFn: () => fetchLeadCandidates(orgId!),
    enabled: assigns && orgId !== null,
  });
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [changes, setChanges] = useState(0);
  if (project.isSuccess && project.data === null) notFound();
  const editable = p !== null && !p.archivedAt;
  // The form stands once the colleagues who can lead are known: then the handlings stand under it.
  const ready = editable && (!assigns || candidates.data !== undefined || candidates.isError);

  return (
    <div data-page="project-edit">
      <PageShell
        title={text("project.edit.title")}
        // The crumb already names the project, so there is no subtitle that says it again.
        primaryAction={null}
        bar={
          ready && p
            ? {
                summary: {
                  strong: changes > 0 ? text("common.form.changes", { count: changes }) : text("common.form.unchanged"),
                },
                primary: {
                  label: text("common.save"),
                  onClick: () => form.current?.requestSubmit(),
                  loading: busy,
                  disabled: changes === 0,
                },
                secondary: { label: text("common.cancel"), href: href("project", { id: p.id }) },
              }
            : undefined
        }
        width="form"
        crumb={
          p
            ? [
                { label: text("projects.title"), href: href("projects") },
                { label: p.name, href: href("project", { id: p.id }) },
                { label: text("project.edit.title") },
              ]
            : undefined
        }
      >
        {project.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void project.refetch()} />
        ) : !p ? (
          <Skeleton shape="card" />
        ) : p.archivedAt ? (
          <InlineNotice
            variant="neutral"
            title={text("project.archived.notice", {
              date: formatMomentDate(p.archivedAt),
            })}
          />
        ) : !ready ? (
          <Skeleton shape="card" />
        ) : (
          <EditForm
            project={p}
            assigns={assigns}
            candidates={candidates.data ?? []}
            formRef={form}
            onBusyChange={setBusy}
            onChanges={setChanges}
            onSaved={async () => {
              await queryClient.invalidateQueries({
                queryKey: projectKey(p.id),
              });
              await queryClient.invalidateQueries({ queryKey: ["projects"] });
              toast.confirm(text("project.edit.done"));
              void navigate(href("project", { id: p.id }));
            }}
          />
        )}
      </PageShell>
    </div>
  );
}

function EditForm({
  project,
  assigns,
  candidates,
  formRef,
  onBusyChange,
  onChanges,
  onSaved,
}: {
  project: Project;
  assigns: boolean;
  candidates: Lead[];
  formRef: Ref<HTMLFormElement>;
  onBusyChange: (busy: boolean) => void;
  onChanges: (count: number) => void;
  onSaved: () => Promise<void>;
}) {
  const text = useText();
  const hasPeople = project.people.some((p) => p.bookingState === "sent" || p.bookingState === "accepted");
  const hasLocked = project.people.some((p) => p.dossierState === "locked");

  return (
    <ProjectForm
      ref={formRef}
      initial={projectValues(project)}
      candidates={assigns ? candidates : null}
      withStand={assigns && !project.planningConfirmedAt}
      withBudget={assigns}
      onBusyChange={onBusyChange}
      onChanges={onChanges}
      notes={(values) => {
        const countryChanged = values.countryCode !== project.countryCode;
        // Without a line there is no block: an empty one would add a gap above Opslaan.
        if (!countryChanged && !hasPeople && !hasLocked) return null;
        return (
          <div data-edit-notes="" className="flex flex-col gap-2">
            {countryChanged && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.country")}</p>}
            {hasPeople && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.notify")}</p>}
            {hasLocked && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.locked")}</p>}
          </div>
        );
      }}
      onSubmit={async (values) => {
        const result = await updateProject(project.id, values, assigns);
        if (result.outcome === "outside_period")
          return text("project.edit.shorten", {
            names: result.names.join(", "),
          });
        if (result.outcome !== "ok") return text("common.error.generic");
        const wasConfirmed = project.clientConfirmedAt !== null;
        if (values.confirmed !== wasConfirmed && !(await setClientConfirmed(project.id, values.confirmed))) return text("common.error.generic");
        await onSaved();
        return null;
      }}
    />
  );
}
