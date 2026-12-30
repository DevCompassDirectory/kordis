// C3 Registreren, formulier (step 0.5). During the pilot only with an invitation: its link carries a
// token, which leaves the address bar at once (C3 8). The country decides which number is asked. The
// invitation says which kind of account it is for (ARCHITECTUUR 3.65): a pilot invitation the kind of
// the application, an invitation to meet from a company a zzp account.
import "~/core/i18n/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import type { Country } from "~shared/registration.ts";
import pilotAgreement from "/content/juridisch/pilotafspraak.md";
import { checkInvite, registerAccount, registrationMode, takeInviteFromAddress } from "~/core/auth/registration";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { notFound } from "~/core/routing/notFound";
import { Button, cx, Disclosure, Field, focusRing, InlineNotice, PasswordField, Select, Skeleton, TextInput } from "~/core/ui";
import { AcceptField } from "~/modules/auth/components/AcceptField";
import { AuthPage, authLink } from "~/modules/auth/components/AuthPage";
import { NumberFields } from "~/modules/auth/components/NumberFields";
import { PilotOnly } from "~/modules/auth/components/PilotOnly";
import { useSignedInRedirect } from "~/modules/auth/components/useSignedInRedirect";
import { type RegisterValues, registerErrorKey, registerSchema } from "~/modules/auth/schemas/register";

/** The sectors there are (DATABASE 3.2). With one, the form does not ask (ARCHITECTUUR 3.39). */
export const sectors = ["events"] as const;

const countryOptions: Country[] = ["NL", "BE", "DE", "other"];
const countryLabel = {
  NL: "auth.register.country.nl",
  BE: "auth.register.country.be",
  DE: "auth.register.country.de",
  other: "auth.register.country.other",
} as const;

type Invite =
  | { state: "none" }
  | { state: "checking"; token: string }
  | { state: "valid"; token: string; email: string; kind: "company" | "sole_trader"; pilot: boolean }
  | { state: "expired" };

export default function RegisterPage() {
  const text = useText();
  const navigate = useNavigate();
  const { type } = useParams();
  if (type !== "bedrijf" && type !== "zzp") notFound();
  const kind = type === "bedrijf" ? "company" : "sole_trader";
  const company = kind === "company";
  const signedIn = useSignedInRedirect();

  // The token leaves the address bar the moment the page opens (C3 8); doing it twice changes nothing.
  const [invite, setInvite] = useState<Invite>(() => {
    const token = takeInviteFromAddress();
    return token ? { state: "checking", token } : { state: "none" };
  });
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current || invite.state !== "checking") return;
    checked.current = true;
    const token = invite.token;
    void checkInvite(token).then((result) => {
      if (result.ok) setInvite({ state: "valid", token, email: result.data.email, kind: result.data.kind, pilot: result.data.pilot });
      else setInvite(result.error.code.startsWith("token_") && result.error.code !== "token_invalid" ? { state: "expired" } : { state: "none" });
    });
  }, [invite]);
  const invited = invite.state === "valid";
  const pilot = invite.state === "valid" && invite.pilot;

  const [failure, setFailure] = useState<{ key: Parameters<typeof text>[0]; values?: Record<string, string | number> } | null>(null);
  const { control, handleSubmit, setError, setValue, resetField, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      orgName: "",
      country: "NL",
      registrationNumber: "",
      tradeRegisterNumber: "",
      vatNumber: "",
      sector: sectors[0],
      acceptTerms: false,
      acceptDpa: false,
      acceptPilot: false,
      needsDpa: company,
      needsPilot: false,
    },
  });
  const country = useWatch({ control, name: "country" });
  const orgName = useWatch({ control, name: "orgName" });

  // The address of the invitation is filled in and cannot change (C3 3).
  useEffect(() => {
    if (invite.state !== "valid") return;
    setValue("email", invite.email);
    setValue("needsPilot", invite.pilot);
  }, [invite, setValue]);

  if (invite.state === "checking") {
    return (
      <AuthPage page="C3" title={text(company ? "auth.register.title.company" : "auth.register.title.worker")}>
        <Skeleton shape="text" count={3} />
      </AuthPage>
    );
  }
  if (invite.state === "expired") {
    return (
      <AuthPage page="C3" title={text("auth.register.invite.expired.title")} lead={text("auth.register.invite.expired.body")}>
        <Button size="lg" variant="primary" block href={href("contact")}>
          {text("auth.register.invite.request")}
        </Button>
      </AuthPage>
    );
  }
  // The invitation is for the other kind of account: go there, the token stays in this tab.
  if (invite.state === "valid" && invite.kind !== kind) {
    return <Navigate to={href("registerForm", { type: invite.kind === "company" ? "bedrijf" : "zzp" })} replace />;
  }
  // During the pilot: only with a valid invitation (C3 5).
  if (registrationMode === "invite_only" && !invited) return <PilotOnly page="C3" />;

  const submit = async (values: RegisterValues) => {
    setFailure(null);
    const result = await registerAccount({
      kind,
      ...(invited ? { invite: invite.token } : {}),
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
      orgName: values.orgName,
      country: values.country,
      registrationNumber: values.registrationNumber,
      tradeRegisterNumber: values.tradeRegisterNumber,
      vatNumber: values.vatNumber,
      sector: values.sector,
      acceptTerms: values.acceptTerms,
      ...(company ? { acceptDpa: values.acceptDpa } : {}),
      ...(pilot ? { acceptPilot: values.acceptPilot } : {}),
    });
    if (result.ok) return void navigate(href("confirmEmail"), { state: { email: values.email.trim(), type } });
    const error = result.error;
    if (error.code === "invalid_input" && error.field && error.field in values) {
      const key = registerErrorKey(error.reason ?? "required");
      if (key) return setError(error.field as keyof RegisterValues, { message: error.reason ?? "required" });
    }
    if (error.code.startsWith("token_")) return setInvite({ state: "expired" });
    // What was typed stays, except the password (C3 5).
    resetField("password");
    const shown = errorText(error);
    setFailure(error.code === "rate_limited" ? { key: shown.key, values: shown.values } : { key: "auth.register.failed" });
  };

  const errorOf = (name: keyof RegisterValues) => {
    const key = registerErrorKey(formState.errors[name]?.message);
    return key ? text(key) : undefined;
  };
  const textField = (name: "firstName" | "lastName" | "orgName", label: string, autoComplete: string, hint?: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field label={label} hint={hint} error={errorOf(name)}>
          <TextInput name={name} autoComplete={autoComplete} value={field.value} onChange={field.onChange} />
        </Field>
      )}
    />
  );

  return (
    <AuthPage page="C3" title={text(company ? "auth.register.title.company" : "auth.register.title.worker")} wide>
      {registrationMode === "open" && (
        <p className="m-0 -mt-3 mb-5 text-[14px] leading-[22px]">
          <Link to={href("registerForm", { type: company ? "zzp" : "bedrijf" })} className={cx(authLink, focusRing)}>
            {text(company ? "auth.register.switch.company" : "auth.register.switch.worker")}
          </Link>
        </p>
      )}
      <form data-form="register" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {textField("firstName", text("auth.register.firstName"), "given-name")}
          {textField("lastName", text("auth.register.lastName"), "family-name")}
        </div>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Field label={text("auth.register.email")} error={errorOf("email")} locked={invited ? text("auth.register.email.locked") : undefined}>
              <TextInput name="email" type="email" autoComplete="username" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Field label={text("auth.register.password")} error={errorOf("password")}>
              <PasswordField name="password" autoComplete="new-password" value={field.value} onChange={field.onChange} strength />
            </Field>
          )}
        />
        {textField(
          "orgName",
          text(company ? "auth.register.orgName.company" : "auth.register.orgName.worker"),
          "organization",
          company ? undefined : text("auth.register.orgName.worker.hint"),
        )}
        <Controller
          control={control}
          name="country"
          render={({ field }) => (
            <Field label={text("auth.register.country")}>
              <Select
                name="country"
                value={field.value}
                onChange={(next: Country) => {
                  field.onChange(next);
                  // Another country asks other numbers: what stood there no longer counts.
                  setValue("registrationNumber", "");
                  setValue("tradeRegisterNumber", "");
                  setValue("vatNumber", "");
                }}
                options={countryOptions.map((value) => ({ value, label: text(countryLabel[value]) }))}
              />
            </Field>
          )}
        />
        <NumberFields country={country} control={control} errors={formState.errors} />
        {country !== "NL" && <InlineNotice title={text("auth.register.foreign")} />}
        {sectors.length > 1 && (
          <Controller
            control={control}
            name="sector"
            render={({ field }) => (
              <Field label={text("auth.register.sector")} hint={text("auth.register.sector.hint")}>
                <Select name="sector" value={field.value} onChange={field.onChange} options={sectors.map((value) => ({ value, label: value }))} />
              </Field>
            )}
          />
        )}
        <div className="mt-2 flex flex-col gap-4">
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field }) => (
              <AcceptField
                name="acceptTerms"
                checked={field.value}
                onChange={field.onChange}
                label={text("auth.register.accept.terms")}
                error={errorOf("acceptTerms")}
                links={[
                  { href: href("terms"), label: text("auth.register.read.terms") },
                  { href: href("privacy"), label: text("auth.register.read.privacy") },
                ]}
              />
            )}
          />
          {company && (
            <Controller
              control={control}
              name="acceptDpa"
              render={({ field }) => (
                <AcceptField
                  name="acceptDpa"
                  checked={field.value}
                  onChange={field.onChange}
                  label={text("auth.register.accept.dpa", { orgName: orgName.trim() || text("auth.register.orgName.company").toLowerCase() })}
                  error={errorOf("acceptDpa")}
                  links={[{ href: href("dpa"), label: text("auth.register.read.dpa") }]}
                />
              )}
            />
          )}
          {pilot && (
            <Controller
              control={control}
              name="acceptPilot"
              render={({ field }) => (
                <AcceptField
                  name="acceptPilot"
                  checked={field.value}
                  onChange={field.onChange}
                  label={text("auth.register.accept.pilot")}
                  error={errorOf("acceptPilot")}
                  extra={
                    <Disclosure summary={text("auth.register.read.pilot")}>
                      <div
                        data-pilot-agreement=""
                        className="mt-3 max-h-72 overflow-y-auto rounded-md border border-border-subtle p-4 text-[14px] leading-[22px] text-text-secondary [&_h2]:mt-4 [&_h2]:mb-1 [&_h2]:text-[15px] [&_h2]:font-semibold [&_h2]:text-text-primary [&_li]:mt-1 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
                        // Our own text, built from content/juridisch while building: no outside input.
                        dangerouslySetInnerHTML={{ __html: pilotAgreement.parts.map((part) => ("html" in part ? part.html : "")).join("") }}
                      />
                    </Disclosure>
                  }
                />
              )}
            />
          )}
        </div>
        {failure && (
          <div role="alert">
            <InlineNotice variant="alert" title={text(failure.key, failure.values)} />
          </div>
        )}
        <Button size="lg" variant="primary" type="submit" block loading={formState.isSubmitting || signedIn}>
          {text(formState.isSubmitting ? "auth.register.busy" : "auth.register.submit")}
        </Button>
      </form>
      <p className="m-0 mt-6 border-t border-border-subtle pt-5 text-[14px] leading-[22px]">
        <Link to={href("login")} className={cx(authLink, focusRing)}>
          {text("auth.choose.hasAccount")}
        </Link>
      </p>
    </AuthPage>
  );
}
