// Wat op je wacht and Hoe het staat (E4.1, O.53a): the dossiers that wait on the planner, Afronden or Vastleggen,
// and beside them three counts from the same list as the table. Never an outcome.
import { CheckSquare, PenLine } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";
import { isMine, type Party, partyTotals } from "~/modules/projects/parties";

export interface DossiersWaitingProps {
  parties: Party[];
  busy: string | null;
  onOpen: (party: Party) => void;
}

export function DossiersWaiting({ parties, busy, onOpen }: DossiersWaitingProps) {
  const text = useText();
  const mine = parties.filter(isMine);
  const totals = partyTotals(parties);
  const stand = [
    { key: "round", title: text("people.parties.stand.round"), line: text("people.parties.stand.round.body"), value: totals.round },
    { key: "mine", title: text("people.parties.stand.mine"), line: text("people.parties.stand.mine.body"), value: totals.mine },
    {
      key: "documents",
      title: text("people.parties.stand.documents"),
      line: text("people.parties.stand.documents.body", { count: totals.people }),
      value: totals.documentsOpen,
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-3.5 min-[1100px]:grid-cols-[minmax(0,1fr)_290px]">
      <Card title={text("people.waiting.title")} count={mine.length} as="h2" region flush>
        {mine.length === 0 ? (
          <p className="m-0 px-4 py-3.5 text-[13px] leading-5 text-text-secondary sm:px-5">{text("people.parties.task.none")}</p>
        ) : (
          <ul data-waiting-list="" className="m-0 list-none p-0">
            {mine.map((party) => {
              const complete = party.step === "you_complete";
              const Icon = complete ? CheckSquare : PenLine;
              return (
                <li key={party.bookingId} className="flex items-center gap-3 border-b border-border-faint px-4 py-3 last:border-b-0 sm:px-5">
                  <span
                    aria-hidden="true"
                    className="flex size-8 flex-none items-center justify-center rounded-lg bg-interactive-subtle text-interactive"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[14px] leading-[21px] font-[550] [overflow-wrap:anywhere]">
                      {text(complete ? "people.parties.task.complete" : "people.parties.task.lock", { name: party.name })}
                    </span>
                    <span className="text-[13px] leading-[19px] text-text-secondary">
                      {complete
                        ? text("people.parties.task.complete.body")
                        : text("people.parties.task.lock.body", { name: party.name })}
                    </span>
                  </span>
                  <Button size="sm" variant="primary" loading={busy === party.bookingId} onClick={() => onOpen(party)}>
                    {text(complete ? "people.parties.action.complete" : "people.parties.action.lock")}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Card title={text("people.parties.stand.title")} as="h2" region>
        <dl data-dossiers-stand="" className="m-0 flex flex-col divide-y divide-border-subtle">
          {stand.map((row) => (
            <div key={row.key} data-stand={row.key} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
              <dt className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14px] leading-[21px] font-[550]">{row.title}</span>
                <span className="text-[13px] leading-[19px] text-text-secondary">{row.line}</span>
              </dt>
              <dd className="m-0 text-[16px] leading-6 font-semibold tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p data-stand-before="" className="m-0 mt-3 border-t border-border-subtle pt-3 text-[12.5px] leading-[18px] text-text-secondary">
          {text("people.parties.stand.beforeStart")}
        </p>
      </Card>
    </div>
  );
}
