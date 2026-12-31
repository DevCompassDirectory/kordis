// Dag toevoegen (O.47b): one day after the last or before the first. It starts empty, so nobody hears anything.
import { useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { addDays } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, ChoiceGroup, Field, InlineNotice, Modal } from "~/core/ui";
import { longDay } from "~/modules/projects/components/days/shiftText";
import type { Period } from "~/modules/projects/schedule";

export function AddDayDialog({
  period,
  onClose,
  onAdd,
}: {
  period: Period;
  onClose: () => void;
  /** Saves the longer period; a text key when it did not work. */
  onAdd: (period: Period, day: string) => Promise<TextKey | null>;
}) {
  const text = useText();
  const after = addDays(period.endsOn, 1);
  const before = addDays(period.startsOn, -1);
  const [day, setDay] = useState(after);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<TextKey | null>(null);
  return (
    <Modal
      open
      onClose={onClose}
      title={text("days.day.add")}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button
            variant="primary"
            loading={busy}
            onClick={() => {
              setBusy(true);
              void onAdd(day === after ? { ...period, endsOn: after } : { ...period, startsOn: before }, day)
                .then(setProblem)
                .finally(() => setBusy(false));
            }}
          >
            {text("days.day.add.confirm")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pb-4">
        <p className="m-0 text-[14px] leading-5 text-text-secondary">{text("days.day.add.body")}</p>
        <Field label={text("days.day.add.which")}>
          <ChoiceGroup
            name="add-day"
            value={day}
            onChange={setDay}
            options={[
              { value: after, label: longDay(after), description: text("days.day.add.after") },
              { value: before, label: longDay(before), description: text("days.day.add.before") },
            ]}
          />
        </Field>
        {problem && (
          <div role="alert">
            <InlineNotice variant="alert" title={text(problem)} />
          </div>
        )}
      </div>
    </Modal>
  );
}
