// Iemand uitnodigen (E10 4) and Opdrachtgever uitnodigen (F9 4): an address, for a company also a name.
// invite-connection sends the link to D5. During the pilot a zzp'er only reaches a company in Kordis.
import { type FormEvent, useState } from "react";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, TextInput, useToast } from "~/core/ui";
import { inviteConnection, type Side } from "~/modules/network/network";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteDialog({ orgId, side, open, onClose, onInvited }: { orgId: string; side: Side; open: boolean; onClose: () => void; onInvited: () => void }) {
  const text = useText();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<{ email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const company = side === "hiring_org";

  function close() {
    setEmail("");
    setName("");
    setError({});
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!emailPattern.test(address)) return setError({ email: text(address ? "common.field.email" : "common.field.required") });
    setBusy(true);
    const result = await inviteConnection({ orgId, side, email: address, ...(company && name.trim() ? { name: name.trim() } : {}) });
    setBusy(false);
    if (result.ok) {
      toast.confirm(text(company ? "network.invite.sent" : "clients.invite.sent", { email: address }));
      close();
      onInvited();
      return;
    }
    const { code, reason } = result.error;
    if (code === "conflict" && reason === "no_company") return setError({ email: text("clients.invite.noCompany") });
    if (code === "conflict") return setError({ email: company ? text("network.invite.exists", { email: address }) : text("clients.invite.exists") });
    if (code === "invalid_input" && reason === "self") return setError({ email: text(company ? "network.invite.self" : "clients.invite.self") });
    setError({ form: text("common.error.generic") });
  }

  return (
    <Modal open={open} onClose={close} title={text(company ? "network.invite.title" : "clients.invite.title")}>
      <form id="invite-connection" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        {company && (
          <Field label={text("network.invite.name")}>
            <TextInput name="name" autoComplete="off" value={name} onChange={setName} />
          </Field>
        )}
        <Field label={text(company ? "network.invite.email" : "clients.invite.email")} error={error.email}>
          <TextInput name="email" type="email" autoComplete="off" value={email} onChange={setEmail} />
        </Field>
        {!company && <InlineNotice title={text("clients.invite.pilot")} />}
        {error.form && (
          <p role="alert" className="m-0 text-[14px] text-danger-fg">
            {error.form}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            {text(company ? "network.invite.submit" : "clients.invite.submit")}
          </Button>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
