// E11 Rol op het project: deel 1 the role, deel 2 the eleven questions. Once someone is invited the role is
// fixed, except the number of people and adding a requirement (ARCHITECTUUR 3.63).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { AddRequirementDialog } from "~/modules/projects/components/AddRequirementDialog";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";
import { RoleForm } from "~/modules/projects/components/RoleForm";
import { RoleQuestions } from "~/modules/projects/components/RoleQuestions";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { fetchRoleQuestions, keepRole, type RoleDetail, saveRole } from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import { roleKey, useCertificateTypes, useRole } from "~/modules/projects/useRoles";

export default function ProjectRolePage() {
  const text = useText();
  const { roleId } = useParams();
  const { project } = useProjectOutlet();
  const role = useRole(roleId);
  const types = useCertificateTypes();
  const questions = useQuery({ queryKey: ["roleQuestions", roleId], queryFn: () => fetchRoleQuestions(roleId!), enabled: Boolean(roleId) });

  if (role.isSuccess && (role.data === null || role.data.projectId !== project.id)) notFound();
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
  const questions = useQuery({ queryKey: ["roleQuestions", role.id], queryFn: () => fetchRoleQuestions(role.id) });
  const names = useMemo(() => new Map((types.data ?? []).map((t) => [t.key, t.name])), [types.data]);
  const [adding, setAdding] = useState(false);
  const [keeping, setKeeping] = useState(false);
  const [keepProblem, setKeepProblem] = useState<string | null>(null);
  const canKeep = party.status === "ready" && (party.party.role === "owner" || party.party.role === "planner");

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: roleKey(role.id) });
    await queryClient.invalidateQueries({ queryKey: ["projectRoles", project.id] });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
  };

  async function keep() {
    setKeeping(true);
    setKeepProblem(null);
    try {
      const outcome = await keepRole(role.id);
      if (outcome === "name_taken") return setKeepProblem(text("role.nameTaken"));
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

  return (
    <div data-page="role" className="flex max-w-[640px] flex-col gap-8">
      <section className="flex flex-col gap-5">
        <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{text("role.part1")}</h2>
        {role.hasInvites && <InlineNotice variant="neutral" title={text("role.locked.title")} body={text("role.locked.body")} />}
        <RoleForm
          initial={{
            name: role.name,
            headcount: role.headcount,
            startsOn: role.startsOn,
            endsOn: role.endsOn,
            countryCode: role.countryCode,
            certificates: role.certificates,
          }}
          project={project}
          types={types.data ?? []}
          locked={role.hasInvites}
          lockedCertificates={
            <div className="flex flex-col items-start gap-3">
              <RoleCertificates certificates={role.certificates} names={names} />
              <Button onClick={() => setAdding(true)}>{text("role.addRequirement")}</Button>
            </div>
          }
          submitLabel={text("role.save")}
          cancelHref={href("projectRoles", { id: project.id })}
          onSubmit={async (values) => {
            const outcome = await saveRole(role.id, values, !role.hasInvites);
            if (outcome === "outside_project") return text("role.outsideProject");
            if (outcome === "locked") return text("role.locked.body");
            if (outcome !== "ok") return text("common.error.generic");
            toast.confirm(text("role.saved"));
            await refresh();
            return null;
          }}
        />
        {canKeep && !role.workRoleListed && (
          <div data-keep="" className="flex flex-col items-start gap-2 border-t border-border-subtle pt-4">
            <Button onClick={() => void keep()} loading={keeping}>
              {text("role.keep")}
            </Button>
            <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.keep.hint")}</p>
            {keepProblem && (
              <div role="alert">
                <InlineNotice variant="alert" title={keepProblem} />
              </div>
            )}
          </div>
        )}
      </section>
      {questions.data && questions.data.length > 0 && (
        <RoleQuestions
          roleId={role.id}
          questions={questions.data}
          answers={role.answers}
          lockedDossiers={role.lockedDossiers}
          onSaved={() => void queryClient.invalidateQueries({ queryKey: ["projectRoles", project.id] })}
        />
      )}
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
