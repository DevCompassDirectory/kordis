// The list of J11 as an accordion (ARCHITECTUUR 3.102): per request the company, the project, the days, what is
// asked, how far it is, whether there is a fixed agreement and when it came in. Never a price: that is in the
// request (J11 3). Opening a row shows the facts and Openen.
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Accordion, AccordionCount, AccordionItem, Button, DefinitionRow } from "~/core/ui";
import type { RequestRow, RequestWord } from "~/modules/crew/crewRequests";

/** The word of a request (J11 3): Bezig with how many of how many are filled in. */
export function requestWordText(word: RequestWord, filled: number, total: number, text: TextFunction): string {
  return word === "busy" ? text("crewRequests.state.busy", { filled, total }) : text(`crewRequests.state.${word}`);
}

/** De dagen: shift.days, one day or a period. */
export function daysText(row: Pick<RequestRow, "firstDay" | "lastDay" | "shifts">, text: TextFunction): string {
  if (!row.firstDay) return "";
  const from = formatDay(row.firstDay);
  if (row.shifts === 1) return text("shift.days", { count: 1, from });
  if (!row.lastDay || row.lastDay === row.firstDay) return text("shift.days.sameDay", { count: row.shifts, from });
  return text("shift.days", { count: row.shifts, from, to: formatDay(row.lastDay) });
}

export function askedText(asked: RequestRow["asked"], text: TextFunction): string {
  return asked.map((a) => text("crewRequests.row.asked", { count: a.count, role: a.role })).join(", ");
}

export function RequestList({ rows }: { rows: RequestRow[] }) {
  if (rows.length === 0) return null;
  return (
    <Accordion>
      {rows.map((row) => (
        <RequestItem key={row.id} row={row} />
      ))}
    </Accordion>
  );
}

function RequestItem({ row }: { row: RequestRow }) {
  const text = useText();
  const project = row.projectCity ? text("crewRequests.row.project", { project: row.projectName, city: row.projectCity }) : row.projectName;
  const word = requestWordText(row.word, row.filled, row.total, text);
  const note = row.word === "answered" ? text("crewRequests.state.answered.note") : row.word === "expired" ? text("crewRequests.state.expired.note") : null;
  return (
    <AccordionItem
      title={row.clientName}
      meta={[project, daysText(row, text)].filter(Boolean).join(" · ")}
      aside={
        <AccordionCount>
          {word}
          {row.changed ? ` · ${text("crewRequests.state.changed")}` : ""}
          {row.preferred > 0 ? ` · ${text("crewAsk.list.row.preferred", { count: row.preferred })}` : ""}
        </AccordionCount>
      }
    >
      <div data-request-row={row.id} data-word={row.word} className="flex flex-col gap-4">
        <dl className="m-0">
          <DefinitionRow label={text("crewRequests.col.project")}>{project}</DefinitionRow>
          <DefinitionRow label={text("crewRequests.col.days")}>{daysText(row, text)}</DefinitionRow>
          <DefinitionRow label={text("crewRequests.col.asked")}>{askedText(row.asked, text)}</DefinitionRow>
          <DefinitionRow label={text("crewRequests.col.state")}>
            <span className="flex flex-col">
              <span>{word}</span>
              {note && <span className="text-[13px] leading-5 text-text-secondary">{note}</span>}
              {row.changed && <span className="text-[13px] leading-5 text-text-secondary">{text("crewRequests.state.changed.note", { orgName: row.clientName })}</span>}
            </span>
          </DefinitionRow>
          <DefinitionRow label={text("crewRequests.col.agreement")}>{text(row.hasAgreement ? "common.yes" : "common.no")}</DefinitionRow>
          <DefinitionRow label={text("crewRequests.col.received")}>{row.receivedAt ? formatMomentDate(row.receivedAt) : ""}</DefinitionRow>
        </dl>
        <div>
          <Button variant="secondary" href={href("crewRequest", { id: row.id })}>
            {text("crewRequests.waiting.open")}
          </Button>
        </div>
      </div>
    </AccordionItem>
  );
}
