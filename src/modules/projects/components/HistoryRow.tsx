// One line of the history (E4.4 3): the moment, who did it, and what happened in one sentence. A change of
// the project folds open to the old and the new value per field. The line links to the job or the dossier it
// is about; nothing on it can be changed (E4.4 4).
import { formatDay, formatMomentDate, formatTime } from "~/core/i18n/format";
import "~/core/i18n/projects";
import type { TextKey } from "~/core/i18n/resources";
import { type TextFunction, useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Disclosure } from "~/core/ui";
import type { HistoryChange, HistoryField, HistoryRow as Row } from "~/modules/projects/history";
import { countryKey, isWorkCountry } from "~/modules/projects/projects";

const fieldKey = (field: HistoryField) => `project.${field}` as TextKey;

/** The value of a field as the project shows it: a period as its two days, a country by its name. */
function changeValue(text: TextFunction, field: HistoryChange["field"], value: HistoryChange["was"]): string {
  if (value === null) return "";
  if (typeof value !== "string") return text("common.period", { from: formatDay(value.from), to: formatDay(value.to) });
  if (field === "country") return isWorkCountry(value) ? text(countryKey(value)) : value;
  return value;
}

export function historySentence(text: TextFunction, row: Row): string {
  const someone = text("history.someone");
  return text(`history.event.${row.kind}` as TextKey, {
    actor: row.actor ?? someone,
    name: row.name ?? someone,
    role: row.role ?? "",
    certificate: row.certificate ?? "",
    document: row.document ?? "",
    reason: row.reason ?? "",
    fields: row.fields.map((field) => text(fieldKey(field))).join(", "),
  });
}

export function HistoryRow({ row, projectId }: { row: Row; projectId: string }) {
  const text = useText();
  return (
    <li
      data-history={row.id}
      data-kind={row.kind}
      className="flex flex-col gap-1 border-b border-border-subtle py-3 last:border-b-0 sm:flex-row sm:gap-4"
    >
      <p className="m-0 flex-none text-[13px] leading-[22px] text-text-muted tabular-nums sm:w-[140px]">
        <time dateTime={row.at}>
          {formatMomentDate(row.at)} {formatTime(row.at)}
        </time>
      </p>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="m-0 text-[15px] leading-[22px]">{historySentence(text, row)}</p>
        {row.kind === "project.edited" && row.changes.length > 0 && (
          <Disclosure summary={text("history.changes")}>
            <dl data-history-changes="" className="m-0 flex flex-col gap-2">
              {row.changes.map((c) => (
                <div key={c.field} data-change={c.field}>
                  <dt className="font-medium text-text-primary">{text(fieldKey(c.field))}</dt>
                  <dd className="m-0">{text("history.was", { value: changeValue(text, c.field, c.was) })}</dd>
                  <dd className="m-0">{text("history.becomes", { value: changeValue(text, c.field, c.becomes) })}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        {(row.bookingId || row.dossierId) && (
          <div className="flex flex-wrap gap-2">
            {row.bookingId && (
              <Button variant="ghost" size="sm" href={`${href("projectTeam", { id: projectId })}?persoon=${row.bookingId}`}>
                {text("history.open.job")}
              </Button>
            )}
            {row.dossierId && (
              <Button variant="ghost" size="sm" href={href("dossier", { id: row.dossierId })}>
                {text("history.open.dossier")}
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
