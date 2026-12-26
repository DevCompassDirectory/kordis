// Under the month, once he chose a day or a period: hours, a note only for himself, and Blokkeren (F5 4).
// No modal: blocking can be undone at once (KORDIS-DESIGN 4.9). A job on one of the days stays; the
// panel says so (F5 5).
import { useState } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  Field,
  InlineNotice,
  NumberInput,
  TextInput,
} from "~/core/ui";
import type { DayState, NewBlock } from "~/modules/agenda/availability";
import type { Selection } from "~/modules/agenda/calendar";

export interface BlockPanelProps {
  selection: Selection;
  days: DayState[];
  saving: boolean;
  failed: boolean;
  onBlock: (block: NewBlock) => void;
  onCancel: () => void;
}

export function BlockPanel({
  selection,
  days,
  saving,
  failed,
  onBlock,
  onCancel,
}: BlockPanelProps) {
  const text = useText();
  const [hours, setHours] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const to = selection.to ?? selection.from;
  const period =
    to === selection.from
      ? formatDay(selection.from)
      : text("common.period", {
          from: formatDay(selection.from),
          to: formatDay(to),
        });
  const onJob = [
    ...new Set(
      days
        .filter((d) => d.day >= selection.from && d.day <= to)
        .flatMap((d) => d.jobs),
    ),
  ];
  const hoursError =
    hours !== null && (hours <= 0 || hours > 24)
      ? text("availability.number.range", { min: 1, max: 24 })
      : undefined;

  return (
    <Card title={text("availability.block.add")}>
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]" aria-live="polite">
          {text("availability.selected", { period })}
        </p>
        {onJob.map((orgName) => (
          <InlineNotice
            key={orgName}
            title={text("availability.block.onJob", { orgName })}
          />
        ))}
        {/* A number of hours needs no full width: half a row, as the other short fields. */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={text("availability.block.hours")}
            hint={text("availability.block.hours.hint")}
            error={hoursError}
            optional
          >
            <NumberInput
              name="hours"
              value={hours}
              onChange={setHours}
              min={1}
              max={24}
              step={0.5}
            />
          </Field>
        </div>
        <Field
          label={text("availability.block.note")}
          hint={text("availability.block.note.hint")}
          optional
        >
          <TextInput name="note" value={note} onChange={setNote} />
        </Field>
        {failed && (
          <InlineNotice
            variant="alert"
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
          />
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            loading={saving}
            disabled={!!hoursError}
            onClick={() =>
              onBlock({ startsOn: selection.from, endsOn: to, hours, note })
            }
          >
            {text("availability.block.save")}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {text("common.cancel")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
