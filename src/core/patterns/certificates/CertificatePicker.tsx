// The requirements of a role (COMPONENTS 4.14, E11, H8): the kinds of certificates per group, and Anders with
// a name of its own. Kordis does not say which certificate belongs to which work; where we read what the law
// says, that note stands next to the kind, with its source. It fetches nothing.
import { useState } from "react";
import "~/core/i18n/passport";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, TextInput } from "~/core/ui";

export type CertificatePickerGroup =
  | "safety"
  | "height"
  | "equipment"
  | "transport"
  | "power"
  | "show"
  | "public"
  | "hospitality"
  | "other";
const groups: CertificatePickerGroup[] = [
  "safety",
  "height",
  "equipment",
  "transport",
  "power",
  "show",
  "public",
  "hospitality",
  "other",
];

export interface CertificatePickerType {
  key: string;
  name: string;
  group: CertificatePickerGroup;
  legalNote: string | null;
  legalSourceUrl: string | null;
}

export interface CertificatePickerValue {
  typeKey: string;
  customName: string | null;
}

export interface CertificatePickerProps {
  name: string;
  types: CertificatePickerType[];
  value: CertificatePickerValue[];
  onChange: (value: CertificatePickerValue[]) => void;
}

const sameName = (a: string | null, b: string | null) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

export function CertificatePicker({
  name,
  types,
  value,
  onChange,
}: CertificatePickerProps) {
  const text = useText();
  const [other, setOther] = useState("");
  const chosen = (key: string) => value.some((v) => v.typeKey === key);
  const toggle = (key: string, on: boolean) =>
    onChange(
      on
        ? [...value, { typeKey: key, customName: null }]
        : value.filter((v) => v.typeKey !== key),
    );
  const customs = value.filter((v) => v.typeKey === "other");
  const addOther = () => {
    const trimmed = other.trim();
    if (trimmed === "") return;
    if (!customs.some((c) => sameName(c.customName, trimmed)))
      onChange([...value, { typeKey: "other", customName: trimmed }]);
    setOther("");
  };

  return (
    <div data-certificate-picker={name} className="flex flex-col gap-5">
      {groups.map((group) => {
        const inGroup = types.filter(
          (t) => t.group === group && t.key !== "other",
        );
        if (inGroup.length === 0) return null;
        return (
          <fieldset
            key={group}
            className="m-0 flex flex-col gap-2 border-0 p-0"
          >
            <legend className="mb-2 p-0 text-[13px] leading-5 font-medium text-text-secondary">
              {text(`passport.group.${group}`)}
            </legend>
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {inGroup.map((type) => (
                <div key={type.key} className="flex flex-col gap-1">
                  <Checkbox
                    name={`${name}-${type.key}`}
                    checked={chosen(type.key)}
                    onChange={(on) => toggle(type.key, on)}
                  >
                    {type.name}
                  </Checkbox>
                  {type.legalNote && (
                    <p
                      data-legal={type.key}
                      className="m-0 ml-7 text-[12px] leading-[18px] text-text-muted"
                    >
                      {text("role.certificates.legal")}: {type.legalNote}
                      {type.legalSourceUrl && (
                        <>
                          {" "}
                          <a
                            href={type.legalSourceUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {text("common.source.link")}
                          </a>
                        </>
                      )}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        );
      })}
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-[13px] leading-5 font-medium text-text-secondary">
          {text("role.certificates.other")}
        </legend>
        {customs.map((c) => (
          <Checkbox
            key={c.customName}
            name={`${name}-other-${c.customName}`}
            checked
            onChange={() =>
              onChange(
                value.filter(
                  (v) =>
                    !(
                      v.typeKey === "other" &&
                      sameName(v.customName, c.customName)
                    ),
                ),
              )
            }
          >
            {c.customName}
          </Checkbox>
        ))}
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-[220px] flex-1 flex-col gap-1.5 text-[13px] leading-5 font-medium">
            {text("role.certificates.otherName")}
            <TextInput
              name={`${name}-other-name`}
              value={other}
              onChange={setOther}
              autoComplete="off"
            />
          </label>
          <Button onClick={addOther} disabled={other.trim() === ""}>
            {text("role.certificates.other")}
          </Button>
        </div>
      </fieldset>
    </div>
  );
}
