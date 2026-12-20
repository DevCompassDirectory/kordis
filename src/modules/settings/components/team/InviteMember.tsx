// Collega uitnodigen (H3 4): an address and a role; invite-member sends the link to D1.
import { type FormEvent, useState } from "react";
import { type InviteRole, inviteMember, inviteRoles } from "~/core/auth/team";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, Select, TextInput, useToast } from "~/core/ui";
import { roleCanKey, roleKey } from "~/modules/settings/components/team/roles";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteMember({ orgId, onInvited }: { orgId: string; onInvited: () => void }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>("planner");
  const [error, setError] = useState<{ email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  function close() {
    setOpen(false);
    setEmail("");
    setRole("planner");
    setError({});
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!emailPattern.test(address)) return setError({ email: text(address ? "common.field.email" : "common.field.required") });
    setBusy(true);
    const result = await inviteMember(orgId, address, role);
    setBusy(false);
    if (result.ok) {
      toast.confirm(text("settings.team.invite.sent", { email: address }));
      close();
      onInvited();
      return;
    }
    if (result.error.code === "conflict") return setError({ email: text("settings.team.invite.conflict") });
    setError({ form: text("common.error.generic") });
  }

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        {text("settings.team.invite")}
      </Button>
      <Modal open={open} onClose={close} title={text("settings.team.invite")}>
        <form id="invite-member" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <Field label={text("settings.team.invite.email")} error={error.email}>
            <TextInput name="email" type="email" autoComplete="off" value={email} onChange={setEmail} />
          </Field>
          <Field label={text("settings.team.invite.role")} hint={text(roleCanKey[role])}>
            <Select<InviteRole> name="role" value={role} onChange={setRole} options={inviteRoles.map((value) => ({ value, label: text(roleKey[value]) }))} />
          </Field>
          {error.form && (
            <p role="alert" className="m-0 text-[14px] text-danger-fg">
              {error.form}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={busy}>
              {text("settings.team.invite.submit")}
            </Button>
            <Button variant="ghost" onClick={close}>
              {text("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
