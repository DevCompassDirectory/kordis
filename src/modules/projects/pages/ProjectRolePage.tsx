// E11 Rol op het project: an overview, not a form. The card De rol with Wijzigen (a dialog), the eleven
// questions, and the way on: Persoon inhuren voor deze rol. Once someone is invited the role is fixed,
// except the number of people and adding a requirement (ARCHITECTUUR 3.63, 3.95).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import {
  Button,
  cx,
  ErrorState,
  focusRing,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import { AddRequirementDialog } from "~/modules/projects/components/AddRequirementDialog";
import { RoleEditDialog } from "~/modules/projects/components/RoleEditDialog";
import { RoleQuestions } from "~/modules/projects/components/RoleQuestions";
import { RoleSummary } from "~/modules/projects/components/RoleSummary";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  fetchRoleQuestions,
  keepRole,
  type RoleDetail,
  saveRole,
} from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import {
  roleKey,
  useCertificateTypes,
  useRole,
} from "~/modules/projects/useRoles";

export default function ProjectRolePage() {
  const text = useText();
  const { roleId } = useParams();
  const { project } = useProjectOutlet();
  const role = useRole(roleId);
  const types = useCertificateTypes();
  const questions = useQuery({
    queryKey: ["roleQuestions", roleId],
    queryFn: () => fetchRoleQuestions(roleId!),
    enabled: Boolean(roleId),
  });

  if (
    role.isSuccess &&
    (role.data === null || role.data.projectId !== project.id)
  )
    notFound();
  const failed = role.isError || types.isError || questions.isError;
  if (failed) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => {
          void role.refetch();
          void types.refetch();
          void questions.refetch();
        }}
      />
    );
  }
  if (!role.data || !types.data || !questions.data) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="card" />
        <Skeleton shape="card" />
      </div>
    );
  }
  return <RoleScreen key={role.data.id} role={role.data} />;
}

function RoleScreen({ role }: { role: RoleDetail }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const types = useCertificateTypes();
  const questions = useQuery({
    queryKey: ["roleQuestions", role.id],
    queryFn: () => fetchRoleQuestions(role.id),
  });
  const names = useMemo(
    () => new Map((types.data ?? []).map((t) => [t.key, t.name])),
    [types.data],
  );
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [keeping, setKeeping] = useState(false);
  const [keepProblem, setKeepProblem] = useState<string | null>(null);
  const canKeep =
    party.status === "ready" &&
    (party.party.role === "owner" || party.party.role === "planner");

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: roleKey(role.id) });
    await queryClient.invalidateQueries({
      queryKey: ["projectRoles", project.id],
    });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  async function keep() {
    setKeeping(true);
    setKeepProblem(null);
    try {
      const outcome = await keepRole(role.id);
      if (outcome === "name_taken")
        return setKeepProblem(text("role.nameTaken"));
      if (outcome !== "ok") return setKeepProblem(text("common.error.generic"));
      toast.confirm(text("role.kept"));
      await queryClient.invalidateQueries({ queryKey: ["workRoles"] });
      await refresh();
    } catch {
      setKeepProblem(text("common.error.generic"));
    } finally {
      setKeeping(false);
    }
  }

  const canEdit = project.archivedAt === null;

  return (
    <div data-page="role" className="flex max-w-[640px] flex-col gap-8">
      {/* E11 2: back to the roles of Opzet, in the style of the back link of a page. */}
      <Link
        to={href("projectRoles", { id: project.id })}
        className={cx(
          "-mb-4 inline-flex items-center gap-1.5 self-start text-[14px] text-text-secondary no-underline hover:text-text-primary",
          focusRing,
        )}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {text("role.back")}
      </Link>
      <RoleSummary
        role={role}
        names={names}
        canEdit={canEdit}
        onEdit={() => setEditing(true)}
        onAddRequirement={() => setAdding(true)}
      />
      {questions.data && questions.data.length > 0 && (
        <RoleQuestions
          roleId={role.id}
          questions={questions.data}
          answers={role.answers}
          lockedDossiers={role.lockedDossiers}
          onSaved={() =>
            void queryClient.invalidateQueries({
              queryKey: ["projectRoles", project.id],
            })
          }
        />
      )}
      {canEdit && (
        <div
          data-role-actions=""
          className="flex flex-col items-start gap-3 border-t border-border-subtle pt-5"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              href={`${href("projectHire", { id: project.id })}?rol=${role.id}`}
            >
              {text("role.hire")}
            </Button>
            {canKeep && !role.workRoleListed && (
              <Button onClick={() => void keep()} loading={keeping}>
                {text("role.keep")}
              </Button>
            )}
          </div>
          {canKeep && !role.workRoleListed && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("role.keep.hint")}
            </p>
          )}
          {keepProblem && (
            <div role="alert">
              <InlineNotice variant="alert" title={keepProblem} />
            </div>
          )}
        </div>
      )}
      <RoleEditDialog
        open={editing}
        onClose={() => setEditing(false)}
        role={role}
        project={project}
        types={types.data ?? []}
        onSave={async (values) => {
          const outcome = await saveRole(role.id, values, !role.hasInvites);
          if (outcome === "outside_project") return text("role.outsideProject");
          if (outcome === "locked") return text("role.locked.body");
          if (outcome !== "ok") return text("common.error.generic");
          toast.confirm(text("role.saved"));
          await refresh();
          return null;
        }}
      />
      <AddRequirementDialog
        open={adding}
        onClose={() => setAdding(false)}
        roleId={role.id}
        types={types.data ?? []}
        current={role.certificates}
        onAdded={refresh}
      />
    </div>
  );
}
