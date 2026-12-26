// E-mailadres wijzigen (H1 4 and 5). Asks the password first; the address changes only after the link in
// the mail to the new address. While that waits, the page shows it with Stuur opnieuw and Annuleren.
import { type FormEvent, useState } from "react";
import {
  cancelEmailChange,
  requestEmailChange,
  resendEmailChange,
} from "~/core/auth/account";
import { loginBlockMinutes } from "~/core/auth/signIn";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { SettingsBlock } from "~/core/patterns";
import {
  Button,
  Field,
  InlineNotice,
  PasswordField,
  TextInput,
} from "~/core/ui";

interface Props {
  email: string;
  pending: string | null;
  onPending: (next: string | null) => void;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailChange({ email, pending, onPending }: Props) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!emailPattern.test(next.trim()))
      found.email = text("common.field.email");
    if (!password) found.password = text("common.field.required");
    setErrors(found);
    if (found.email || found.password) return;
    setBusy(true);
    const result = await requestEmailChange(email, password, next);
    setBusy(false);
    setPassword("");
    if (result === "ok") {
      setOpen(false);
      setNext("");
      onPending(next.trim().toLowerCase());
      return;
    }
    if (result === "wrong")
      setErrors({ password: text("settings.account.password.wrong") });
    else if (result === "taken")
      setErrors({ email: text("settings.account.email.taken") });
    else if (result === "tooMany")
      setErrors({
        form: text("auth.login.tooMany", {
          minutes: String(loginBlockMinutes),
        }),
      });
    else setErrors({ form: text("common.error.generic") });
  }

  async function resend() {
    if (!pending) return;
    const result = await resendEmailChange(pending);
    setNote(
      result === "sent"
        ? null
        : text(
            result === "tooMany"
              ? "common.error.tooMany"
              : "common.error.generic",
          ),
    );
  }

  async function cancel() {
    if (await cancelEmailChange()) onPending(null);
    else setNote(text("common.error.generic"));
  }

  const below = pending ? (
    <InlineNotice
      title={text("settings.account.email.pending", { email: pending })}
      body={note ?? undefined}
      action={
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => void resend()}>
            {text("settings.account.email.resend")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void cancel()}>
            {text("settings.account.email.cancel")}
          </Button>
        </div>
      }
    />
  ) : open ? (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-4"
    >
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={text("settings.account.email.new")} error={errors.email}>
          <TextInput
            name="new-email"
            type="email"
            autoComplete="email"
            value={next}
            onChange={setNext}
          />
        </Field>
        <Field
          label={text("settings.account.email.password")}
          error={errors.password}
        >
          <PasswordField
            name="current-password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
        </Field>
      </div>
      {errors.form && (
        <p role="alert" className="m-0 text-[14px] text-danger-fg">
          {errors.form}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={busy}>
          {text("common.save")}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setOpen(false);
            setErrors({});
            setPassword("");
          }}
        >
          {text("common.cancel")}
        </Button>
      </div>
    </form>
  ) : undefined;

  // A block of Account (KORDIS-DESIGN 11.9): the address under the title, Wijzigen on the right. What waits or
  // the form opens under it.
  return (
    <SettingsBlock
      title={text("settings.account.email")}
      description={email}
      control={
        !open && !pending ? (
          <Button variant="secondary" onClick={() => setOpen(true)}>
            {text("settings.account.email.change")}
          </Button>
        ) : undefined
      }
    >
      {below}
    </SettingsBlock>
  );
}
