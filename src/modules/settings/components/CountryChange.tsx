// Land of nummer wijzigen (H2 4): through update-registration only. The country decides which numbers
// are asked, as on C3, and the check starts again after the change.
import { type FormEvent, useState } from "react";
import { countryOf, type Organization, updateRegistration } from "~/core/auth/organization";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Select, TextInput, useToast } from "~/core/ui";
import { checkRegistration, type Country, countries, type NumberName, numberFields, type NumberProblem } from "~shared/registration.ts";

const countryKey = { NL: "auth.register.country.nl", BE: "auth.register.country.be", DE: "auth.register.country.de", other: "auth.register.country.other" } as const;

const problemKey = (problem: string | undefined) =>
  problem === "kvk" ? "auth.register.number.kvk.error" : problem === "kbo" ? "auth.register.number.kbo.error" : "common.field.required";

export function CountryChange({ org, onChanged }: { org: Organization; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState<Country>(() => countryOf(org.countryCode));
  const [values, setValues] = useState<Partial<Record<NumberName, string>>>({});
  const [error, setError] = useState<{ field?: NumberName; key: Parameters<typeof text>[0] } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkRegistration(country, values);
    if (!checked.ok) return setError({ field: checked.field, key: problemKey(checked.problem satisfies NumberProblem) });
    setBusy(true);
    const result = await updateRegistration(org.id, country, {
      registrationNumber: values.registrationNumber ?? "",
      tradeRegisterNumber: values.tradeRegisterNumber,
      vatNumber: values.vatNumber,
    });
    setBusy(false);
    if (result.ok) {
      setOpen(false);
      setValues({});
      setError(null);
      toast.confirm(text("settings.org.saved"));
      onChanged();
      return;
    }
    if (result.error.code === "invalid_input") return setError({ field: (result.error.field as NumberName) ?? "registrationNumber", key: problemKey(result.error.reason) });
    setError({ key: "common.error.generic" });
  }

  if (!open) {
    return (
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setOpen(true)}>
        {text("settings.org.country.change")}
      </Button>
    );
  }
  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex max-w-[420px] flex-col gap-4 rounded-lg border border-border-subtle p-4">
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("settings.org.country.note")}</p>
      <Field label={text("auth.register.country")}>
        <Select<Country>
          name="country"
          value={country}
          onChange={(next) => {
            setCountry(next);
            setValues({});
            setError(null);
          }}
          options={countries.map((value) => ({ value, label: text(countryKey[value]) }))}
        />
      </Field>
      {numberFields(country).map((field) => (
        <Field
          key={`${country}-${field.name}`}
          label={text(field.label as Parameters<typeof text>[0])}
          hint={field.hint ? text(field.hint as Parameters<typeof text>[0]) : undefined}
          optional={!field.required}
          error={error?.field === field.name ? text(error.key) : undefined}
        >
          <TextInput name={field.name} autoComplete="off" value={values[field.name] ?? ""} onChange={(value) => setValues((current) => ({ ...current, [field.name]: value }))} />
        </Field>
      ))}
      {error && !error.field && (
        <p role="alert" className="m-0 text-[14px] text-danger-fg">
          {text(error.key)}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={busy}>
          {text("common.save")}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {text("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
