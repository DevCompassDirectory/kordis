// The role itself (E11 deel 1): name, number of people, period, country and the requirements. Once someone is
// invited, the name, the period, the country and the requirements are fixed (E11 5): the form then asks only
// the number, and a requirement is added from the card. Leaving the page with changes asks first.
import { type FormEvent, useEffect, useState } from "react";
import { Link, useBlocker } from "react-router";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { CertificatePicker, type CertificatePickerType } from "~/core/patterns";
import {
  Button,
  cx,
  DateInput,
  Field,
  focusRing,
  InlineNotice,
  Modal,
  NumberInput,
  Select,
  TextInput,
} from "~/core/ui";
import { countryKey, workCountries } from "~/modules/projects/projects";
import { roleSchema } from "~/modules/projects/roleSchema";
import type { RoleValues } from "~/modules/projects/roles";

interface Props {
  initial: RoleValues;
  project: { startsOn: string; endsOn: string };
  types: CertificatePickerType[];
  /** Someone is invited: only the number changes here. */
  locked: boolean;
  submitLabel: string;
  /** Cancel as a link back, or as a button (in a dialog). */
  cancelHref?: string;
  onCancel?: () => void;
  /** Saves; returns an error line to show, or nothing when it is done. */
  onSubmit: (values: RoleValues) => Promise<string | null>;
}

type Errors = Partial<
  Record<"name" | "headcount" | "startsOn" | "endsOn" | "form", string>
>;

export function RoleForm({
  initial,
  project,
  types,
  locked,
  submitLabel,
  cancelHref,
  onCancel,
  onSubmit,
}: Props) {
  const text = useText();
  const [values, setValues] = useState<RoleValues>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(initial);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // After saving, a page may navigate; the blocker must not stop that.
  useEffect(() => {
    if (!dirty && blocker.state === "blocked") blocker.proceed();
  }, [dirty, blocker]);

  const set = <K extends keyof RoleValues>(key: K, value: RoleValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = roleSchema(project).safeParse(values);
    if (!parsed.success) {
      const found: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Errors;
        if (found[key]) continue;
        found[key] =
          issue.message === "period"
            ? text("role.period.error")
            : text("common.field.required");
      }
      setErrors(found);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const next = { ...values, name: values.name.trim() };
      setSaved(next);
      setValues(next);
      const problem = await onSubmit(next);
      if (problem) {
        setSaved(saved);
        setErrors({ form: problem });
      }
    } catch {
      setSaved(saved);
      setErrors({ form: text("common.error.generic") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      data-form="role"
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-5"
    >
      {/* The fields stand on two equal columns, so their right edges line up (rule 12): the name over both, as on
          Project aanmaken; the number and the country in the first column, the two days side by side. A long hint
          keeps the whole width. */}
      {!locked && (
        <Field
          label={text("role.name")}
          hint={text("role.name.hint")}
          error={errors.name}
        >
          <TextInput
            name="name"
            autoComplete="off"
            value={values.name}
            onChange={(value) => set("name", value)}
          />
        </Field>
      )}
      <Field
        label={text("role.headcount")}
        hint={text("role.headcount.hint")}
        error={errors.headcount}
      >
        <div className="sm:w-[calc(50%-0.5rem)]">
          <NumberInput
            name="headcount"
            min={1}
            value={values.headcount}
            onChange={(value) => set("headcount", value ?? 0)}
          />
        </div>
      </Field>
      {!locked && (
        <>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">
              {text("role.period")}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={text("project.period.from")}
                error={errors.startsOn}
              >
                <DateInput
                  name="startsOn"
                  value={values.startsOn || null}
                  min={project.startsOn}
                  max={project.endsOn}
                  onChange={(value) => set("startsOn", value ?? "")}
                />
              </Field>
              <Field label={text("project.period.to")} error={errors.endsOn}>
                <DateInput
                  name="endsOn"
                  value={values.endsOn || null}
                  min={values.startsOn || project.startsOn}
                  max={project.endsOn}
                  onChange={(value) => set("endsOn", value ?? "")}
                />
              </Field>
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={text("role.country")}>
              <Select
                name="countryCode"
                value={values.countryCode}
                onChange={(value) => set("countryCode", value)}
                options={workCountries.map((code) => ({
                  value: code,
                  label: text(countryKey(code)),
                }))}
              />
            </Field>
          </div>
          <fieldset
            data-field="certificates"
            className="m-0 flex flex-col gap-2 border-0 p-0"
          >
            <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">
              {text("role.certificates")}
            </legend>
            <p className="m-0 mb-2 text-[13px] leading-5 text-text-secondary">
              {text("role.certificates.hint")}
            </p>
            <CertificatePicker
              name="certificates"
              types={types}
              value={values.certificates}
              onChange={(value) => set("certificates", value)}
            />
          </fieldset>
        </>
      )}
      {errors.form && (
        <div role="alert">
          <InlineNotice variant="alert" title={errors.form} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" loading={busy}>
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            {text("common.cancel")}
          </Button>
        ) : (
          cancelHref && (
            <Link
              to={cancelHref}
              className={cx(
                "text-[14px] leading-5 text-text-secondary",
                focusRing,
              )}
            >
              {text("common.cancel")}
            </Link>
          )
        )}
      </div>
      <Modal
        open={blocker.state === "blocked"}
        onClose={() => blocker.reset?.()}
        title={text("project.leave")}
        footer={
          <>
            <Button onClick={() => blocker.reset?.()}>
              {text("project.leave.stay")}
            </Button>
            <Button variant="primary" onClick={() => blocker.proceed?.()}>
              {text("project.leave.go")}
            </Button>
          </>
        }
      >
        <span />
      </Modal>
    </form>
  );
}
