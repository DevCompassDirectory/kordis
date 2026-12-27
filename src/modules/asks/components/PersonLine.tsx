// A zzp'er, open (J16 4.2): per chosen shift whether he can, with a box to ask him for it. A shift he is on already
// is off and says so. A clash never says why nor for whom. Under it whether he has a standing agreement with you.
import "~/core/i18n/ask";
import { useText } from "~/core/i18n/useText";
import { Checkbox } from "~/core/ui";
import type { NetWorker, WorkerChoice } from "~/modules/asks/asks";
import { answerKey, answerTone } from "~/modules/asks/components/shiftAnswer";

export interface PersonLineProps {
  worker: NetWorker;
  /** The chosen shifts, in order, with their line. */
  shifts: Array<{ shiftId: string; label: string }>;
  /** He is chosen: then the boxes count. */
  choice: WorkerChoice | null;
  onChange: (choice: WorkerChoice) => void;
}

export function PersonLine({ worker, shifts, choice, onChange }: PersonLineProps) {
  const text = useText();
  const of = new Map(worker.shifts.map((s) => [s.shiftId, s]));
  const off = new Set(choice?.off ?? []);
  const onProject = shifts.some((s) => of.get(s.shiftId)?.onProject);
  const askedFor = shifts.filter((s) => !off.has(s.shiftId) && !of.get(s.shiftId)?.onProject).length;
  return (
    <div data-person-line={worker.connectionId} className="flex flex-col gap-3">
      <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-md border border-border-subtle p-0">
        {shifts.map((s) => {
          const answer = of.get(s.shiftId);
          const on = !!choice && !off.has(s.shiftId) && !answer?.onProject;
          return (
            <li
              key={s.shiftId}
              data-person-shift={s.shiftId}
              className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2"
            >
              <span className="min-w-0 text-[14px] leading-5">{s.label}</span>
              <span className="flex items-center gap-4">
                <span className={`text-[13px] leading-5 ${answerTone[answer?.answer ?? "unknown"]}`}>
                  {answer?.onProject ? text("ask.worker.onShift") : text(answerKey[answer?.answer ?? "unknown"])}
                </span>
                {choice && !answer?.onProject && (
                  <Checkbox
                    name={`ask-${worker.connectionId}-${s.shiftId}`}
                    checked={on}
                    onChange={(value) =>
                      onChange({
                        off: value ? [...off].filter((x) => x !== s.shiftId) : [...off, s.shiftId],
                      })
                    }
                  >
                    {text("ask.worker.shift.ask")}
                  </Checkbox>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="m-0 text-[13px] leading-5 text-text-secondary">
        {text(worker.standing ? "ask.worker.agreement" : "ask.worker.noAgreement")}
      </p>
      {onProject && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.worker.onProject")}</p>}
      {choice && askedFor === 0 && (
        <p role="alert" className="m-0 text-[13px] leading-5 text-alert-fg">
          {text("ask.worker.none", { name: worker.name })}
        </p>
      )}
    </div>
  );
}
