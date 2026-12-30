// C1 Inloggen (step 0.4). Back to the page someone opened, or to their start.
import "~/core/i18n/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { clearReturn, readReturn, returnIsLink } from "~/core/auth/returnTo";
import { useSession } from "~/core/auth/session";
import { loginBlockMinutes, signInWithPassword, startFor } from "~/core/auth/signIn";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, Field, focusRing, InlineNotice, PasswordField, TextInput } from "~/core/ui";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";
import { fieldErrorKey, type LoginValues, loginSchema } from "~/modules/auth/schemas/auth";

type Failure = "wrong" | "tooMany" | "failed";

export default function LoginPage() {
  const text = useText();
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const expired = (location.state as { expired?: boolean } | null)?.expired === true;
  const [fromLink] = useState(returnIsLink);
  const [failure, setFailure] = useState<Failure | null>(null);
  const { control, handleSubmit, getValues, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Logged in, now or already when the page opened: on to the page someone wanted, or their start (C1 2, 5).
  const signedIn = session.status === "signed_in" ? session.userId : null;
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    void (async () => {
      const to = readReturn() ?? (await startFor(signedIn));
      if (cancelled) return;
      clearReturn();
      void navigate(to, { replace: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, navigate]);

  const submit = async (values: LoginValues) => {
    setFailure(null);
    const result = await signInWithPassword(values.email, values.password);
    // On success the session changes, and the effect above sends on.
    if (result.ok) return;
    if (result.reason === "unconfirmed") return void navigate(href("confirmEmail"), { state: { email: values.email.trim() } });
    setFailure(result.reason);
  };

  const errorOf = (name: keyof LoginValues) => {
    const key = fieldErrorKey(formState.errors[name]?.message);
    return key ? text(key) : undefined;
  };

  return (
    <AuthPage page="C1" title={text("auth.login.title")}>
      {(expired || fromLink) && (
        <div className="mb-5">
          <InlineNotice title={text(expired ? "auth.login.expired" : "auth.login.fromLink")} />
        </div>
      )}
      <form data-form="login" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Field label={text("auth.login.email")} error={errorOf("email")}>
              <TextInput name="email" type="email" autoComplete="username" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Field label={text("auth.login.password")} error={errorOf("password")}>
              <PasswordField name="password" autoComplete="current-password" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        {failure && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={
                failure === "wrong"
                  ? text("auth.login.wrong")
                  : failure === "tooMany"
                    ? text("auth.login.tooMany", { minutes: loginBlockMinutes })
                    : text("common.error.generic")
              }
            />
          </div>
        )}
        <Button size="lg" variant="primary" type="submit" block loading={formState.isSubmitting || signedIn !== null}>
          {text(formState.isSubmitting || signedIn !== null ? "auth.login.busy" : "auth.login.submit")}
        </Button>
        <Link to={href("forgotPassword")} state={{ email: getValues("email") }} className={cx(authLink, "self-start", focusRing)}>
          {text("auth.login.forgot")}
        </Link>
      </form>
      <p className="m-0 mt-7 border-t border-border-subtle pt-5 text-[14px] leading-[22px] text-text-secondary">
        {text("auth.login.noAccount.pilot")}{" "}
        <Link to={href("pilot")} className={cx(authLink, focusRing)}>
          {text("auth.login.noAccount.pilot.link")}
        </Link>
      </p>
    </AuthPage>
  );
}
