import { useId, useState } from "react";
import { Button, Checkbox, Field, TextInput } from "~/core/ui";

export interface RolePickerProps {
  /** Onze rollen (H8), with what the page has. */
  roles: Array<{ id: string; name: string }>;
  value: string[];
  onChange: (ids: string[]) => void;
  /** A new role with only a name; the page makes it and gives the id. */
  onCreate?: (name: string) => Promise<{ id: string }>;
  /** With onCreate: the label of the field and of its button, and the hint, from the texts of the page. */
  createLabel?: string;
  createHint?: string;
}

/**
 * Choose roles from Onze rollen, and make a new one with only a name where the page allows it (COMPONENTS
 * 4.20). A role name never gets a plural. The texts of the field come from the page, as with a Field.
 */
export function RolePicker({
  roles,
  value,
  onChange,
  onCreate,
  createLabel,
  createHint,
}: RolePickerProps) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();
  const toggle = (roleId: string, on: boolean) =>
    onChange(
      on
        ? [...value.filter((v) => v !== roleId), roleId]
        : value.filter((v) => v !== roleId),
    );

  async function create() {
    const clean = name.trim();
    if (!onCreate || clean === "") return;
    const existing = roles.find(
      (r) => r.name.toLocaleLowerCase("nl") === clean.toLocaleLowerCase("nl"),
    );
    if (existing) {
      toggle(existing.id, true);
      setName("");
      return;
    }
    setBusy(true);
    try {
      const made = await onCreate(clean);
      onChange([...value, made.id]);
      setName("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {roles.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {roles.map((role) => (
            <li key={role.id}>
              <Checkbox
                name={`${id}-${role.id}`}
                checked={value.includes(role.id)}
                onChange={(on) => toggle(role.id, on)}
              >
                {role.name}
              </Checkbox>
            </li>
          ))}
        </ul>
      )}
      {onCreate && createLabel && (
        // The button on the line of the field, as high as the field; the hint under the whole row.
        <Field
          label={createLabel}
          hint={createHint}
          action={
            <Button
              size="lg"
              onClick={() => void create()}
              loading={busy}
              disabled={name.trim() === ""}
            >
              {createLabel}
            </Button>
          }
        >
          <TextInput name={`${id}-new`} value={name} onChange={setName} />
        </Field>
      )}
    </div>
  );
}
