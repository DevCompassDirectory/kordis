// Nieuwe rol (E11 from E4.6): the form of deel 1, with the period and the country of the project. After
// saving, the role opens with the eleven questions.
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
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const types = useCertificateTypes();
  const orgId = party.status === "ready" ? party.party.orgId : null;

  if (types.isError) {
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void types.refetch()} />;
  }
  if (!types.data || !orgId) return <Skeleton shape="card" />;

  return (
    <div data-page="role-new" className="flex max-w-[640px] flex-col gap-5">
      <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{text("role.title.new")}</h2>
      <RoleForm
        initial={roleValuesFrom(project)}
        project={project}
        types={types.data}
        locked={false}
        submitLabel={text("role.save")}
        cancelHref={href("projectRoles", { id: project.id })}
        onSubmit={async (values) => {
          try {
            const id = await createRole(project.id, orgId, "new", null, values);
            await queryClient.invalidateQueries({ queryKey: ["projectRoles", project.id] });
            await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
            toast.confirm(text("role.saved"));
            void navigate(href("projectRole", { id: project.id, roleId: id }));
            return null;
          } catch {
            return text("common.error.generic");
          }
        }}
      />
    </div>
  );
}
