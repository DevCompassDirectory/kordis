// Taking over a role from Onze rollen or an example (E11 3): no form. The name and the requirements are text;
// only the number of people is asked. The period and the country are those of the project, unless changed.
import { type FormEvent, useState } from "react";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import type { RoleCertificate } from "~/core/roles/workRoles";
import { Button, Card, DateInput, Field, InlineNotice, NumberInput, Select } from "~/core/ui";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";
import { countryKey, isWorkCountry, workCountries } from "~/modules/projects/projects";
import type { TakeValues } from "~/modules/projects/roles";

interface Props {
  project: { startsOn: string; endsOn: string; countryCode: string };
  name: string;
  certificates: RoleCertificate[];
  names: Map<string, string>;
  isExample: boolean;
  hasAnswers: boolean;
  /** Puts the role on the project; returns an error line to show, or nothing when it is done. */
  onSubmit: (values: TakeValues) => Promise<string | null>;
  onOther: () => void;
}

export function RoleTake({ project, name, certificates, names, isExample, hasAnswers, onSubmit, onOther }: Props) {
  const text = useText();
  const [values, setValues] = useState<TakeValues>({
    headcount: 1,
    startsOn: project.startsOn,
    endsOn: project.endsOn,
    countryCode: project.countryCode,
  });
  const [changing, setChanging] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"headcount" | "period" | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof TakeValues>(key: K, value: TakeValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const country = isWorkCountry(values.countryCode) ? text(countryKey(values.countryCode)) : values.countryCode;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!Number.isInteger(values.headcount) || values.headcount < 1) found.headcount = text("common.field.required");
    const { startsOn, endsOn } = values;
    if (!startsOn || !endsOn || endsOn < startsOn || startsOn < project.startsOn || endsOn > project.endsOn) {
      found.period = text("role.period.error");
      setChanging(true);
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      const problem = await onSubmit(values);
      if (problem) setErrors({ form: problem });
    } catch {
      setErrors({ form: text("common.error.generic") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <form data-form="role-take" noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="m-0 text-[20px] leading-7 font-semibold">{name}</h2>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(isExample ? "role.take.example" : "role.take.lead")}</p>
          <RoleCertificates certificates={certificates} names={names} />
          {hasAnswers && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("roles.pick.answers")}</p>}
        </div>
        <Field label={text("role.headcount")} hint={text("role.headcount.hint")} error={errors.headcount}>
          <NumberInput name="headcount" min={1} value={values.headcount} onChange={(value) => set("headcount", value ?? 0)} />
        </Field>
        {changing ? (
          <div data-take-where="" className="flex flex-col gap-4">
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-1 p-0 text-[14px] leading-5 font-medium">{text("role.period")}</legend>
              <div className="flex flex-wrap gap-4">
                <Field label={text("project.period.from")} error={errors.period}>
                  <DateInput
                    name="startsOn"
                    value={values.startsOn || null}
                    min={project.startsOn}
                    max={project.endsOn}
                    onChange={(value) => set("startsOn", value ?? "")}
                  />
                </Field>
                <Field label={text("project.period.to")}>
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
        ) : (
          <div data-take-where="" className="flex flex-col items-start gap-1">
            <span className="text-[14px] leading-5 font-medium">{text("role.period")}</span>
            <span className="text-[15px] leading-6 tabular-nums">
              {text("role.take.where", {
                period: text("common.period", {
                  from: formatDay(values.startsOn),
                  to: formatDay(values.endsOn),
                }),
                country,
              })}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setChanging(true)}>
              {text("role.take.change")}
            </Button>
          </div>
        )}
        {errors.form && (
          <div role="alert">
            <InlineNotice variant="alert" title={errors.form} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" loading={busy}>
            {text("roles.add")}
          </Button>
          <Button variant="ghost" onClick={onOther}>
            {text("role.take.other")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
