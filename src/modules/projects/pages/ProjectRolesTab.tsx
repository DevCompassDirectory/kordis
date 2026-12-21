// E4.6 Rollen: the roles this company needs on the project. First the roles, then the people. A role of a
// main contractor on the same project is his own: neither side sees the other's (E4.6 5).
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, ConfirmDialog, EmptyState, ErrorState, InlineNotice, List, Skeleton, useToast } from "~/core/ui";
import { AddRoleChoices, AddRoleDialog } from "~/modules/projects/components/AddRoleDialog";
import { RoleRow } from "~/modules/projects/components/RoleRow";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { type ProjectRole, questionsOpen, removeRole } from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import { useCertificateTypes, useProjectRoles } from "~/modules/projects/useRoles";

export default function ProjectRolesTab() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const roles = useProjectRoles(project.id, orgId);
  const types = useCertificateTypes();
  const names = useMemo(() => new Map((types.data ?? []).map((t) => [t.key, t.name])), [types.data]);
  const [adding, setAdding] = useState<false | "choose" | "own" | "example">(false);
  const [removing, setRemoving] = useState<ProjectRole | null>(null);
  const canAdd = project.archivedAt === null;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["projectRoles", project.id] });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  if (roles.isError) {
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void roles.refetch()} />;
  }
  if (!roles.data || !orgId) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  }

  return (
    <div data-tab="roles" className="flex flex-col gap-5">
      {roles.data.length === 0 ? (
        <div className="flex flex-col gap-4">
          <EmptyState title={text("roles.empty.title")} body={text("roles.empty.body")} />
          {canAdd && (
            <div className="mx-auto w-full max-w-[560px]">
              <AddRoleChoices
                onChoose={(choice) => (choice === "new" ? void navigate(href("projectRoleNew", { id: project.id })) : setAdding(choice))}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          {canAdd && (
            <div>
              <Button variant="primary" onClick={() => setAdding("choose")}>
                {text("roles.add")}
              </Button>
            </div>
          )}
          <List columns={["minmax(0,1fr)", "auto", "auto", "auto", "auto"]}>
            {roles.data.map((role) => (
              <RoleRow key={role.id} projectId={project.id} role={role} names={names} onRemove={setRemoving} />
            ))}
          </List>
          {roles.data.some((role) => questionsOpen(role) > 0) && <InlineNotice variant="neutral" title={text("roles.questions.note")} />}
        </>
      )}
      {adding && (
        <AddRoleDialog
          key={adding}
          open
          initialStep={adding}
          onClose={() => setAdding(false)}
          projectId={project.id}
          orgId={orgId}
          onCreated={refresh}
        />
      )}
      {removing && (
        <ConfirmDialog
          open
          onClose={() => setRemoving(null)}
          title={text("roles.delete.title", { name: removing.name })}
          body={<p className="m-0">{text("roles.delete.body")}</p>}
          confirmVerb={text("roles.delete")}
          variant="danger"
          onConfirm={async () => {
            const outcome = await removeRole(removing.id);
            if (outcome === "invited") return toast.problem(text("roles.delete.blocked"));
            if (outcome !== "ok") throw new Error(outcome);
            toast.confirm(text("roles.delete.done"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
