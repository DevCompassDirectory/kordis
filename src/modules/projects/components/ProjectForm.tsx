// The form of a project (E3, E5), in the shape of the proef (O.45): Het project, Waar and Wie er leidt. Three fields
// required. The projectleider and the budget only for owner and planner; the contact op locatie and the address for
// everyone who may change the project (ARCHITECTUUR 3.98). The leads are one choice here; more than one stays possible
// in the database, and a form that does not touch the choice keeps them all.
// Leaving with fields that were not saved asks first (E3 5). The page places the handlings in the bar at the bottom
// (PageShell bar) and submits the form through the ref.
import { type FormEvent, type ReactNode, type Ref, useEffect, useState } from "react";
import { useBlocker } from "react-router";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { HelpTip } from "~/core/content/HelpTip";
import { AmountInput, Button, Card, ChoiceGroup, DateInput, Field, InlineNotice, Modal, Select, TextInput } from "~/core/ui";
import { projectSchema } from "~/modules/projects/projectSchema";
import { countryKey, type Lead, leadName, type ProjectValues, workCountries } from "~/modules/projects/projects";

interface Props {
  /** The form, so the page can submit it from its handling: `ref.current?.requestSubmit()`. */
  ref?: Ref<HTMLFormElement>;
  initial: ProjectValues;
  /** The colleagues who can lead; null hides the field (a project lead, or nobody to choose). */
  candidates: Lead[] | null;
  /** Shows Optie or Bevestigd door je opdrachtgever: for owner and planner, until the planning is confirmed. */
  withStand?: boolean;
  /** Shows the budget for hiring: only owner and planner see it. */
  withBudget?: boolean;
  /** Told when saving starts and ends, so the handling of the page shows that it is busy. */
  onBusyChange?: (busy: boolean) => void;
  /** Told how many fields differ from how they were, for the bar of Project bewerken. */
  onChanges?: (count: number) => void;
  /** Lines over the button, such as what a change of country does. They see the values as they are filled in. */
  notes?: (values: ProjectValues) => ReactNode;
  /** Saves; returns an error line to show, or nothing when it is done. */
  onSubmit: (values: ProjectValues) => Promise<string | null>;
}

type Errors = Partial<Record<"name" | "startsOn" | "endsOn" | "contactName" | "contactPhone" | "contactEmail" | "parking" | "form", string>>;

export function ProjectForm({ ref, initial, candidates, withStand = false, withBudget = false, onBusyChange, onChanges, notes, onSubmit }: Props) {
  const text = useText();
  const [values, setValues] = useState<ProjectValues>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusyState] = useState(false);
  const [done, setDone] = useState(false);
  const setBusy = (value: boolean) => {
    setBusyState(value);
    onBusyChange?.(value);
  };
  // Off and on again puts a lead at the end of the list: the same people in another order is no change.
  const plain = (value: ProjectValues[keyof ProjectValues]) => JSON.stringify(Array.isArray(value) ? [...value].sort() : value);
  const changes = (Object.keys(initial) as Array<keyof ProjectValues>).filter((key) => plain(values[key]) !== plain(initial[key])).length;
  const dirty = !done && changes > 0;
  useEffect(() => onChanges?.(changes), [onChanges, changes]);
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
    if (busy) return;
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
                : issue.message === "long"
                  ? text("project.parking.error")
                  : text("common.field.required");
      }
      setErrors(found);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const problem = await onSubmit({
        ...parsed.data,
        countryCode: values.countryCode,
      });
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

  // Contact op locatie names a group of three fields: its name as a label of a Field, with (optioneel) and the ?.
  const legend = (
    <legend className="mb-3 flex items-center gap-1.5 p-0 text-[13px] leading-5 font-medium">
      <span>
        {text("project.contact")}
        <span className="font-normal text-text-muted"> ({text("common.optional")})</span>
      </span>
      <HelpTip text={text("project.contact.tip")} article="project-aanmaken" newTab={dirty} />
    </legend>
  );
  const tip = (key: Parameters<typeof text>[0], article: string) => <HelpTip text={text(key)} article={article} newTab={dirty} />;
  const lead = values.leads[0] ?? "";

  return (
    <form ref={ref} data-form="project" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <Card title={text("project.form.what")}>
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label={text("project.name")} error={errors.name}>
              <TextInput name="name" autoComplete="off" value={values.name} onChange={(value) => set("name", value)} />
            </Field>
          </div>
          <Field label={text("project.period.from")} error={errors.startsOn}>
            <DateInput name="startsOn" value={values.startsOn || null} onChange={(value) => set("startsOn", value ?? "")} />
          </Field>
          <Field label={text("project.period.to")} hint={text("project.period.to.hint")} error={errors.endsOn}>
            <DateInput name="endsOn" value={values.endsOn || null} min={values.startsOn || undefined} onChange={(value) => set("endsOn", value ?? "")} />
          </Field>
          <Field label={text("project.reference")} optional>
            <TextInput name="reference" autoComplete="off" value={values.reference} onChange={(value) => set("reference", value)} />
          </Field>
          <Field label={text("project.endClient")} optional>
            <TextInput name="clientName" autoComplete="off" value={values.clientName} onChange={(value) => set("clientName", value)} />
          </Field>
          {withStand && (
            <div className="sm:col-span-2">
              <Field label={text("project.stand")} tip={tip("project.stand.tip", "stand-project")}>
                <ChoiceGroup
                  name="confirmed"
                  layout="row"
                  value={values.confirmed}
                  onChange={(value) => set("confirmed", value)}
                  options={[
                    { value: false, label: text("project.stand.option") },
                    { value: true, label: text("project.stand.confirmed") },
                  ]}
                />
              </Field>
            </div>
          )}
          {withBudget && (
            <Field label={text("project.budget")} optional tip={tip("project.budget.tip", "begroting-raming")}>
              <AmountInput name="budget" value={values.budgetCents} onChange={(cents) => set("budgetCents", cents)} />
            </Field>
          )}
        </div>
      </Card>
      <Card title={text("project.form.where")}>
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <Field label={text("project.location")} optional>
            <TextInput name="locationName" autoComplete="off" value={values.locationName} onChange={(value) => set("locationName", value)} />
          </Field>
          <Field label={text("project.city")} optional>
            <TextInput name="city" autoComplete="off" value={values.city} onChange={(value) => set("city", value)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label={text("project.address")} optional tip={tip("project.address.tip", "reiskosten")}>
              <TextInput name="address" autoComplete="off" value={values.address} onChange={(value) => set("address", value)} />
            </Field>
          </div>
          <div className="sm:col-span-2" data-field="parking">
            <Field label={text("project.parking")} optional hint={text("project.parking.hint")} tip={tip("project.parking.tip", "project-aanmaken")} error={errors.parking}>
              <TextInput name="parking" autoComplete="off" value={values.parking} onChange={(value) => set("parking", value)} />
            </Field>
          </div>
          <Field label={text("project.country")} hint={text("project.country.hint")}>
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
      </Card>
      <Card title={text("project.form.who")}>
        <div className="flex flex-col gap-5">
          {candidates && (
            <div data-field="leads">
              <Field label={text("project.leads")} optional tip={tip("project.leads.tip", "wie-ziet-wat")}>
                <Select
                  name="lead"
                  value={lead}
                  onChange={(value) => set("leads", value ? [value] : [])}
                  options={[...candidates.map((c) => ({ value: c.profileId, label: leadName(c) })), { value: "", label: text("project.leads.none") }]}
                />
              </Field>
            </div>
          )}
          <fieldset data-field="contact" className="m-0 flex min-w-0 flex-col border-0 p-0">
            {legend}
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <Field label={text("project.contact.name")} error={errors.contactName}>
                <TextInput name="contactName" autoComplete="off" value={values.contactName} onChange={(value) => set("contactName", value)} />
              </Field>
              <Field label={text("project.contact.phone")} error={errors.contactPhone}>
                <TextInput name="contactPhone" type="tel" autoComplete="off" value={values.contactPhone} onChange={(value) => set("contactPhone", value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label={text("project.contact.email")} error={errors.contactEmail}>
                  <TextInput name="contactEmail" type="email" autoComplete="off" value={values.contactEmail} onChange={(value) => set("contactEmail", value)} />
                </Field>
              </div>
            </div>
          </fieldset>
        </div>
      </Card>
      {notes?.(values)}
      {errors.form && (
        <div role="alert">
          <InlineNotice variant="alert" title={errors.form} />
        </div>
      )}
      {/* Enter in a field still saves: the handlings of the page stand outside the form. */}
      <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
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
