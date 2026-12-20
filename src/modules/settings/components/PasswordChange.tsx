// Wachtwoord wijzigen (H1 4): the current password first, then the new one. Other sessions end.
import { type FormEvent, useState } from "react";
import { changePassword } from "~/core/auth/account";
import { loginBlockMinutes } from "~/core/auth/signIn";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Field, PasswordField, passwordStrength } from "~/core/ui";

export function PasswordChange({ email }: { email: string }) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [errors, setErrors] = useState<{
    current?: string;
    next?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function close() {
    setOpen(false);
    setCurrent("");
    setNext("");
    setErrors({});
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!current) found.current = text("common.field.required");
    const strength = passwordStrength(next);
    if (strength === "short") found.next = text("common.field.password.short");
    else if (strength === "weak")
      found.next = text("common.field.password.weak");
    setErrors(found);
    if (found.current || found.next) return;
    setBusy(true);
    const result = await changePassword(email, current, next);
    setBusy(false);
    if (result === "ok") {
      close();
      setDone(true);
      return;
    }
    setCurrent("");
    if (result === "wrong")
      setErrors({ current: text("settings.account.password.wrong") });
    else if (result === "weak")
      setErrors({ next: text("common.field.password.weak") });
    else if (result === "tooMany")
      setErrors({
        form: text("auth.login.tooMany", {
          minutes: String(loginBlockMinutes),
        }),
      });
    else setErrors({ form: text("common.error.generic") });
  }

  return (
    <div className="flex flex-col gap-4">
      {done && (
        <p
          role="status"
          className="m-0 text-[14px] leading-[22px] text-text-secondary"
        >
          {text("settings.account.password.done")}
        </p>
      )}
      {!open ? (
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            setOpen(true);
            setDone(false);
          }}
        >
          {text("settings.account.password.change")}
        </Button>
      ) : (
        <form
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex max-w-[420px] flex-col gap-4"
        >
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={email}
            readOnly
            hidden
          />
          <Field
            label={text("settings.account.password.current")}
            error={errors.current}
          >
            <PasswordField
              name="current-password"
              autoComplete="current-password"
              value={current}
              onChange={setCurrent}
            />
          </Field>
          <Field
            label={text("settings.account.password.new")}
            error={errors.next}
          >
            <PasswordField
              name="new-password"
              autoComplete="new-password"
              value={next}
              onChange={setNext}
              strength
            />
          </Field>
          {errors.form && (
            <p role="alert" className="m-0 text-[14px] text-danger-fg">
              {errors.form}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={busy}>
              {text("common.save")}
            </Button>
            <Button variant="ghost" onClick={close}>
              {text("common.cancel")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
