// Naam en telefoonnummer (H1 3), the first card of Account. Each field is saved when it is left, if it changed. A new name does not
// change a signed document (H1 8): the note says so.
import { useState } from "react";
import {
  type Profile,
  phonePattern,
  type ProfileField,
  saveProfileField,
} from "~/core/auth/account";
import "~/core/i18n/auth";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Field, TextInput } from "~/core/ui";
import { SavedNote } from "./SavedNote";

interface Props {
  userId: string;
  profile: Profile;
  soleTrader: boolean;
  onSaved: (next: Profile) => void;
}

const keyOf = {
  first_name: "firstName",
  last_name: "lastName",
  phone: "phone",
} as const;

export function NameFields({ userId, profile, soleTrader, onSaved }: Props) {
  const text = useText();
  const [values, setValues] = useState({
    first_name: profile.firstName,
    last_name: profile.lastName,
    phone: profile.phone ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<ProfileField, string>>>(
    {},
  );
  const [saved, setSaved] = useState<ProfileField | null>(null);

  async function leave(field: ProfileField) {
    const value = values[field].trim();
    const before = (profile[keyOf[field]] ?? "").trim();
    if (value === before) return;
    let error: string | undefined;
    if (field !== "phone" && !value) error = text("common.field.required");
    if (field === "phone" && value && !phonePattern.test(value))
      error = text("settings.account.phone.invalid");
    if (!error && !(await saveProfileField(userId, field, value)))
      error = text("common.error.generic");
    setErrors((current) => ({ ...current, [field]: error }));
    if (error) {
      setSaved(null);
      return;
    }
    setSaved(field);
    onSaved({
      ...profile,
      [keyOf[field]]: field === "phone" ? value || null : value,
    });
  }

  function input(
    field: ProfileField,
    type: "text" | "tel",
    autoComplete: string,
  ) {
    return (
      <TextInput
        name={field}
        type={type}
        autoComplete={autoComplete}
        value={values[field]}
        onChange={(value) =>
          setValues((current) => ({ ...current, [field]: value }))
        }
        onBlur={() => void leave(field)}
      />
    );
  }

  // One grid, so the right edges of the fields line up: the name side by side, the note under it, the
  // phone in the first column.
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1">
        <Field
          label={text("auth.register.firstName")}
          error={errors.first_name}
        >
          {input("first_name", "text", "given-name")}
        </Field>
        <SavedNote shown={saved === "first_name"} />
      </div>
      <div className="flex flex-col gap-1">
        <Field label={text("auth.register.lastName")} error={errors.last_name}>
          {input("last_name", "text", "family-name")}
        </Field>
        <SavedNote shown={saved === "last_name"} />
      </div>
      <p className="m-0 text-[13px] leading-5 text-text-secondary sm:col-span-2">
        {text("settings.account.name.note")}
      </p>
      <div className="flex flex-col gap-1">
        <Field
          label={text("settings.account.phone")}
          optional
          hint={soleTrader ? text("settings.account.phone.worker") : undefined}
          error={errors.phone}
        >
          {input("phone", "tel", "tel")}
        </Field>
        <SavedNote shown={saved === "phone"} />
      </div>
    </div>
  );
}
