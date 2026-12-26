// Crewlid toevoegen (J13 4): a panel with the ways in, each with roles. Uit Eigen personeel: a medewerker, who stays
// medewerker. Uit je netwerk: a zzp'er with an active relation, who stays independent. Iemand nieuw, in dienst: a name
// and an address, an invitation with the role crew (invite-member), accepted through D1, with the roles that hold after accepting.
// Iemand nieuw, zzp'er: the kennismaking (invite-connection with crewRoles, D5); he stands under Uitnodigingen die
// openstaan until he accepts, then in the crew with those roles (P.13b, ARCHITECTUUR 3.109). Adding sends him nothing (J13 8).
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { RolePicker } from "~/core/patterns";
import { Button, ChoiceGroup, Field, Modal, Select, Skeleton, TextInput, useToast } from "~/core/ui";
import { requestFailure } from "~/modules/crew/crewRequests";
import { addCrewMember, fetchNetworkChoices, fetchStaffChoices, inviteCrewMember, inviteCrewWorker, setCrewMemberRoles, splitRoles } from "~/modules/crew/crewMembers";
import { useOwnRoles } from "./CrewRolesDialog";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Way = "staff" | "network" | "new";
type NewKind = "employee" | "worker";

export interface AddCrewMemberProps {
  open: boolean;
  orgId: string;
  /** Your own address: you cannot invite yourself. */
  ownEmail: string | null;
  onClose: () => void;
  onAdded: () => void;
}

export function AddCrewMember({ open, orgId, ownEmail, onClose, onAdded }: AddCrewMemberProps) {
  const text = useText();
  const toast = useToast();
  const [way, setWay] = useState<Way>("staff");
  const [memberId, setMemberId] = useState<string | null>(null);
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<NewKind>("employee");
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [error, setError] = useState<{ choice?: string; name?: string; email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const roles = useOwnRoles(orgId, open);
  const staff = useQuery({ queryKey: ["crewAddStaff", orgId], queryFn: () => fetchStaffChoices(orgId), enabled: open && way === "staff" });
  const network = useQuery({ queryKey: ["crewAddNetwork", orgId], queryFn: () => fetchNetworkChoices(orgId), enabled: open && way === "network" });

  function close() {
    setWay("staff");
    setMemberId(null);
    setConnectionId(null);
    setEmail("");
    setNewName("");
    setNewKind("employee");
    setRoleIds([]);
    setError({});
    roles.reset();
    onClose();
  }

  function chooseStaff(id: string) {
    setMemberId(id);
    // His roles at Eigen personeel are where he starts.
    setRoleIds(staff.data?.find((m) => m.memberId === id)?.roleIds ?? []);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError({});
    if (way === "new") {
      const address = email.trim().toLowerCase();
      if (!newName.trim()) return setError({ name: text("common.field.required") });
      if (!emailPattern.test(address)) return setError({ email: text(address ? "common.field.email" : "common.field.required") });
      if (ownEmail && address === ownEmail.toLowerCase()) return setError({ email: text("crew.add.self") });
      setBusy(true);
      // A new name has no id yet: the invitation carries the roles of Onze rollen only.
      const chosen = splitRoles(roleIds).roleIds;
      if (newKind === "worker") {
        const result = await inviteCrewWorker(orgId, address, newName.trim(), chosen);
        setBusy(false);
        if (!result.ok) {
          const { code, reason } = result.error;
          if (code === "conflict" && reason === "connected") return setError({ email: text("crew.add.email.network") });
          if (code === "invalid_input" && reason === "self") return setError({ email: text("crew.add.self") });
          return setError({ form: text(requestFailure(result.error)) });
        }
        toast.confirm(text("crew.add.invited", { email: address }));
        close();
        onAdded();
        return;
      }
      const result = await inviteCrewMember(orgId, address, chosen, newName.trim());
      setBusy(false);
      if (!result.ok) {
        if (result.error.code === "conflict") return setError({ email: text("crew.add.email.member") });
        return setError({ form: text(requestFailure(result.error)) });
      }
      toast.confirm(text("crew.add.invited", { email: address }));
      close();
      onAdded();
      return;
    }
    const id = way === "staff" ? memberId : connectionId;
    if (!id) return setError({ choice: text("common.field.required") });
    const name = way === "staff" ? (staff.data?.find((m) => m.memberId === id)?.name ?? "") : (network.data?.find((c) => c.connectionId === id)?.name ?? "");
    const { roleIds: existing, newNames } = splitRoles(roleIds);
    setBusy(true);
    const result = await addCrewMember({ orgId, ...(way === "staff" ? { memberId: id } : { connectionId: id }), roleIds: existing });
    if (result.ok && newNames.length > 0 && result.data.crewMemberId) await setCrewMemberRoles(result.data.crewMemberId, roleIds);
    setBusy(false);
    if (!result.ok) {
      const reason = result.error.reason ?? result.error.code;
      return setError(reason === "exists" ? { choice: text("crew.add.exists", { name }) } : { form: text(requestFailure(result.error)) });
    }
    toast.confirm(`${text("crew.add.done", { name })} ${text("crew.add.silent", { name })}`);
    close();
    onAdded();
  }

  const staffList = staff.data ?? [];
  const networkList = network.data ?? [];
  return (
    <Modal open={open} onClose={close} title={text("crew.add.title")}>
      <form id="add-crew-member" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crew.add.lead")}</p>
        <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{text("crew.add.way")}</legend>
          <ChoiceGroup<Way>
            name="add-way"
            value={way}
            onChange={(next) => {
              setWay(next);
              setError({});
            }}
            options={[
              { value: "staff", label: text("crew.add.way.staff"), description: text("crew.add.way.staff.note") },
              { value: "network", label: text("crew.add.way.network"), description: text("crew.add.way.network.note") },
              { value: "new", label: text("crew.add.way.new"), description: text("crew.add.way.new.note") },
            ]}
          />
        </fieldset>
        {way === "staff" &&
          (staff.isPending ? (
            <Skeleton shape="row" />
          ) : staffList.length === 0 ? (
            <p className="m-0 text-[14px] text-text-secondary">{text("crew.add.way.staff.empty")}</p>
          ) : (
            <Field label={text("crew.add.name")} error={error.choice}>
              <Select<string> name="add-staff" value={memberId} onChange={chooseStaff} options={staffList.map((m) => ({ value: m.memberId, label: m.name }))} />
            </Field>
          ))}
        {way === "network" &&
          (network.isPending ? (
            <Skeleton shape="row" />
          ) : networkList.length === 0 ? (
            <p className="m-0 text-[14px] text-text-secondary">{text("crew.add.way.network.empty")}</p>
          ) : (
            <Field label={text("crew.add.name")} error={error.choice}>
              <Select<string>
                name="add-network"
                value={connectionId}
                onChange={setConnectionId}
                options={networkList.map((c) => ({ value: c.connectionId, label: c.businessName ? `${c.name} · ${c.businessName}` : c.name }))}
              />
            </Field>
          ))}
        {way === "new" && (
          <>
            <Field label={text("crew.add.name")} error={error.name}>
              <TextInput name="add-name" autoComplete="off" value={newName} onChange={setNewName} />
            </Field>
            <Field label={text("crew.add.email")} error={error.email}>
              <TextInput name="add-email" type="email" autoComplete="off" value={email} onChange={setEmail} />
            </Field>
            <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
              <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{text("crew.add.kind")}</legend>
              <ChoiceGroup<NewKind>
                name="add-kind"
                value={newKind}
                onChange={(next) => {
                  setNewKind(next);
                  setError({});
                }}
                options={[
                  { value: "employee", label: text("crew.add.kind.employee"), description: text("crew.add.kind.employee.note") },
                  { value: "worker", label: text("crew.add.kind.worker"), description: text("crew.add.kind.worker.note") },
                ]}
              />
              <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.add.kind.hint")}</p>
            </fieldset>
          </>
        )}
        <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{text("crew.add.roles")}</legend>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(way === "new" ? "crew.add.roles.pending" : "crew.add.roles.hint")}</p>
          {roles.loading ? (
            <Skeleton shape="row" />
          ) : (
            <RolePicker
              roles={roles.list}
              value={roleIds}
              onChange={setRoleIds}
              {...(way === "new" ? {} : { onCreate: roles.create, createLabel: text("crew.add.roles.new"), createHint: text("crew.add.roles.new.hint") })}
            />
          )}
        </fieldset>
        {error.form && (
          <p role="alert" className="m-0 text-[14px] text-danger-fg">
            {error.form}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text(way === "new" ? "crew.add.invite" : "crew.add.submit")}
          </Button>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
