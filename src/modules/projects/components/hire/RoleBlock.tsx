// Blok 2 De rol (E6 3): one or more roles of this project, or a new one with only a name. The days when
// they differ from the roles. The requirements of the chosen roles together; when the person shares his
// passport, what he has and what is missing or ends before the job. The work country when it is not NL.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import type { CertificateType } from "~/core/data/certificateTypes";
import { Period } from "~/core/patterns";
import {
  Button,
  Card,
  Checkbox,
  DateInput,
  Field,
  InlineNotice,
  TextInput,
} from "~/core/ui";
import {
  type Candidate,
  covers,
  requirementsOf,
} from "~/modules/projects/hire";
import { countryKey } from "~/modules/projects/projects";
import type { ProjectRole } from "~/modules/projects/roles";

export function RoleBlock({
  roles,
  roleIds,
  onRoles,
  onNewRole,
  startsOn,
  endsOn,
  onDays,
  project,
  candidate,
  types,
  roleError,
  daysError,
}: {
  roles: ProjectRole[];
  roleIds: string[];
  onRoles: (ids: string[]) => void;
  /** Makes a role with only a name, and gives its id. */
  onNewRole: (name: string) => Promise<string | null>;
  startsOn: string | null;
  endsOn: string | null;
  onDays: (startsOn: string | null, endsOn: string | null) => void;
  project: { startsOn: string; endsOn: string };
  candidate: Candidate | null;
  types: CertificateType[];
  roleError?: string;
  daysError?: string;
}) {
  const text = useText();
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const chosen = roles.filter((r) => roleIds.includes(r.id));
  const requirements = requirementsOf(roles, roleIds);
  const country = chosen[0]?.countryCode;
  const nameOf = (typeKey: string, customName: string | null) =>
    typeKey === "other"
      ? (customName ?? "")
      : (types.find((t) => t.key === typeKey)?.name ?? typeKey);
  const shares = candidate?.sharesPassport === true;

  function toggle(id: string, on: boolean) {
    const next = on ? [...roleIds, id] : roleIds.filter((r) => r !== id);
    onRoles(next);
    // The days follow the roles until someone changes them (E6 3).
    const picked = roles.filter((r) => next.includes(r.id));
    if (picked.length > 0) {
      const from = picked.map((r) => r.startsOn).sort()[0] ?? null;
      const to =
        picked
          .map((r) => r.endsOn)
          .sort()
          .at(-1) ?? null;
      if (startsOn === null || endsOn === null) onDays(from, to);
    }
  }

  async function add() {
    if (newName.trim() === "") return;
    setAdding(true);
    const id = await onNewRole(newName.trim());
    setAdding(false);
    if (id) {
      setNewName("");
      toggle(id, true);
    }
  }

  return (
    <Card title={text("hire.role.title")}>
      <div data-block="roles" className="flex flex-col gap-5">
        {roles.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("hire.role.none")}
          </p>
        ) : (
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 p-0 text-[14px] leading-5 font-medium">
              {text("hire.role.choose")}
            </legend>
            {roles.map((r) => (
              <Checkbox
                key={r.id}
                name={`hire-role-${r.id}`}
                checked={roleIds.includes(r.id)}
                onChange={(on) => toggle(r.id, on)}
              >
                <span className="font-medium">{r.name}</span>{" "}
                <span className="text-text-secondary tabular-nums">
                  <Period days={{ from: r.startsOn, to: r.endsOn }} />
                  {r.countryCode !== "NL"
                    ? ` · ${text(countryKey(r.countryCode))}`
                    : ""}
                </span>
              </Checkbox>
            ))}
            {roleError && (
              <p
                role="alert"
                className="m-0 text-[13px] leading-5 text-text-danger"
              >
                {roleError}
              </p>
            )}
          </fieldset>
        )}

        {/* The button stands on the line of the field, the hint under both (rule 12). The row has the width of
            the card, so the name keeps room beside the button. */}
        <div>
          <Field
            label={text("hire.role.new.name")}
            hint={text("hire.role.new.hint")}
            action={
              <Button
                variant="secondary"
                size="lg"
                loading={adding}
                onClick={() => void add()}
              >
                {text("hire.role.new.add")}
              </Button>
            }
          >
            <TextInput
              name="hire-new-role"
              value={newName}
              onChange={setNewName}
            />
          </Field>
        </div>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-[14px] leading-5 font-medium">
            {text("hire.role.days")}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={text("hire.days.from")} error={daysError}>
              <DateInput
                name="hire-starts"
                value={startsOn}
                min={project.startsOn}
                max={project.endsOn}
                onChange={(v) => onDays(v, endsOn)}
              />
            </Field>
            <Field label={text("hire.days.to")}>
              <DateInput
                name="hire-ends"
                value={endsOn}
                min={startsOn ?? project.startsOn}
                max={project.endsOn}
                onChange={(v) => onDays(startsOn, v)}
              />
            </Field>
          </div>
        </fieldset>

        {requirements.length > 0 && (
          <div data-requirements="" className="flex flex-col gap-2">
            <p className="m-0 text-[14px] leading-5 font-medium">
              {text("hire.role.certificates")}
            </p>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {requirements.map((r) => {
                const has =
                  shares && covers(r, candidate!.certificates, startsOn);
                return (
                  <li
                    key={`${r.typeKey}:${r.customName ?? ""}`}
                    data-requirement={r.typeKey}
                    data-has={shares ? String(has) : undefined}
                    className="text-[14px] leading-[22px]"
                  >
                    {nameOf(r.typeKey, r.customName)}
                    {shares && (
                      <span className="text-text-secondary">
                        {" "}
                        ·{" "}
                        {has
                          ? text("hire.role.has", {
                              name: candidate!.personName,
                            })
                          : text("hire.role.misses")}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {!shares && candidate && (
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("hire.role.certificates.unknown", {
                  name: candidate.personName,
                })}
              </p>
            )}
          </div>
        )}

        {country && country !== "NL" && (
          <InlineNotice
            title={text("hire.role.abroad.dossiers", {
              country: text(countryKey(country)),
            })}
          />
        )}
      </div>
    </Card>
  );
}
