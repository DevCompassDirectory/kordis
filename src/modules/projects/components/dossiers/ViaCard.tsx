// Via {name} (E4.1, O.53a): the people a zzp'er brought along. He is responsible for them: their afspraken and
// their zzp-vastlegging stay between him and them. The company sees only whether its documents are signed, per
// person (ARCHITECTUUR 3.201: not whether someone is on a payroll or a zzp'er).
import { formatList } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, Card, InfoTip, Pill } from "~/core/ui";
import type { Party, PartyDocuments } from "~/modules/projects/parties";

export interface ViaCardProps {
  party: Party;
  /** Herinner {naam} (O.53b): for owner and planner, when one of his people still has to sign. */
  onRemind?: (party: Party) => void;
  busy?: boolean;
}

export function ViaCard({ party, onRemind, busy = false }: ViaCardProps) {
  const text = useText();
  const open = party.people.some((p) => p.documents.signed < p.documents.total);
  const everyone: { key: string; name: string; documents: PartyDocuments }[] = [
    { key: party.bookingId, name: party.name, documents: party.documents },
    ...party.people.map((p) => ({ key: p.bookingId, name: p.name, documents: p.documents })),
  ];
  return (
    <Card
      title={text("people.parties.via.title", { name: party.name })}
      tip={<InfoTip text={text("people.parties.via.tip", { name: party.name })} />}
      as="h2"
      region
      flush
      action={
        onRemind && open ? (
          <Button variant="ghost" size="sm" loading={busy} onClick={() => onRemind(party)}>
            {text("people.parties.via.remind", { name: party.name.split(" ")[0] ?? party.name })}
          </Button>
        ) : undefined
      }
    >
      <ul data-via={party.bookingId} className="m-0 list-none p-0">
        {everyone.map((person) => {
          const d = person.documents;
          const done = d.signed === d.total;
          const line =
            d.total === 0
              ? text("people.parties.docs.none.body")
              : done
                ? text("people.parties.docs.signed")
                : text("people.parties.via.open", { titles: formatList(d.open) });
          return (
            <li key={person.key} className="flex items-center gap-3 border-b border-border-faint px-4 py-3 last:border-b-0 sm:px-5">
              <Avatar name={person.name} size="lg" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14px] leading-[21px] font-[550] [overflow-wrap:anywhere]">{person.name}</span>
                <span className="text-[13px] leading-[19px] text-text-secondary">{line}</span>
              </span>
              {d.total > 0 && <Pill tone={done ? "brand" : "neutral"}>{text("people.parties.docs.count", { signed: d.signed, total: d.total })}</Pill>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
