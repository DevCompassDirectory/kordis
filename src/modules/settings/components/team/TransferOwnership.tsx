// Eigenaarschap overdragen (H3 4): after your password. The other becomes owner, you become planner,
// and then you go to your starting point, because Team is not for you any more.
import { type FormEvent, useState } from "react";
import { checkPassword } from "~/core/auth/account";
import {
  type TeamMember,
  memberName,
  transferOwnership,
} from "~/core/auth/team";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, PasswordField } from "~/core/ui";

interface Props {
  open: boolean;
  onClose: () => void;
  orgId: string;
  orgName: string;
  member: TeamMember;
  email: string;
  onDone: (name: string) => void;
}

export function TransferOwnership({
  open,
  onClose,
  orgId,
  orgName,
  member,
  email,
  onDone,
}: Props) {
  const text = useText();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const name = memberName(member);

  function close() {
    setPassword("");
    setError({});
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!password) return setError({ password: text("common.field.required") });
    setBusy(true);
    const checked = await checkPassword(email, password);
    if (checked !== "ok") {
      setBusy(false);
      return setError(
        checked === "wrong"
          ? { password: text("settings.account.password.wrong") }
          : { form: text("common.error.generic") },
      );
    }
    const ok = await transferOwnership(orgId, member.profileId);
    setBusy(false);
    if (!ok) return setError({ form: text("common.error.generic") });
    setPassword("");
    onDone(name);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={text("settings.team.transfer.title", { name })}
      footer={
        <>
          <Button onClick={close}>{text("common.cancel")}</Button>
          <Button
            variant="danger"
            loading={busy}
            type="submit"
            form="transfer-ownership"
          >
            {text("settings.team.transfer")}
          </Button>
        </>
      }
    >
      <form
        id="transfer-ownership"
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-4"
      >
        <p className="m-0 text-[14px] leading-[22px]">
          {text("settings.team.transfer.body", { name, orgName })}
        </p>
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={email}
          readOnly
          hidden
        />
        <Field
          label={text("settings.team.transfer.password")}
          error={error.password}
        >
          <PasswordField
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
        </Field>
        {error.form && (
          <p role="alert" className="m-0 text-[14px] text-danger-fg">
            {error.form}
          </p>
        )}
      </form>
    </Modal>
  );
}
