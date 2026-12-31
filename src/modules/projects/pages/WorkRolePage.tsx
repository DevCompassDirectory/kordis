// H8 Een rol in Onze rollen (O.48): the same role screen as on a project, without the number per shift. Its answers
// are those of the company (work_role_answers, 0130); a project takes them over as Na te lopen when the role is put
// on it. /instellingen/rollen/nieuw starts empty. Owner and planner only: Onze rollen links here for them.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { fetchWorkRoles, saveWorkRole } from "~/core/roles/workRoles";
import { useToast } from "~/core/ui";
import { draftFrom, emptyDraft } from "~/modules/projects/components/role/roleDraft";
import { RoleScreen } from "~/modules/projects/components/role/RoleScreen";
import { RoleScreenState } from "~/modules/projects/components/role/RoleScreenState";
import { fetchNewRoleQuestions, fetchRoleProjects } from "~/modules/projects/roles";
import { useCertificateTypes } from "~/modules/projects/useRoles";

export default function WorkRolePage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { roleId } = useParams();
  const isNew = roleId === undefined;
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const roles = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId!), enabled: orgId !== null });
  const types = useCertificateTypes();
  const questions = useQuery({ queryKey: ["newRoleQuestions", orgId], queryFn: () => fetchNewRoleQuestions(orgId!), enabled: orgId !== null });
  const projects = useQuery({ queryKey: ["roleProjects", roleId], queryFn: () => fetchRoleProjects(roleId!), enabled: !isNew });
  const role = isNew ? null : roles.data?.find((r) => r.id === roleId);
  if (!isNew && roles.isSuccess && !role) notFound();

  if (!roles.data || !types.data || !questions.data || (!isNew && (!role || !projects.data)) || party.status !== "ready") {
    return <RoleScreenState queries={[roles, types, questions, projects]} page="work-role" />;
  }
  const list = href("settingsRoles");

  return (
    <RoleScreen
      key={roleId ?? "new"}
      page="work-role"
      isNew={isNew}
      onProject={false}
      initial={role ? draftFrom(role) : emptyDraft()}
      questions={questions.data}
      types={types.data}
      invited={false}
      projects={projects.data ?? []}
      projectsEmpty={text(isNew ? "role.projects.noneSettings" : "role.projects.none")}
      crumb={[
        { label: text("app.nav.settings"), href: href("settings") },
        { label: text("ownRoles.title"), href: list },
        { label: role?.name ?? text("role.title.new") },
      ]}
      subtitle={role ? text("role.sub", { org: party.party.name, count: role.usedOn }) : text("role.sub.newSettings", { org: party.party.name })}
      cancelHref={list}
      // Here a change reaches only the projects the role goes on next; the dossiers on a project stay as they are.
      note={role && role.usedOn > 0 ? text("ownRoles.edit.note", { count: role.usedOn }) : text("ownRoles.edit.noteNone")}
      onSave={async (draft, answers) => {
        const name = draft.name.trim();
        try {
          const outcome = await saveWorkRole(party.party.orgId, role?.id ?? null, name, draft.certificates, answers);
          if (outcome.outcome === "name_taken") return "name_taken";
          if (outcome.outcome !== "ok") return "failed";
        } catch {
          return "failed";
        }
        await queryClient.invalidateQueries({ queryKey: ["workRoles", party.party.orgId] });
        toast.confirm(text(isNew ? "role.created.settings" : "role.saved", { name }));
        void navigate(list);
        return null;
      }}
    />
  );
}
