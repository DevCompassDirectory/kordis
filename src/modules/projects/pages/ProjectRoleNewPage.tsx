// A new role on the project (E11 3), with its own name and requirements. A role used before or an example comes from the
// window Rol toevoegen on Opzet (AddRolesDialog).
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ErrorState, Skeleton, useToast } from "~/core/ui";
import { RoleForm } from "~/modules/projects/components/RoleForm";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { createRole } from "~/modules/projects/roles";
import { roleValuesFrom } from "~/modules/projects/roleSchema";
import { projectKey } from "~/modules/projects/useProject";
import { useCertificateTypes } from "~/modules/projects/useRoles";

export default function ProjectRoleNewPage() {
  const text = useText();
  const party = useActiveParty();
  const types = useCertificateTypes();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const { project } = useProjectOutlet();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  if (types.isError) {
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void types.refetch()} />;
  }
  if (!types.data || !orgId) return <Skeleton shape="card" />;

  return (
    <div data-page="role-new" className="flex max-w-[640px] flex-col gap-5">
      <h2 className="m-0 text-[20px] leading-7 font-semibold">{text("role.title.new")}</h2>
      <RoleForm
        initial={roleValuesFrom(project)}
        project={project}
        types={types.data}
        locked={false}
        submitLabel={text("roles.add")}
        cancelHref={href("projectRoles", { id: project.id })}
        onSubmit={async (values) => {
          try {
            const roleId = await createRole(project.id, orgId, "new", null, values);
            await queryClient.invalidateQueries({ queryKey: ["projectRoles", project.id] });
            await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
            toast.confirm(text("role.saved"));
            void navigate(href("projectRole", { id: project.id, roleId }));
            return null;
          } catch {
            return text("common.error.generic");
          }
        }}
      />
    </div>
  );
}
