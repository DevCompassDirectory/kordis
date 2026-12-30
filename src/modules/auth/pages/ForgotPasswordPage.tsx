// C5 Wachtwoord vergeten (step 0.4). The confirmation is the same for an address with and without an account.
import "~/core/i18n/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useLocation } from "react-router";
import { requestPasswordReset, resetBlockMinutes } from "~/core/auth/signIn";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, Field, focusRing, InlineNotice, TextInput } from "~/core/ui";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";
import { type ForgotValues, fieldErrorKey, forgotSchema } from "~/modules/auth/schemas/auth";

export default function ForgotPasswordPage() {
  const text = useText();
  const location = useLocation();
  const prefill = (location.state as { email?: string } | null)?.email ?? "";
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState<"tooMany" | "failed" | null>(null);
  const { control, handleSubmit, formState } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: typeof prefill === "string" ? prefill.slice(0, 254) : "" },
  });

  const submit = async (values: ForgotValues) => {
    setFailure(null);
    const result = await requestPasswordReset(values.email);
    if (result.ok) setSent(true);
    else setFailure(result.reason);
  };

  const back = (
    <Link to={href("login")} className={cx(authLink, focusRing)}>
      {text("auth.forgot.back")}
    </Link>
  );

  if (sent)
    return (
      <AuthPage page="C5" title={text("auth.forgot.sent.title")}>
        <div role="status" data-sent="">
          <p className="m-0 text-[15px] leading-[23px]">{text("auth.forgot.sent.body")}</p>
        </div>
        <p className="m-0 mt-6">{back}</p>
      </AuthPage>
    );

  const error = fieldErrorKey(formState.errors.email?.message);
  return (
    <AuthPage page="C5" title={text("auth.forgot.title")} lead={text("auth.forgot.lead")}>
      <form data-form="forgot" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Field label={text("auth.login.email")} error={error ? text(error) : undefined}>
              <TextInput name="email" type="email" autoComplete="email" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        {failure && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={failure === "tooMany" ? text("auth.forgot.tooMany", { minutes: resetBlockMinutes }) : text("common.error.generic")}
            />
          </div>
        )}
        <Button size="lg" variant="primary" type="submit" block loading={formState.isSubmitting}>
          {text("auth.forgot.submit")}
        </Button>
        <p className="m-0">{back}</p>
      </form>
    </AuthPage>
  );
}
