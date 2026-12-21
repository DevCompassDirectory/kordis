// E5 Project bewerken: the form of E3, filled in. What was agreed with a person never changes here; the
// database refuses a period that a job falls outside of, and an archived project (ARCHITECTUUR 3.62).
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import { fetchLeadCandidates, type Project, projectValues, updateProject } from "~/modules/projects/projects";
import { projectKey, useProject } from "~/modules/projects/useProject";

export default function ProjectEditPage() {
  const text = useText();
  const { id } = useParams();
  const project = useProject(id);
  if (project.isSuccess && project.data === null) notFound();
  const p = project.data ?? null;
  return (
    <div data-page="project-edit">
      <PageShell
        title={text("project.edit.title")}
        subtitle={p?.name}
        primaryAction={null}
        width="form"
        back={p ? { label: p.name, href: href("project", { id: p.id }) } : undefined}
      >
        {project.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void project.refetch()} />
        ) : !p ? (
          <Skeleton shape="card" />
        ) : p.archivedAt ? (
          <InlineNotice variant="neutral" title={text("project.archived.notice", { date: formatMomentDate(p.archivedAt) })} />
        ) : (
          <EditForm project={p} />
        )}
      </PageShell>
    </div>
  );
}

function EditForm({ project }: { project: Project }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const role = party.status === "ready" ? party.party.role : null;
  const assigns = project.viewer === "manager" && (role === "owner" || role === "planner");
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const candidates = useQuery({ queryKey: ["leadCandidates", orgId], queryFn: () => fetchLeadCandidates(orgId!), enabled: assigns && orgId !== null });
  const hasPeople = project.people.some((p) => p.bookingState === "sent" || p.bookingState === "accepted");
  const hasLocked = project.people.some((p) => p.dossierState === "locked");

  if (assigns && candidates.data === undefined && !candidates.isError) return <Skeleton shape="card" />;

  return (
    <ProjectForm
      initial={projectValues(project)}
      candidates={assigns ? (candidates.data ?? []) : null}
      submitLabel={text("common.save")}
      cancelHref={href("project", { id: project.id })}
      notes={(values) => (
        <div className="flex flex-col gap-2">
          {values.countryCode !== project.countryCode && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.country")}</p>}
          {hasPeople && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.notify")}</p>}
          {hasLocked && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.edit.locked")}</p>}
        </div>
      )}
      onSubmit={async (values) => {
        const result = await updateProject(project.id, values, assigns);
        if (result.outcome === "outside_period") return text("project.edit.shorten", { names: result.names.join(", ") });
        if (result.outcome !== "ok") return text("common.error.generic");
        await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
        await queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.confirm(text("project.edit.done"));
        void navigate(href("project", { id: project.id }));
        return null;
      }}
    />
  );
}
