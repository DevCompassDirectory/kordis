// E4.6 Rollen, the first card of Opzet (ARCHITECTUUR 3.98): the roles this company needs on the project. First the roles, then the people. A role of a
// main contractor on the same project is his own: neither side sees the other's (E4.6 5).
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatList } from "~/core/i18n/format";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { Plus } from "lucide-react";
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, InfoTip, Skeleton, useToast } from "~/core/ui";
import { AddRolesDialog } from "~/modules/projects/components/AddRolesDialog";
import { RoleRow } from "~/modules/projects/components/RoleRow";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { rolePlaces } from "~/modules/projects/planning";
import { type ProjectRole, removeRole } from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import { useCertificateTypes, useProjectRoles } from "~/modules/projects/useRoles";

export default function ProjectRolesTab() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const roles = useProjectRoles(project.id, orgId);
  const types = useCertificateTypes();
  const names = useMemo(() => new Map((types.data ?? []).map((t) => [t.key, t.name])), [types.data]);
  const [removing, setRemoving] = useState<ProjectRole | null>(null);
  // In the address, so a shift without roles left can open it too (ShiftRoleDialog).
  const [params, setParams] = useSearchParams();
  const adding = params.has("rol");
  const setAdding = (on: boolean) => setParams(on ? { rol: "toevoegen" } : {}, { replace: true, preventScrollReset: true });
  const canAdd = project.archivedAt === null;
  const planning = usePlanning(project.id);
  const places = useMemo(() => (planning.data ? rolePlaces(planning.data) : null), [planning.data]);

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["projectRoles", project.id],
    });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  let body;
  if (roles.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void roles.refetch()} />;
  } else if (!roles.data || !orgId) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3 p-4 sm:px-5">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (roles.data.length === 0) {
    body = (
      <div className="flex flex-col gap-4 p-4 sm:px-5">
        <EmptyState title={text("roles.empty.title")} body={text("roles.empty.body")} />
        {canAdd && (
          <div>
            <Button variant="primary" onClick={() => setAdding(true)}>
              {text("roles.add")}
            </Button>
          </div>
        )}
      </div>
    );
  } else {
    body = (
      <ul className="m-0 list-none p-0">
        {roles.data.map((role) => (
          <RoleRow
            key={role.id}
            projectId={project.id}
            role={role}
            names={names}
            onRemove={canAdd ? setRemoving : undefined}
            places={places ? (places.get(role.id) ?? { slots: 0, shifts: 0 }) : null}
          />
        ))}
      </ul>
    );
  }

  return (
    <Card
      title={text("project.section.roles")}
      tip={<InfoTip text={text("project.setup.tip.roles")} />}
      as="h2"
      region
      flush
      action={
        canAdd && roles.data && roles.data.length > 0 ? (
          <Button size="sm" icon={<Plus aria-hidden="true" className="size-3.5" />} onClick={() => setAdding(true)}>
            {text("roles.add")}
          </Button>
        ) : undefined
      }
    >
      <div data-tab="roles">{body}</div>
      {adding && canAdd && orgId && (
        <AddRolesDialog
          projectId={project.id}
          orgId={orgId}
          taken={(roles.data ?? []).map((r) => r.name)}
          names={names}
          onClose={() => setAdding(false)}
          onAdded={async (added) => {
            await refresh();
            setAdding(false);
            toast.confirm(text("roles.pick.done", { count: added.length, roles: formatList(added) }));
          }}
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
    </Card>
  );
}
