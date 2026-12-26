// The list of J10 4 as an accordion (ARCHITECTUUR 3.102): per relation the name and the place, the relation, the word
// of the agreement, how many roles have a price and the last request. Never a price. Opening a row shows the facts
// and the way on: Bekijk de afspraak, Afspraak invullen, Herinner and Intrekken, De relatie beeindigen.
import { useState } from "react";
import "~/core/i18n/crew";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionCount, AccordionItem, Button, DefinitionRow } from "~/core/ui";
import { agreementWordText, rolesText, type SupplierRow } from "~/modules/crew/crewAgreements";
import { EndRelationDialog } from "./EndRelationDialog";
import { FillAgreement } from "./FillAgreement";
import { OpenInvite } from "./OpenInvite";

export interface SupplierListProps {
  rows: SupplierRow[];
  orgId: string;
  /** Something new can be made (not after cancelling). */
  open: boolean;
  selected: string | null;
  onOpenAgreement: (agreementId: string) => void;
  onChanged: () => void;
}

export function SupplierList({ rows, orgId, open, selected, onOpenAgreement, onChanged }: SupplierListProps) {
  if (rows.length === 0) return null;
  return (
    <Accordion>
      {rows.map((row) => (
        <SupplierItem key={row.id} row={row} orgId={orgId} open={open} selected={selected} onOpenAgreement={onOpenAgreement} onChanged={onChanged} />
      ))}
    </Accordion>
  );
}

function SupplierItem({ row, orgId, open, selected, onOpenAgreement, onChanged }: Omit<SupplierListProps, "rows"> & { row: SupplierRow }) {
  const text = useText();
  const [ending, setEnding] = useState(false);
  const hiring = row.side === "hiring_org";
  const relation = text(`crewAgreements.relation.${row.state}`);
  const word = row.state === "active" ? agreementWordText(row.agreement, row.name, text) : row.state === "invited" ? text("crewAgreements.row.invited", { date: formatMomentDate(row.createdAt) }) : null;
  const agreementId = "id" in row.agreement ? row.agreement.id : null;
  const none = row.agreement.word === "none" || row.agreement.word === "expired" || row.agreement.word === "ended";
  return (
    <AccordionItem
      title={row.name}
      meta={[row.city, relation].filter(Boolean).join(" · ")}
      aside={word ? <AccordionCount>{word}</AccordionCount> : undefined}
      defaultOpen={agreementId !== null && agreementId === selected}
    >
      <div data-supplier-row={row.id} data-relation={row.state} data-agreement-word={row.agreement.word} className="flex flex-col gap-4">
        <dl className="m-0">
          <DefinitionRow label={text("crewAgreements.col.relation")}>{relation}</DefinitionRow>
          {row.state === "invited" && row.inviteEmail && <DefinitionRow label={text("crewAgreements.add.email")}>{row.inviteEmail}</DefinitionRow>}
          {row.state === "active" && <DefinitionRow label={text("crewAgreements.col.agreement")}>{agreementWordText(row.agreement, row.name, text)}</DefinitionRow>}
          {row.state === "active" && <DefinitionRow label={text("crewAgreements.col.roles")}>{rolesText(row.agreement, text)}</DefinitionRow>}
          {row.state !== "invited" && (
            <DefinitionRow label={text("crewAgreements.col.lastRequest")}>{row.lastRequestAt ? formatMomentDate(row.lastRequestAt) : text("crewAgreements.row.lastRequest.none")}</DefinitionRow>
          )}
        </dl>
        {row.state === "ended" && row.endedAt && (
          <p className="m-0 text-[14px] text-text-secondary">{text("crewAgreements.relation.ended.notice", { name: row.endedByName ?? row.name, date: formatMomentDate(row.endedAt) })}</p>
        )}
        {row.state === "active" && !hiring && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAgreements.clients.sees", { name: row.name })}</p>}
        {row.state === "active" && row.agreement.word === "none" && (
          <p className="m-0 text-[14px] text-text-secondary">{text(hiring ? "crewAgreements.noAgreement" : "crewAgreements.clients.noAgreement", { name: row.name })}</p>
        )}
        {row.state === "active" && (row.agreement.word === "expired" || row.agreement.word === "ended") && <p className="m-0 text-[14px] text-text-secondary">{text("crewAgreements.expired", { date: formatDay(row.agreement.lastDay) })}</p>}
        <div className="flex flex-wrap items-start gap-2">
          {agreementId && (
            <Button variant={none ? "secondary" : "primary"} onClick={() => onOpenAgreement(agreementId)}>
              {text("crewAgreements.row.open")}
            </Button>
          )}
          {hiring && open && row.state === "active" && none && (
            <FillAgreement
              orgId={orgId}
              connectionId={row.id}
              name={row.name}
              onProposed={(id) => {
                onChanged();
                if (id) onOpenAgreement(id);
              }}
            />
          )}
          {hiring && row.state === "invited" && <OpenInvite row={row} open={open} onChanged={onChanged} />}
          {row.state === "active" && (
            <Button variant="ghost" onClick={() => setEnding(true)}>
              {text("crewAgreements.relation.end")}
            </Button>
          )}
        </div>
      </div>
      <EndRelationDialog connectionId={row.id} name={row.name} side={row.side} open={ending} onClose={() => setEnding(false)} onEnded={onChanged} />
    </AccordionItem>
  );
}
