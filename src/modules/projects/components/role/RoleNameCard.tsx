// De rol (O.48, E11 deel 1): the name, and on a project the number of people a new shift asks for. Side by side,
// on a phone under each other. Once people are invited the name stays as it is: it stands in their invitation.
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { Card, Field, InfoTip, NumberInput, TextInput } from "~/core/ui";

export interface RoleNameCardProps {
  name: string;
  onName: (name: string) => void;
  /** Leave out in Onze rollen: the number per shift belongs to a project. */
  headcount?: { value: number; onChange: (value: number) => void };
  nameLocked: boolean;
  nameError?: string;
}

export function RoleNameCard({ name, onName, headcount, nameLocked, nameError }: RoleNameCardProps) {
  const text = useText();
  return (
    <Card title={text("role.card")}>
      <div className="grid items-end gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Field
          label={text("role.name")}
          hint={name.trim() === "" ? text("role.name.placeholder") : undefined}
          error={nameError}
          locked={nameLocked ? text("role.name.locked") : undefined}
        >
          <TextInput name="role-name" value={name} onChange={onName} autoComplete="off" />
        </Field>
        {headcount && (
          <Field label={text("role.perShift")} tip={<InfoTip text={text("role.perShift.tip")} />}>
            <NumberInput
              name="role-per-shift"
              look="stepper"
              stepperSize="form"
              min={1}
              max={999}
              value={headcount.value}
              onChange={(value) => headcount.onChange(Math.max(1, value ?? 1))}
            />
          </Field>
        )}
      </div>
    </Card>
  );
}
