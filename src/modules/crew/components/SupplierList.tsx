// The list of J10 4 as an accordion (ARCHITECTUUR 3.102). Closed: the name, the place, and on the right the word of
// the agreement (or since when he is invited). Open: what the closed row does not say yet, how many roles have a
// price and the last request, and the way on: Bekijk de afspraak, Afspraak invullen, Herinner and Intrekken, and
// apart on the right De relatie beeindigen. A fact stands once. Never a price.
import { useState } from "react";
import "~/core/i18n/crew";
import "~/core/i18n/crewAsk";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Button,
  DefinitionRow,
} from "~/core/ui";
import {
  agreementWordText,
  rolesText,
  type SupplierRow,
} from "~/modules/crew/crewAgreements";
import { CrewVisibleSwitch } from "./CrewVisibleSwitch";
import { EndRelationDialog } from "./EndRelationDialog";
import { FillAgreement } from "./FillAgreement";
import { OpenInvite } from "./OpenInvite";

export interface SupplierListProps {
  rows: SupplierRow[];
  orgId: string;
  /** Something new can be made (not after cancelling). */
  open: boolean;
  /** Inside another card or accordion item: without a frame of its own, the rows run from edge to edge. */
  bare?: boolean;
  selected: string | null;
  onOpenAgreement: (agreementId: string) => void;
  onChanged: () => void;
}

export function SupplierList({
  rows,
  orgId,
  open,
  selected,
  onOpenAgreement,
  onChanged,
  bare = false,
}: SupplierListProps) {
  if (rows.length === 0) return null;
  const list = (
    <Accordion>
      {rows.map((row) => (
        <SupplierItem
          key={row.id}
          row={row}
          orgId={orgId}
          open={open}
          selected={selected}
          onOpenAgreement={onOpenAgreement}
          onChanged={onChanged}
        />
      ))}
    </Accordion>
  );
  return bare ? (
    <div className="[&>ul]:rounded-none [&>ul]:border-0">{list}</div>
  ) : (
    list
  );
}

function SupplierItem({
  row,
  orgId,
  open,
  selected,
  onOpenAgreement,
  onChanged,
}: Omit<SupplierListProps, "rows" | "bare"> & { row: SupplierRow }) {
  const text = useText();
  const [ending, setEnding] = useState(false);
  const hiring = row.side === "hiring_org";
  // Active: the word of the agreement. Invited: since when. Ended: the relation, under Eerder.
  const word =
    row.state === "active"
      ? agreementWordText(row.agreement, row.name, text)
      : row.state === "invited"
        ? text("crewAgreements.row.invited", {
            date: formatMomentDate(row.createdAt),
          })
        : text("crewAgreements.relation.ended");
  const agreementId = "id" in row.agreement ? row.agreement.id : null;
  const none =
    row.agreement.word === "none" ||
    row.agreement.word === "expired" ||
    row.agreement.word === "ended";
  return (
    <AccordionItem
      title={row.name}
      meta={row.city ?? undefined}
      aside={<AccordionCount>{word}</AccordionCount>}
      defaultOpen={agreementId !== null && agreementId === selected}
    >
      <div
        data-supplier-row={row.id}
        data-relation={row.state}
        data-agreement-word={row.agreement.word}
        className="flex flex-col gap-4"
      >
        <dl className="m-0">
          {row.state === "invited" && row.inviteEmail && (
            <DefinitionRow label={text("crewAgreements.add.email")}>
              {row.inviteEmail}
            </DefinitionRow>
          )}
          {row.state === "active" && (
            <DefinitionRow label={text("crewAgreements.col.roles")}>
              {rolesText(row.agreement, text)}
            </DefinitionRow>
          )}
          {row.state !== "invited" && (
            <DefinitionRow label={text("crewAgreements.col.lastRequest")}>
              {row.lastRequestAt
                ? formatMomentDate(row.lastRequestAt)
                : text("crewAgreements.row.lastRequest.none")}
            </DefinitionRow>
          )}
        </dl>
        {row.state === "ended" && row.endedAt && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("crewAgreements.relation.ended.notice", {
              name: row.endedByName ?? row.name,
              date: formatMomentDate(row.endedAt),
            })}
          </p>
        )}
        {row.state === "active" && !hiring && (
          <>
            <CrewVisibleSwitch row={row} open={open} onChanged={onChanged} />
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("crewAsk.clients.sees", { name: row.name })}
            </p>
          </>
        )}
        {row.state === "active" && row.agreement.word === "none" && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text(
              hiring
                ? "crewAgreements.noAgreement"
                : "crewAgreements.clients.noAgreement",
              { name: row.name },
            )}
          </p>
        )}
        {row.state === "active" &&
          (row.agreement.word === "expired" ||
            row.agreement.word === "ended") && (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("crewAgreements.expired", {
                date: formatDay(row.agreement.lastDay),
              })}
            </p>
          )}
        <div className="flex flex-wrap items-start gap-2">
          {agreementId && (
            <Button onClick={() => onOpenAgreement(agreementId)}>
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
          {hiring && row.state === "invited" && (
            <OpenInvite row={row} open={open} onChanged={onChanged} />
          )}
          {row.state === "active" && (
            // Ending stands apart, on the right (redesign rule 2).
            <span className="ml-auto">
              <Button variant="ghost" onClick={() => setEnding(true)}>
                {text("crewAgreements.relation.end")}
              </Button>
            </span>
          )}
        </div>
      </div>
      <EndRelationDialog
        connectionId={row.id}
        name={row.name}
        side={row.side}
        open={ending}
        onClose={() => setEnding(false)}
        onEnded={onChanged}
      />
    </AccordionItem>
  );
}
