// The days to copy to (J1 4): Dag kopiëren and Deze shift op meer dagen. The days of the period, with a box for
// all of them. What stands on a chosen day stays; the copy comes on top.
import { useState } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, InlineNotice, Modal } from "~/core/ui";

export interface PickDaysDialogProps {
  title: string;
  body: string;
  confirmVerb: string;
  /** The days to choose from: the period, without the day that is copied. */
  days: string[];
  allLabel: string;
  onClose: () => void;
  onConfirm: (days: string[]) => Promise<boolean>;
}

export function PickDaysDialog({
  title,
  body,
  confirmVerb,
  days,
  allLabel,
  onClose,
  onConfirm,
}: PickDaysDialogProps) {
  const text = useText();
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const all = chosen.length === days.length && days.length > 0;

  async function confirm() {
    setBusy(true);
    setFailed(false);
    try {
      if (!(await onConfirm(chosen))) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button
            variant="primary"
            onClick={() => void confirm()}
            loading={busy}
            disabled={chosen.length === 0}
          >
            {confirmVerb}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {body}
        </p>
        <Checkbox
          name="all-days"
          checked={all}
          onChange={(on) => setChosen(on ? days : [])}
        >
          {allLabel}
        </Checkbox>
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">
          {days.map((day) => (
            <li key={day}>
              <Checkbox
                name={`day-${day}`}
                checked={chosen.includes(day)}
                onChange={(on) =>
                  setChosen((c) =>
                    on ? [...c, day].sort() : c.filter((d) => d !== day),
                  )
                }
              >
                {formatShortDay(day)}
              </Checkbox>
            </li>
          ))}
        </ul>
        {failed && (
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        )}
      </div>
    </Modal>
  );
}
