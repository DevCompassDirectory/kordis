import "~/core/i18n/auth";
import "~/core/i18n/links";
import { type FormEvent, useState } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Field,
  InlineNotice,
  PasswordField,
  passwordStrength,
  TextInput,
} from "~/core/ui";
import { linkTextLink } from "./LinkPage";

export interface AccountValues {
  firstName: string;
  lastName: string;
  password: string;
}

export type AccountField = keyof AccountValues;

export interface InlineAccountStepProps {
  /** The address of the link: it is the account's address, and stays fixed (D00 4). */
  email: string;
  reason: "accept" | "propose" | "answer";
  /** Logging in, for whoever has an account already; back on the same link afterwards. */
  loginHref: string;
  /** Gives the field the function refused, `weak` for a password Supabase found too easy, or a failure. */
  onSubmit: (
    values: AccountValues,
  ) => Promise<{
    field?: AccountField;
    weak?: boolean;
    failed?: boolean;
  } | null>;
}

/**
 * Maak eerst een account, on the link page itself (D00 4): a name and a password. No confirmation of
 * the address afterwards: the link is the proof. What was filled in stays when it fails.
 */
export function InlineAccountStep({
  email,
  reason,
  loginHref,
  onSubmit,
}: InlineAccountStepProps) {
  const text = useText();
  const [values, setValues] = useState<AccountValues>({
    firstName: "",
    lastName: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<AccountField, string>>>(
    {},
  );
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (field: AccountField) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<AccountField, string>> = {};
    if (!values.firstName.trim())
      next.firstName = text("common.field.required");
    if (!values.lastName.trim()) next.lastName = text("common.field.required");
    if (passwordStrength(values.password) === "short")
      next.password = text("common.field.password.short");
    setErrors(next);
    setFailed(false);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const problem = await onSubmit({
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
    });
    setBusy(false);
    if (!problem) return;
    if (problem.field)
      setErrors({
        [problem.field]: text(
          problem.weak ? "common.field.password.weak" : "common.field.required",
        ),
      });
    else setFailed(true);
  };

  return (
    <section
      data-account-step
      aria-labelledby="account-step-title"
      className="flex flex-col gap-4"
    >
      <div>
        <h2
          id="account-step-title"
          className="m-0 text-[20px] leading-7 font-semibold"
        >
          {text("link.account.title")}
        </h2>
        <p className="m-0 mt-1 text-[15px] leading-6 text-text-secondary">
          {text(`link.account.reason.${reason}`)}
        </p>
      </div>
      <p className="m-0 text-[15px] leading-6">
        {text("link.account.email", { email })}
      </p>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {/* For a password manager: the account the new password belongs to. */}
        <input
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          readOnly
          hidden
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={text("auth.register.firstName")}
            error={errors.firstName}
          >
            <TextInput
              name="firstName"
              autoComplete="given-name"
              value={values.firstName}
              onChange={set("firstName")}
            />
          </Field>
          <Field label={text("auth.register.lastName")} error={errors.lastName}>
            <TextInput
              name="lastName"
              autoComplete="family-name"
              value={values.lastName}
              onChange={set("lastName")}
            />
          </Field>
        </div>
        <Field label={text("auth.register.password")} error={errors.password}>
          <PasswordField
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={set("password")}
            strength
          />
        </Field>
        {failed && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={text("common.error.generic")}
            />
          </div>
        )}
        <Button variant="primary" type="submit" block loading={busy}>
          {text("link.account.submit")}
        </Button>
      </form>
      <Link to={loginHref} className={linkTextLink}>
        {text("link.account.hasAccount")}
      </Link>
    </section>
  );
}
