// Account verwijderen (H7 4): the button opens a dialog that first says what goes and what stays, and why.
// Then the confirmation and the password. The password is checked first, as on H1; only then
// request-account-deletion. While something has to happen first, the dialog says what and asks nothing.
import { type FormEvent, useState } from "react";
import { checkPassword } from "~/core/auth/account";
import { loginBlockMinutes } from "~/core/auth/signIn";
import "~/core/i18n/auth";
import "~/core/i18n/privacy";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Checkbox, Field, Modal, PasswordField } from "~/core/ui";
import { BlockerList } from "~/modules/settings/components/privacy/BlockerList";
import { type Blocker, requestDeletion } from "~/modules/settings/privacy";

const gone = [
  "privacy.delete.gone.passport",
  "privacy.delete.gone.account",
  "privacy.delete.gone.business",
] as const;
const first = [
  "privacy.delete.first.jobs",
  "privacy.delete.first.owner",
] as const;

export interface DeleteAccountProps {
  email: string;
  blockers: Blocker[];
  /** Asked, or refused because something came up: the page reads the overview again. */
  onChanged: () => void;
}

export function DeleteAccount({
  email,
  blockers,
  onChanged,
}: DeleteAccountProps) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const blocked = blockers.length > 0;

  function close() {
    setOpen(false);
    setConfirmed(false);
    setPassword("");
    setError({});
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (blocked || !confirmed) return;
    if (!password) return setError({ password: text("common.field.required") });
    setBusy(true);
    const checked = await checkPassword(email, password);
    if (checked !== "ok") {
      setBusy(false);
      setPassword("");
      return setError(
        checked === "wrong"
          ? { password: text("settings.account.password.wrong") }
          : checked === "tooMany"
            ? {
                form: text("auth.login.tooMany", {
                  minutes: String(loginBlockMinutes),
                }),
              }
            : { form: text("common.error.generic") },
      );
    }
    const result = await requestDeletion();
    setBusy(false);
    if (result.ok) {
      close();
      return onChanged();
    }
    if (result.error.code === "conflict") {
      // Blocked, or already asked elsewhere: the overview says which.
      setPassword("");
      return onChanged();
    }
    setError({
      form:
        result.error.code === "rate_limited"
          ? text("common.error.tooMany", {
              minutes: result.error.minutes ?? 60,
            })
          : text("common.error.generic"),
    });
  }

  // A card of its own, as KORDIS-DESIGN 11.9 shows it: why not everything can go, with Verwijderen on the right
  // of it (under it on a phone). The dialog stays beside the button, so the card keeps its shape.
  return (
    <Card title={text("privacy.delete.title")} as="h2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 max-w-[64ch] text-[14px] leading-[22px] text-text-secondary">
          {text("privacy.delete.why")}
        </p>
        <div className="flex-none">
          <Button variant="danger" onClick={() => setOpen(true)}>
            {text("privacy.delete.open")}
          </Button>
          <Modal
            open={open}
            onClose={close}
            title={text("privacy.delete.title")}
            footer={
              <>
                <Button onClick={close}>{text("common.cancel")}</Button>
                <Button
                  variant="danger"
                  disabled={blocked || !confirmed}
                  loading={busy}
                  type="submit"
                  form="delete-account"
                >
                  {text("privacy.delete.submit")}
                </Button>
              </>
            }
          >
            <form
              id="delete-account"
              noValidate
              onSubmit={(event) => void submit(event)}
              className="flex flex-col gap-4"
            >
              <p className="m-0 text-[14px] leading-[22px] font-medium">
                {text("privacy.delete.lead")}
              </p>
              <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[14px] leading-[22px]">
                {gone.map((key) => (
                  <li key={key}>{text(key)}</li>
                ))}
                <li>{text("privacy.delete.stay")}</li>
                {first.map((key) => (
                  <li key={key}>{text(key)}</li>
                ))}
              </ul>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("privacy.delete.why")}
              </p>
              {blocked ? (
                <BlockerList blockers={blockers} />
              ) : (
                <>
                  <Checkbox
                    name="confirm-delete"
                    checked={confirmed}
                    onChange={setConfirmed}
                  >
                    {text("privacy.delete.confirm")}
                  </Checkbox>
                  <input
                    type="email"
                    name="username"
                    autoComplete="username"
                    value={email}
                    readOnly
                    hidden
                  />
                  <Field
                    label={text("privacy.delete.password")}
                    error={error.password}
                  >
                    <PasswordField
                      name="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={setPassword}
                    />
                  </Field>
                </>
              )}
              {error.form && (
                <p role="alert" className="m-0 text-[14px] text-danger-fg">
                  {error.form}
                </p>
              )}
            </form>
          </Modal>
        </div>
      </div>
    </Card>
  );
}
