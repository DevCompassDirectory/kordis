// E11 Een nieuwe rol op het project (O.48): the role screen, empty, with question 1 open. A name is enough to save;
// the questions can wait. An owner or planner also puts the role in Onze rollen, with its answers (0130); a
// project lead only on this project. A role used before or an example comes from Rol toevoegen on Opzet.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { useToast } from "~/core/ui";
import { emptyDraft } from "~/modules/projects/components/role/roleDraft";
import { RoleScreen } from "~/modules/projects/components/role/RoleScreen";
import { RoleScreenState } from "~/modules/projects/components/role/RoleScreenState";
import { createRole, fetchNewRoleQuestions } from "~/modules/projects/roles";
import { projectKey, useProject } from "~/modules/projects/useProject";
import { useCertificateTypes } from "~/modules/projects/useRoles";

export default function ProjectRoleNewPage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const project = useProject(id);
  const types = useCertificateTypes();
  const questions = useQuery({ queryKey: ["newRoleQuestions", orgId], queryFn: () => fetchNewRoleQuestions(orgId!), enabled: orgId !== null });
  if (project.isSuccess && project.data === null) notFound();

  const p = project.data;
  if (!p || !types.data || !questions.data || party.status !== "ready") {
    return <RoleScreenState queries={[project, types, questions]} page="role-new" />;
  }
  const listed = party.party.role === "owner" || party.party.role === "planner";
  const opzet = href("projectRoles", { id: p.id });

  return (
    <RoleScreen
      page="role-new"
      isNew
      onProject
      initial={emptyDraft()}
      questions={questions.data}
      types={types.data}
      invited={false}
      projects={[]}
      projectsEmpty={text("role.projects.noneNew", { project: p.name })}
      crumb={[
        { label: text("projects.title"), href: href("projects") },
        { label: p.name, href: href("project", { id: p.id }) },
        { label: text("role.title.new") },
      ]}
      subtitle={text(listed ? "role.sub.newProject" : "role.sub.newProjectOnly", { project: p.name })}
      cancelHref={opzet}
      note={text("role.note")}
      onSave={async (draft, answers) => {
        const name = draft.name.trim();
        try {
          const outcome = await createRole(p.id, party.party.orgId, { name, headcount: draft.headcount, certificates: draft.certificates }, { listed, answers });
          if (outcome === "name_taken") return "name_taken";
        } catch {
          return "failed";
        }
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["projectRoles", p.id] }),
          queryClient.invalidateQueries({ queryKey: projectKey(p.id) }),
          queryClient.invalidateQueries({ queryKey: ["workRoles"] }),
        ]);
        toast.confirm(text(listed ? "role.created.project" : "role.created.projectOnly", { name, project: p.name }));
        void navigate(opzet);
        return null;
      }}
    />
  );
}
