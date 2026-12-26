// Rol toevoegen (E11 3, E4.6 4): Onze rollen, the examples and a new role on one screen. Choosing one of the
// first two takes it over with only what differs per project (RoleTake); a new role opens the form.
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import {
  type ExampleRole,
  fetchExampleRoles,
  fetchWorkRoles,
  type RoleCertificate,
  type WorkRole,
} from "~/core/roles/workRoles";
import { Button, ErrorState, Skeleton } from "~/core/ui";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";

export type RolePick =
  | { source: "own"; role: WorkRole }
  | { source: "example"; role: ExampleRole }
  | { source: "new" };

export const exampleCertificates = (role: ExampleRole): RoleCertificate[] =>
  role.certificates.map((typeKey) => ({ typeKey, customName: null }));

export const useOwnRoles = (orgId: string) =>
  useQuery({
    queryKey: ["workRoles", orgId],
    queryFn: () => fetchWorkRoles(orgId),
  });
export const useExampleRoles = () =>
  useQuery({ queryKey: ["exampleRoles"], queryFn: fetchExampleRoles });

interface Props {
  orgId: string;
  names: Map<string, string>;
  onPick: (pick: RolePick) => void;
}

export function RolePickList({ orgId, names, onPick }: Props) {
  const text = useText();
  const own = useOwnRoles(orgId);
  const examples = useExampleRoles();

  if (own.isError || examples.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => {
          void own.refetch();
          void examples.refetch();
        }}
      />
    );
  }
  if (!own.data || !examples.data) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  }

  return (
    <div data-role-pick="" className="flex flex-col gap-8">
      <PickGroup
        title={text("roles.pick.own")}
        body={text("roles.pick.own.body")}
        group="own"
      >
        {own.data.length === 0 ? (
          <p className="m-0 text-[14px] leading-5 text-text-secondary">
            {text("roles.add.own.empty")}
          </p>
        ) : (
          own.data.map((role) => (
            <PickRow
              key={role.id}
              name={role.name}
              certificates={role.certificates}
              names={names}
              note={role.hasAnswers ? text("roles.pick.answers") : null}
              onChoose={() => onPick({ source: "own", role })}
            />
          ))
        )}
      </PickGroup>
      <PickGroup
        title={text("roles.pick.examples")}
        body={text("roles.add.example.body")}
        group="example"
      >
        {examples.data.map((role) => (
          <PickRow
            key={role.key}
            name={role.name}
            certificates={exampleCertificates(role)}
            names={names}
            note={null}
            onChoose={() => onPick({ source: "example", role })}
          />
        ))}
      </PickGroup>
      <PickGroup
        title={text("roles.add.new")}
        body={text("roles.add.new.body")}
        group="new"
      >
        <div>
          <Button onClick={() => onPick({ source: "new" })}>
            {text("roles.pick.newButton")}
          </Button>
        </div>
      </PickGroup>
    </div>
  );
}

function PickGroup({
  title,
  body,
  group,
  children,
}: {
  title: string;
  body: string;
  group: string;
  children: ReactNode;
}) {
  return (
    <section
      data-pick-group={group}
      aria-label={title}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-[17px] leading-[26px] font-semibold">
          {title}
        </h2>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{body}</p>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

interface RowProps {
  name: string;
  certificates: RoleCertificate[];
  names: Map<string, string>;
  note: string | null;
  onChoose: () => void;
}

function PickRow({ name, certificates, names, note, onChoose }: RowProps) {
  const text = useText();
  return (
    <div
      data-pick-row=""
      className="flex items-center gap-4 rounded-md border border-border-subtle bg-surface-raised px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-[14px] leading-[22px] font-medium">{name}</span>
        <RoleCertificates
          certificates={certificates}
          names={names}
          showNone={false}
        />
        {note && (
          <span className="text-[13px] leading-5 text-text-secondary">
            {note}
          </span>
        )}
      </div>
      <Button onClick={onChoose}>{text("roles.add.choose")}</Button>
    </div>
  );
}
