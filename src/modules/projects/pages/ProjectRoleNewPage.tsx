// Rol toevoegen (E11 3, from E4.6): first the choice of Onze rollen, an example or a new role; then taking it
// over with only what differs per project, or the form of a new role. The choice sits in the address
// (?rol=, ?voorbeeld=, ?nieuw=1), so back in the browser goes back to the choice.
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton, useToast } from "~/core/ui";
import { RoleForm } from "~/modules/projects/components/RoleForm";
import {
  exampleCertificates,
  type RolePick,
  RolePickList,
  useExampleRoles,
  useOwnRoles,
} from "~/modules/projects/components/RolePickList";
import { RoleTake } from "~/modules/projects/components/RoleTake";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  createRole,
  takeRole,
  type TakeValues,
} from "~/modules/projects/roles";
import { roleValuesFrom } from "~/modules/projects/roleSchema";
import { projectKey } from "~/modules/projects/useProject";
import { useCertificateTypes } from "~/modules/projects/useRoles";

export default function ProjectRoleNewPage() {
  const text = useText();
  const party = useActiveParty();
  const types = useCertificateTypes();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const names = useMemo(
    () => new Map((types.data ?? []).map((t) => [t.key, t.name])),
    [types.data],
  );
  const [params, setParams] = useSearchParams();

  if (types.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void types.refetch()}
      />
    );
  }
  if (!types.data || !orgId) return <Skeleton shape="card" />;

  const pick = (choice: RolePick) =>
    setParams(
      choice.source === "new"
        ? { nieuw: "1" }
        : choice.source === "own"
          ? { rol: choice.role.id }
          : { voorbeeld: choice.role.key },
    );
  const other = () => setParams({});
  const own = params.get("rol");
  const example = params.get("voorbeeld");

  return (
    <div data-page="role-new" className="flex max-w-[640px] flex-col gap-5">
      {params.get("nieuw") ? (
        <NewRole orgId={orgId} types={types.data} onOther={other} />
      ) : own || example ? (
        <TakeRole
          orgId={orgId}
          names={names}
          own={own}
          example={example}
          onOther={other}
        />
      ) : (
        <>
          <h2 className="m-0 text-[20px] leading-7 font-semibold">
            {text("roles.add.title")}
          </h2>
          <RolePickList orgId={orgId} names={names} onPick={pick} />
        </>
      )}
    </div>
  );
}

function useAfterCreate() {
  const { project } = useProjectOutlet();
  const navigate = useNavigate();
  const toast = useToast();
  const text = useText();
  const queryClient = useQueryClient();
  return async (id: string) => {
    await queryClient.invalidateQueries({
      queryKey: ["projectRoles", project.id],
    });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
    toast.confirm(text("role.saved"));
    void navigate(href("projectRole", { id: project.id, roleId: id }));
  };
}

function NewRole({
  orgId,
  types,
  onOther,
}: {
  orgId: string;
  types: Parameters<typeof RoleForm>[0]["types"];
  onOther: () => void;
}) {
  const text = useText();
  const { project } = useProjectOutlet();
  const done = useAfterCreate();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-[20px] leading-7 font-semibold">
          {text("role.title.new")}
        </h2>
        <Button variant="ghost" onClick={onOther}>
          {text("role.take.other")}
        </Button>
      </div>
      <RoleForm
        initial={roleValuesFrom(project)}
        project={project}
        types={types}
        locked={false}
        submitLabel={text("roles.add")}
        cancelHref={href("projectRoles", { id: project.id })}
        onSubmit={async (values) => {
          try {
            await done(
              await createRole(project.id, orgId, "new", null, values),
            );
            return null;
          } catch {
            return text("common.error.generic");
          }
        }}
      />
    </>
  );
}

interface TakeProps {
  orgId: string;
  names: Map<string, string>;
  own: string | null;
  example: string | null;
  onOther: () => void;
}

function TakeRole({ orgId, names, own, example, onOther }: TakeProps) {
  const text = useText();
  const { project } = useProjectOutlet();
  const ownRoles = useOwnRoles(orgId);
  const examples = useExampleRoles();
  const done = useAfterCreate();
  const list = own ? ownRoles : examples;
  const chosen = own
    ? (ownRoles.data ?? []).find((r) => r.id === own)
    : (examples.data ?? []).find((r) => r.key === example);
  const gone = Boolean(list.data) && !chosen;
  // A role that is gone (archived, or an old address): back to the choice.
  useEffect(() => {
    if (gone) onOther();
  }, [gone, onOther]);

  if (list.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void list.refetch()}
      />
    );
  }
  if (!list.data) return <Skeleton shape="card" />;

  if (!chosen) return null;
  const isExample = !own;
  const take = async (values: TakeValues) => {
    try {
      await done(
        await takeRole(
          project.id,
          orgId,
          isExample ? "example" : "own",
          own ?? example!,
          values,
        ),
      );
      return null;
    } catch {
      return text("common.error.generic");
    }
  };

  return (
    <RoleTake
      project={project}
      name={chosen.name}
      certificates={
        "id" in chosen ? chosen.certificates : exampleCertificates(chosen)
      }
      names={names}
      isExample={isExample}
      hasAnswers={"id" in chosen && chosen.hasAnswers}
      onSubmit={take}
      onOther={onOther}
    />
  );
}
