// The form of a project (E3, E5): seven fields, three required. The leads only for owner and planner. Then the
// projectleider op locatie, for everyone who may change the project (ARCHITECTUUR 3.98).
// Leaving with fields that were not saved asks first (E3 5).
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Link, useBlocker } from "react-router";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, cx, DateInput, Field, focusRing, InlineNotice, Modal, Select, TextInput } from "~/core/ui";
import { projectSchema } from "~/modules/projects/projectSchema";
import { countryKey, type Lead, leadName, type ProjectValues, workCountries } from "~/modules/projects/projects";

interface Props {
  initial: ProjectValues;
  /** The colleagues who can lead; null hides the field (a project lead, or nobody to choose). */
  candidates: Lead[] | null;
  submitLabel: string;
  cancelHref: string;
  /** Lines over the button, such as what a change of country does. They see the values as they are filled in. */
  notes?: (values: ProjectValues) => ReactNode;
  /** Saves; returns an error line to show, or nothing when it is done. */
  onSubmit: (values: ProjectValues) => Promise<string | null>;
}

type Errors = Partial<Record<"name" | "startsOn" | "endsOn" | "contactName" | "contactPhone" | "contactEmail" | "form", string>>;

export function ProjectForm({ initial, candidates, submitLabel, cancelHref, notes, onSubmit }: Props) {
  const text = useText();
  const [values, setValues] = useState<ProjectValues>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const dirty = !done && JSON.stringify(values) !== JSON.stringify(initial);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);

  // Closing the tab or reloading with changes: the browser asks itself.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof ProjectValues>(key: K, value: ProjectValues[K]) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = projectSchema.safeParse(values);
    if (!parsed.success) {
      const found: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Errors;
        if (found[key]) continue;
        found[key] =
          issue.message === "period"
            ? text("project.period.error")
            : issue.message === "phone"
              ? text("project.contact.phone.error")
              : issue.message === "email"
                ? text("project.contact.email.error")
                : text("common.field.required");
      }
      setErrors(found);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const problem = await onSubmit({ ...parsed.data, countryCode: values.countryCode });
      if (problem) setErrors({ form: problem });
      else setDone(true);
    } catch {
      setErrors({ form: text("common.error.generic") });
    } finally {
      setBusy(false);
    }
  }

  // After saving, the page navigates; the blocker must not stop that.
  useEffect(() => {
    if (done && blocker.state === "blocked") blocker.proceed();
  }, [done, blocker]);

  return (
    <form data-form="project" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <Field label={text("project.name")} error={errors.name}>
        <TextInput name="name" autoComplete="off" value={values.name} onChange={(value) => set("name", value)} />
      </Field>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">{text("project.period")}</legend>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.period.hint")}</p>
        <div className="flex flex-wrap gap-4">
          <Field label={text("project.period.from")} error={errors.startsOn}>
            <DateInput name="startsOn" value={values.startsOn || null} onChange={(value) => set("startsOn", value ?? "")} />
          </Field>
          <Field label={text("project.period.to")} error={errors.endsOn}>
            <DateInput name="endsOn" value={values.endsOn || null} min={values.startsOn || undefined} onChange={(value) => set("endsOn", value ?? "")} />
          </Field>
        </div>
      </fieldset>
      <Field label={text("project.location")} optional>
        <TextInput name="locationName" autoComplete="off" value={values.locationName} onChange={(value) => set("locationName", value)} />
      </Field>
      <Field label={text("project.city")} optional>
        <TextInput name="city" autoComplete="off" value={values.city} onChange={(value) => set("city", value)} />
      </Field>
      <Field label={text("project.country")} hint={text("project.country.hint")}>
        <Select
          name="countryCode"
          value={values.countryCode}
          onChange={(value) => set("countryCode", value)}
          options={workCountries.map((code) => ({ value: code, label: text(countryKey(code)) }))}
        />
      </Field>
      <Field label={text("project.reference")} hint={text("project.reference.hint")} optional>
        <TextInput name="reference" autoComplete="off" value={values.reference} onChange={(value) => set("reference", value)} />
      </Field>
      <Field label={text("project.endClient")} hint={text("project.endClient.hint")} optional>
        <TextInput name="clientName" autoComplete="off" value={values.clientName} onChange={(value) => set("clientName", value)} />
      </Field>
      {candidates && candidates.length > 0 && (
        <fieldset data-field="leads" className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">
            {text("project.leads")} <span className="font-normal text-text-muted">{text("common.optional")}</span>
          </legend>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.leads.hint")}</p>
          {candidates.map((lead) => (
            <Checkbox
              key={lead.profileId}
              name={`lead-${lead.profileId}`}
              checked={values.leads.includes(lead.profileId)}
              onChange={(checked) =>
                set("leads", checked ? [...values.leads, lead.profileId] : values.leads.filter((id) => id !== lead.profileId))
              }
            >
              {leadName(lead)}
            </Checkbox>
          ))}
        </fieldset>
      )}
      <fieldset data-field="contact" className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">
          {text("project.contact")} <span className="font-normal text-text-muted">{text("common.optional")}</span>
        </legend>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.contact.hint")}</p>
        <Field label={text("project.contact.name")} error={errors.contactName}>
          <TextInput name="contactName" autoComplete="off" value={values.contactName} onChange={(value) => set("contactName", value)} />
        </Field>
        <div className="flex flex-wrap gap-4">
          <Field label={text("project.contact.phone")} error={errors.contactPhone}>
            <TextInput name="contactPhone" type="tel" autoComplete="off" value={values.contactPhone} onChange={(value) => set("contactPhone", value)} />
          </Field>
          <Field label={text("project.contact.email")} error={errors.contactEmail}>
            <TextInput name="contactEmail" type="email" autoComplete="off" value={values.contactEmail} onChange={(value) => set("contactEmail", value)} />
          </Field>
        </div>
      </fieldset>
      {notes?.(values)}
      {errors.form && (
        <div role="alert">
          <InlineNotice variant="alert" title={errors.form} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" loading={busy}>
          {submitLabel}
        </Button>
        <Link to={cancelHref} className={cx("text-[14px] leading-5 text-text-secondary", focusRing)}>
          {text("common.cancel")}
        </Link>
      </div>
      <Modal
        open={blocker.state === "blocked" && !done}
        onClose={() => blocker.reset?.()}
        title={text("project.leave")}
        footer={
          <>
            <Button onClick={() => blocker.reset?.()}>{text("project.leave.stay")}</Button>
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
