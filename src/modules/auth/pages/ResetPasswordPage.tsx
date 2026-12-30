// C6 Wachtwoord herstellen (step 0.4). The link of the mail carries a token_hash; it is checked once,
// then taken out of the address bar. After saving, the other sessions end and someone goes to their start.
import "~/core/i18n/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { useSession } from "~/core/auth/session";
import { saveNewPassword, startFor, verifyResetLink } from "~/core/auth/signIn";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Field, InlineNotice, PasswordField, Skeleton, passwordStrength } from "~/core/ui";
import { AuthPage } from "~/modules/auth/components/AuthPage";
import { fieldErrorKey, type ResetValues, resetSchema } from "~/modules/auth/schemas/auth";

type LinkState = "checking" | "valid" | "expired";

export default function ResetPasswordPage() {
  const text = useText();
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const [tokenHash] = useState(() => new URLSearchParams(location.search).get("token_hash"));
  const [link, setLink] = useState<LinkState>(tokenHash ? "checking" : "expired");
  const [failed, setFailed] = useState(false);
  const checked = useRef(false);
  const { control, handleSubmit, setError, formState } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "" },
  });

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    // The token leaves the address bar at once, so it stays out of the history and of a screenshot.
    if (location.search) window.history.replaceState(window.history.state, "", location.pathname);
    if (tokenHash) void verifyResetLink(tokenHash).then((valid) => setLink(valid ? "valid" : "expired"));
  }, [location.pathname, location.search, tokenHash]);

  const submit = async (values: ResetValues) => {
    setFailed(false);
    if (passwordStrength(values.password) === "weak") {
      setError("password", { message: "password.weak" }, { shouldFocus: true });
      return;
    }
    const result = await saveNewPassword(values.password);
    if (result.ok) {
      // The start shows auth.reset.done as a confirmation; AppFrame reads this state from step 0.6.
      const userId = session.status === "signed_in" ? session.userId : null;
      void navigate(userId ? await startFor(userId) : href("start"), { replace: true, state: { notice: "passwordChanged" } });
      return;
    }
    if (result.reason === "weak") setError("password", { message: "password.weak" }, { shouldFocus: true });
    else if (result.reason === "expired") setLink("expired");
    else setFailed(true);
  };

  if (link === "checking")
    return (
      <AuthPage page="C6" title={text("auth.reset.title")}>
        <div aria-busy="true">
          <Skeleton shape="text" count={2} />
        </div>
      </AuthPage>
    );

  if (link === "expired")
    return (
      <AuthPage page="C6" title={text("auth.reset.expired.title")} lead={text("auth.reset.expired.body")}>
        <Button size="lg" variant="primary" href={href("forgotPassword")}>
          {text("auth.reset.expired.again")}
        </Button>
      </AuthPage>
    );

  const error = fieldErrorKey(formState.errors.password?.message);
  return (
    <AuthPage page="C6" title={text("auth.reset.title")}>
      <form data-form="reset" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        {/* For a password manager: the account the new password belongs to, so it updates the right entry. */}
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={session.status === "signed_in" ? (session.email ?? "") : ""}
          readOnly
          tabIndex={-1}
          aria-hidden
          className="sr-only"
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Field label={text("auth.reset.password")} error={error ? text(error) : undefined}>
              <PasswordField name="password" autoComplete="new-password" value={field.value} onChange={field.onChange} strength />
            </Field>
          )}
        />
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
        <Button size="lg" variant="primary" type="submit" block loading={formState.isSubmitting}>
          {text("auth.reset.submit")}
        </Button>
      </form>
    </AuthPage>
  );
}
