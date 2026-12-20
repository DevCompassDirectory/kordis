// The details of the company that the owner saves himself (H2 3): name, trade name, VAT number,
// address, contact and who signs. One button Opslaan: the details hold for new documents (H2 4).
import { type FormEvent, type ReactNode, useState } from "react";
import { type OrgDetails, saveOrganization } from "~/core/auth/organization";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, Field, TextInput, useToast } from "~/core/ui";
import { OrgCardPreview } from "~/modules/settings/components/OrgCardPreview";
import { SettingsSection } from "~/modules/settings/components/SettingsShell";

interface Props {
  orgId: string;
  details: OrgDetails;
  /** The number, its check and Land of nummer wijzigen: between the name and the VAT number. */
  registration: ReactNode;
  /** Bij een zzp'er: de verwijzing naar het paspoort voor de verzekeringen. */
  insurance?: ReactNode;
  onSaved: (next: OrgDetails) => void;
}

type Key = keyof OrgDetails;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function OrgDetailsForm({ orgId, details, registration, insurance, onSaved }: Props) {
  const text = useText();
  const toast = useToast();
  const [values, setValues] = useState<OrgDetails>(details);
  const [errors, setErrors] = useState<Partial<Record<Key | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const [renamed, setRenamed] = useState(false);

  const field = (key: Key, label: string, options: { hint?: string; optional?: boolean; type?: "text" | "email" | "tel"; autoComplete?: string } = {}) => (
    <Field label={label} hint={options.hint} optional={options.optional} error={errors[key]}>
      <TextInput
        name={key}
        type={options.type}
        autoComplete={options.autoComplete ?? "off"}
        value={values[key] ?? ""}
        onChange={(value) => {
          setValues((current) => ({ ...current, [key]: value }));
        }}
      />
    </Field>
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!values.name.trim()) found.name = text("common.field.required");
    if (values.businessEmail?.trim() && !emailPattern.test(values.businessEmail.trim())) found.businessEmail = text("common.field.email");
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const ok = await saveOrganization(orgId, values);
    setBusy(false);
    if (!ok) return setErrors({ form: text("common.error.generic") });
    setRenamed(values.name.trim() !== details.name || (values.tradeName ?? "").trim() !== (details.tradeName ?? ""));
    toast.confirm(text("settings.org.saved"));
    onSaved(values);
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col">
      <SettingsSection>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", text("settings.org.name"), { autoComplete: "organization" })}
          {field("tradeName", text("settings.org.tradeName"), { hint: text("settings.org.tradeName.hint"), optional: true })}
        </div>
        {renamed && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("settings.org.name.note")}</p>}
      </SettingsSection>
      {registration}
      <SettingsSection>
        <div className="max-w-[360px]">{field("vatNumber", text("settings.org.vat"), { optional: true })}</div>
      </SettingsSection>
      <SettingsSection title={text("settings.org.address")}>
        {field("addressLine", text("settings.org.addressLine"), { autoComplete: "street-address" })}
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          {field("postalCode", text("settings.org.postalCode"), { autoComplete: "postal-code" })}
          {field("city", text("settings.org.city"), { autoComplete: "address-level2" })}
        </div>
      </SettingsSection>
      <SettingsSection title={text("settings.org.contact")}>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("businessEmail", text("settings.org.contact.email"), { type: "email", optional: true })}
          {field("businessPhone", text("settings.org.contact.phone"), { type: "tel", optional: true })}
        </div>
      </SettingsSection>
      <SettingsSection title={text("settings.org.signer")}>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("settings.org.signer.hint")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("signerName", text("settings.org.signer.name"), { optional: true })}
          {field("signerTitle", text("settings.org.signer.title"), { optional: true })}
        </div>
      </SettingsSection>
      {insurance}
      <SettingsSection>
        <OrgCardPreview details={values} />
      </SettingsSection>
      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" variant="primary" loading={busy}>
          {text("common.save")}
        </Button>
      </div>
      {errors.form && (
        <p role="alert" className="m-0 mt-2 text-[14px] text-danger-fg">
          {errors.form}
        </p>
      )}
    </form>
  );
}
