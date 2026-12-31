// Certificaten die de rol vraagt (O.48, E11 deel 1), as in the proef: the chosen ones as chips with a cross, under
// Toevoegen the others as chips that put one on with a click, and Anders to name one yourself. What the law says of
// a chosen certificate stands under the chips. Once people are invited a certificate that stood can no longer go
// away; adding one can, and who is in the role then gets a message (role_requirement_added).
import { X } from "lucide-react";
import { useState } from "react";
import type { CertificateType } from "~/core/data/certificateTypes";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import type { RoleCertificate } from "~/core/roles/workRoles";
import { Button, Card, cx, Field, focusRing, TextInput } from "~/core/ui";
import { sameCertificate } from "./roleDraft";

export interface RoleCertificatesCardProps {
  value: RoleCertificate[];
  onChange: (value: RoleCertificate[]) => void;
  types: CertificateType[];
  /** The certificates that stood when people were invited: they keep no ×. */
  fixed: RoleCertificate[];
  isNew: boolean;
}

const OTHER = "other";
/** How many suggestions stand before Alle certificaten opens the rest, so the card stays a short block. */
const FIRST = 8;
const suggestion = cx(
  "inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[12px] leading-5 text-text-secondary hover:border-interactive hover:text-interactive",
  focusRing,
);

export function RoleCertificatesCard({ value, onChange, types, fixed, isNew }: RoleCertificatesCardProps) {
  const text = useText();
  const [otherName, setOtherName] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const nameOf = (c: RoleCertificate) => (c.typeKey === OTHER ? (c.customName ?? "") : (types.find((t) => t.key === c.typeKey)?.name ?? c.typeKey));
  const isFixed = (c: RoleCertificate) => fixed.some((f) => sameCertificate(f, c));
  const chosenKeys = value.filter((c) => c.typeKey !== OTHER).map((c) => c.typeKey);
  const rest = types.filter((t) => t.key !== OTHER && !chosenKeys.includes(t.key));
  const withLaw = types.filter((t) => chosenKeys.includes(t.key) && t.legalNote);
  const addOther = () => {
    const name = otherName.trim();
    if (!name) return;
    const certificate = { typeKey: OTHER, customName: name };
    if (!value.some((c) => sameCertificate(c, certificate))) onChange([...value, certificate]);
    setOtherName("");
    setOtherOpen(false);
  };

  return (
    <Card title={text("role.certificates")} count={value.length > 0 ? text("role.certificates.count", { count: value.length }) : undefined}>
      <div className="flex flex-col gap-3">
        {fixed.length > 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.certificates.locked")}</p>}
        {value.length === 0 ? (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(isNew ? "role.certificates.noneNew" : "role.certificates.none")}</p>
        ) : (
          <ul data-certificates="" className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
            {value.map((c) => (
              <li
                key={`${c.typeKey}:${c.customName ?? ""}`}
                className={cx(
                  "inline-flex min-w-0 items-center gap-1 rounded-full bg-surface-tint py-0.5 text-[13px] leading-5 font-medium text-interactive",
                  isFixed(c) ? "px-3" : "pr-1 pl-3",
                )}
              >
                <span className="min-w-0 truncate">{nameOf(c)}</span>
                {!isFixed(c) && (
                  <button
                    type="button"
                    aria-label={text("role.certificates.remove", { name: nameOf(c) })}
                    onClick={() => onChange(value.filter((x) => !sameCertificate(x, c)))}
                    className={cx(
                      "grid size-6 flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent text-interactive hover:bg-surface-tint-strong",
                      focusRing,
                    )}
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {withLaw.map((t) => (
          <p key={t.key} className="m-0 text-[13px] leading-5 text-text-secondary">
            <span className="font-medium text-text">{t.name}</span> {t.legalNote}
            {t.legalSourceUrl && (
              <>
                {" "}
                <a href={t.legalSourceUrl} rel="noreferrer" target="_blank">
                  {text("role.certificates.legal")}
                </a>
              </>
            )}
          </p>
        ))}
        <div className="border-t border-border-subtle pt-3">
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.certificates.add")}</p>
          <div data-certificate-suggestions="" className="mt-1.5 flex flex-wrap gap-1.5">
            {(allOpen ? rest : rest.slice(0, FIRST)).map((t) => (
              <button key={t.key} type="button" className={suggestion} onClick={() => onChange([...value, { typeKey: t.key, customName: null }])}>
                <span aria-hidden="true">+</span>
                {t.name}
              </button>
            ))}
            {!allOpen && rest.length > FIRST && (
              <button type="button" className={suggestion} aria-expanded={false} onClick={() => setAllOpen(true)}>
                {text("role.certificates.more", { count: rest.length - FIRST })}
              </button>
            )}
            {!otherOpen && (
              <button type="button" className={suggestion} aria-expanded={false} onClick={() => setOtherOpen(true)}>
                <span aria-hidden="true">+</span>
                {text("role.certificates.other")}
              </button>
            )}
          </div>
          {otherOpen && (
            <div className="mt-3">
              <Field
                label={text("role.certificates.otherName")}
                action={
                  <Button size="md" onClick={addOther} disabled={!otherName.trim()}>
                    {text("role.certificates.add")}
                  </Button>
                }
              >
                <TextInput name="role-certificate-other" value={otherName} onChange={setOtherName} autoComplete="off" />
              </Field>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
