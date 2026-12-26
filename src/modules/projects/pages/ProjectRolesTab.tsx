// E4.6 Rollen, the upper half of the tab Project (ARCHITECTUUR 3.98): the roles this company needs on the project. First the roles, then the people. A role of a
// main contractor on the same project is his own: neither side sees the other's (E4.6 5).
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  InlineNotice,
  List,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type RolePick,
  RolePickList,
} from "~/modules/projects/components/RolePickList";
import { RoleRow } from "~/modules/projects/components/RoleRow";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  type ProjectRole,
  questionsOpen,
  removeRole,
} from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import {
  useCertificateTypes,
  useProjectRoles,
} from "~/modules/projects/useRoles";

// The choice made on an empty tab opens Rol toevoegen with that choice in the address (E11 3).
const pickHref = (projectId: string, choice: RolePick) => {
  const base = href("projectRoleNew", { id: projectId });
  if (choice.source === "new") return `${base}?nieuw=1`;
  return choice.source === "own"
    ? `${base}?rol=${choice.role.id}`
    : `${base}?voorbeeld=${encodeURIComponent(choice.role.key)}`;
};

/** addInHead: Rol toevoegen stands in the head of Opzet, next to Rollen, and not above the list (D.7). */
export default function ProjectRolesTab({
  addInHead = false,
}: { addInHead?: boolean } = {}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const roles = useProjectRoles(project.id, orgId);
  const types = useCertificateTypes();
  const names = useMemo(
    () => new Map((types.data ?? []).map((t) => [t.key, t.name])),
    [types.data],
  );
  const [removing, setRemoving] = useState<ProjectRole | null>(null);
  const canAdd = project.archivedAt === null;
  // With shifts, the places per role come from the shifts (J1): the number on the role is then only a start.
  const planning = usePlanning(project.id);
  const places = useMemo(() => {
    const shifts = planning.data?.shifts ?? [];
    if (shifts.length === 0) return null;
    const byRole = new Map<string, number>();
    for (const shift of shifts)
      for (const need of shift.needs)
        byRole.set(need.roleId, (byRole.get(need.roleId) ?? 0) + need.count);
    return byRole;
  }, [planning.data]);

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["projectRoles", project.id],
    });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  if (roles.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void roles.refetch()}
      />
    );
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
          <EmptyState
            title={text("roles.empty.title")}
            body={text("roles.empty.body")}
          />
          {canAdd && (
            <div className="w-full max-w-[640px]">
              <RolePickList
                orgId={orgId}
                names={names}
                onPick={(choice) => void navigate(pickHref(project.id, choice))}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          {canAdd && !addInHead && (
            <div>
              <Button
                variant="primary"
                href={href("projectRoleNew", { id: project.id })}
              >
                {text("roles.add")}
              </Button>
            </div>
          )}
          <List columns={["minmax(0,1fr)", "auto"]}>
            {roles.data.map((role) => (
              <RoleRow
                key={role.id}
                projectId={project.id}
                role={role}
                names={names}
                onRemove={setRemoving}
                places={places ? (places.get(role.id) ?? 0) : null}
              />
            ))}
          </List>
          {roles.data.some((role) => questionsOpen(role) > 0) && (
            <InlineNotice
              variant="neutral"
              title={text("roles.questions.note")}
            />
          )}
        </>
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
            if (outcome === "invited")
              return toast.problem(text("roles.delete.blocked"));
            if (outcome !== "ok") throw new Error(outcome);
            toast.confirm(text("roles.delete.done"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
