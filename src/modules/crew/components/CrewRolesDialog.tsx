// Rollen kiezen (J13 5, J14): from Onze rollen (H8), or a new role with only a name. A change holds for requests that
// come after it. For someone in service these are also his roles at Eigen personeel (J6).
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { RolePicker } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { Button, Modal, Skeleton, useToast } from "~/core/ui";
import { newRolePrefix, setCrewMemberRoles } from "~/modules/crew/crewMembers";
import { requestFailure } from "~/modules/crew/crewRequests";

export interface CrewRolesDialogProps {
  open: boolean;
  orgId: string;
  crewMemberId: string;
  name: string;
  kind: "employee" | "worker";
  roleIds: string[];
  onClose: () => void;
  onSaved: () => void;
}

/** Onze rollen with the new names picked here, which set_crew_member_roles makes on saving. */
export function useOwnRoles(orgId: string, enabled: boolean) {
  const roles = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId), enabled });
  const [added, setAdded] = useState<Array<{ id: string; name: string }>>([]);
  const list = [...(roles.data ?? []).map((r) => ({ id: r.id, name: r.name })), ...added];
  const create = async (name: string) => {
    const role = { id: `${newRolePrefix}${name}`, name };
    setAdded((current) => (current.some((r) => r.id === role.id) ? current : [...current, role]));
    return { id: role.id };
  };
  return { loading: roles.isPending && enabled, list, create, reset: () => setAdded([]) };
}

export function CrewRolesDialog({ open, orgId, crewMemberId, name, kind, roleIds, onClose, onSaved }: CrewRolesDialogProps) {
  const text = useText();
  const toast = useToast();
  const roles = useOwnRoles(orgId, open);
  const [value, setValue] = useState<string[]>(roleIds);
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await setCrewMemberRoles(crewMemberId, value);
    setBusy(false);
    if (!result.ok) return toast.problem(text(requestFailure(result.error)));
    toast.confirm(text("crew.roles.saved", { name }));
    roles.reset();
    onSaved();
  }

  return (
    <Modal open={open} onClose={onClose} title={text("crew.roles.title", { name })}>
      <form id="crew-roles" noValidate onSubmit={(event) => void save(event)} className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crew.roles.lead")}</p>
        {kind === "employee" && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.roles.staff")}</p>}
        {roles.loading ? (
          <Skeleton shape="row" />
        ) : (
          <RolePicker roles={roles.list} value={value} onChange={setValue} onCreate={roles.create} createLabel={text("crew.add.roles.new")} createHint={text("crew.add.roles.new.hint")} />
        )}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text("common.save")}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
