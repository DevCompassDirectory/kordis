// The details of the company that the owner saves himself (H2 3): name, trade name, VAT number,
// address, contact and who signs. One button Opslaan, that can be chosen once something changed (KORDIS-DESIGN
// 11.9): the details hold for new documents (H2 4). The cards stand per subject, as a form of a project
// (ARCHITECTUUR 3.119), and every field ends on one of the two edges of the same grid.
import { type ReactNode, useState } from "react";
import type { PageAction } from "~/core/layout";
import {
  type KvkDetails,
  type OrgDetails,
  saveOrganization,
} from "~/core/auth/organization";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Card, Field, TextInput, useToast } from "~/core/ui";
import { OrgCardPreview } from "~/modules/settings/components/OrgCardPreview";

interface Props {
  orgId: string;
  /** The details as they are saved. */
  details: OrgDetails;
  /**
   * The number, its check and Land of nummer wijzigen: between the name and the VAT number. Taking over the
   * name and the address from the KvK puts them in the form; Opslaan saves them.
   */
  registration?: (adopt: (kvk: KvkDetails) => void) => ReactNode;
  /** Bij een zzp'er: de verwijzing naar het paspoort voor de verzekeringen. */
  insurance?: ReactNode;
  onSaved: (next: OrgDetails) => void;
  /** Places the cards and Opslaan: the page gives the shell, which puts Opslaan under the cards. */
  frame: (content: ReactNode, save: PageAction) => ReactNode;
}

type Key = keyof OrgDetails;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function OrgDetailsForm({
  orgId,
  details,
  registration,
  insurance,
  onSaved,
  frame,
}: Props) {
  const text = useText();
  const toast = useToast();
  const [values, setValues] = useState<OrgDetails>(details);
  const [errors, setErrors] = useState<Partial<Record<Key | "form", string>>>(
    {},
  );
  const [busy, setBusy] = useState(false);
  const [renamed, setRenamed] = useState(false);
  const dirty = (Object.keys(details) as Key[]).some(
    (key) => (values[key] ?? "") !== (details[key] ?? ""),
  );

  const field = (
    key: Key,
    label: string,
    options: {
      hint?: string;
      optional?: boolean;
      type?: "text" | "email" | "tel";
      autoComplete?: string;
      className?: string;
    } = {},
  ) => (
    <div className={options.className}>
      <Field
        label={label}
        hint={options.hint}
        optional={options.optional}
        error={errors[key]}
      >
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
    </div>
  );

  async function submit() {
    const found: typeof errors = {};
    if (!values.name.trim()) found.name = text("common.field.required");
    if (
      values.businessEmail?.trim() &&
      !emailPattern.test(values.businessEmail.trim())
    )
      found.businessEmail = text("common.field.email");
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const ok = await saveOrganization(orgId, values);
    setBusy(false);
    if (!ok) return setErrors({ form: text("common.error.generic") });
    setRenamed(
      values.name.trim() !== details.name ||
        (values.tradeName ?? "").trim() !== (details.tradeName ?? ""),
    );
    toast.confirm(text("settings.org.saved"));
    onSaved(values);
  }

  const adopt = (kvk: KvkDetails) =>
    setValues((current) => ({
      ...current,
      name: kvk.name,
      addressLine: kvk.addressLine,
      postalCode: kvk.postalCode,
      city: kvk.city,
    }));

  // No form element: Opslaan stands outside it, in the shell, and Land of nummer wijzigen is a form of its own.
  const content = (
    <div data-form="org-details" className="flex flex-col gap-4">
      <Card title={text("settings.org.details")} as="h2">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", text("settings.org.name"), {
            autoComplete: "organization",
          })}
          {field("tradeName", text("settings.org.tradeName"), {
            hint: text("settings.org.tradeName.hint"),
            optional: true,
          })}
          {renamed && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary sm:col-span-2">
              {text("settings.org.name.note")}
            </p>
          )}
          {registration && (
            <div className="sm:col-span-2">{registration(adopt)}</div>
          )}
          {field("vatNumber", text("settings.org.vat"), { optional: true })}
          {insurance && <div className="sm:col-span-2">{insurance}</div>}
        </div>
      </Card>
      <Card title={text("settings.org.address")} as="h2">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("addressLine", text("settings.org.addressLine"), {
            autoComplete: "street-address",
            className: "sm:col-span-2",
          })}
          {field("postalCode", text("settings.org.postalCode"), {
            autoComplete: "postal-code",
          })}
          {field("city", text("settings.org.city"), {
            autoComplete: "address-level2",
          })}
        </div>
      </Card>
      <Card title={text("settings.org.contact")} as="h2">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("businessEmail", text("settings.org.contact.email"), {
            type: "email",
            optional: true,
          })}
          {field("businessPhone", text("settings.org.contact.phone"), {
            type: "tel",
            optional: true,
          })}
        </div>
      </Card>
      <Card title={text("settings.org.signer")} as="h2">
        <div className="grid gap-4 sm:grid-cols-2">
          <p className="m-0 text-[13px] leading-5 text-text-secondary sm:col-span-2">
            {text("settings.org.signer.hint")}
          </p>
          {field("signerName", text("settings.org.signer.name"), {
            optional: true,
          })}
          {field("signerTitle", text("settings.org.signer.title"), {
            optional: true,
          })}
        </div>
      </Card>
      <Card title={text("settings.org.card")} as="h2">
        <OrgCardPreview details={values} />
      </Card>
      {errors.form && (
        <p role="alert" className="m-0 text-[14px] text-danger-fg">
          {errors.form}
        </p>
      )}
    </div>
  );

  return frame(content, {
    label: text("common.save"),
    onClick: () => void submit(),
    loading: busy,
    disabled: !dirty,
  });
}
