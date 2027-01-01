// E11 Een rol op het project (O.48): the role screen with this role. Opslaan sends the name, the number per shift,
// the certificates and the changed answers at once (save_project_role); then back to Opzet, or to Afronden when
// Afronden sent you here because the role still had open questions. Once people are
// invited the name stays and a certificate can only be added (ARCHITECTUUR 3.63, 3.95).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { useToast } from "~/core/ui";
import { draftFrom } from "~/modules/projects/components/role/roleDraft";
import { RoleScreen } from "~/modules/projects/components/role/RoleScreen";
import { RoleScreenState } from "~/modules/projects/components/role/RoleScreenState";
import { fetchRoleProjects, fetchRoleQuestions, saveRole } from "~/modules/projects/roles";
import { returnParam, useOpenDossier } from "~/modules/projects/useOpenDossier";
import { projectKey, useProject } from "~/modules/projects/useProject";
import { roleKey, useCertificateTypes, useRole } from "~/modules/projects/useRoles";

export default function ProjectRolePage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id, roleId } = useParams();
  const [params] = useSearchParams();
  const completing = params.get(returnParam);
  const openDossier = useOpenDossier();
  const party = useActiveParty();
  const project = useProject(id);
  const role = useRole(roleId);
  const types = useCertificateTypes();
  const questions = useQuery({ queryKey: ["roleQuestions", roleId], queryFn: () => fetchRoleQuestions(roleId!), enabled: Boolean(roleId) });
  const workRoleId = role.data?.workRoleId;
  const projects = useQuery({ queryKey: ["roleProjects", workRoleId], queryFn: () => fetchRoleProjects(workRoleId!), enabled: Boolean(workRoleId) });
  if ((project.isSuccess && project.data === null) || (role.isSuccess && role.data === null)) notFound();

  const p = project.data;
  const r = role.data;
  const loaded = [project, role, types, questions, projects];
  if (!p || !r || !types.data || !questions.data || !projects.data || party.status !== "ready") {
    return <RoleScreenState queries={loaded} page="project-role" />;
  }
  const opzet = href("projectRoles", { id: p.id });
  const back = completing ? href("projectDossiers", { id: p.id }) : opzet;

  return (
    <RoleScreen
      key={r.id}
      page="project-role"
      isNew={false}
      onProject
      initial={draftFrom(r)}
      questions={questions.data}
      types={types.data}
      invited={r.hasInvites}
      projects={projects.data}
      projectsEmpty={text("role.projects.none")}
      crumb={[
        { label: text("projects.title"), href: href("projects") },
        { label: p.name, href: href("project", { id: p.id }) },
        { label: r.name },
      ]}
      subtitle={text("role.sub", { org: party.party.name, count: r.usedOn })}
      cancelHref={back}
      note={text("role.note")}
      onSave={async (draft, answers) => {
        try {
          const outcome = await saveRole(r.id, { name: draft.name.trim(), headcount: draft.headcount, certificates: draft.certificates }, answers);
          if (outcome === "locked") {
            void role.refetch();
            return "locked";
          }
          if (outcome !== "ok") return "failed";
        } catch {
          return "failed";
        }
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: roleKey(r.id) }),
          queryClient.invalidateQueries({ queryKey: ["roleQuestions", r.id] }),
          queryClient.invalidateQueries({ queryKey: ["projectRoles", p.id] }),
          queryClient.invalidateQueries({ queryKey: projectKey(p.id) }),
        ]);
        toast.confirm(
          r.lockedDossiers > 0 && answers.length > 0
            ? text("role.answersChanged", { count: r.lockedDossiers })
            : text("role.saved", { name: draft.name.trim() }),
        );
        if (completing) void openDossier(completing);
        else void navigate(opzet);
        return null;
      }}
    />
  );
}
