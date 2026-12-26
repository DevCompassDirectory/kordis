// One line of the history (E4.4 3): the time, who did it, and what happened in one sentence. The day stands once,
// above its lines. A change of the project folds open to the old and the new value per field. The line links to the
// job or the dossier it is about, under the sentence; nothing on it can be changed (E4.4 4).
import { Link } from "react-router";
import { formatDay, formatTime } from "~/core/i18n/format";
import "~/core/i18n/projects";
import type { TextKey } from "~/core/i18n/resources";
import { type TextFunction, useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, Disclosure, focusRing } from "~/core/ui";
import type {
  HistoryChange,
  HistoryField,
  HistoryRow as Row,
} from "~/modules/projects/history";
import { countryKey, isWorkCountry } from "~/modules/projects/projects";

const fieldKey = (field: HistoryField) => `project.${field}` as TextKey;

/** The value of a field as the project shows it: a period as its two days, a country by its name. */
function changeValue(
  text: TextFunction,
  field: HistoryChange["field"],
  value: HistoryChange["was"],
): string {
  if (value === null) return "";
  if (typeof value !== "string")
    return text("common.period", {
      from: formatDay(value.from),
      to: formatDay(value.to),
    });
  if (field === "country")
    return isWorkCountry(value) ? text(countryKey(value)) : value;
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

const wayClass = cx(
  "rounded-sm text-[13px] leading-5 font-medium text-interactive no-underline hover:text-interactive-hover",
  focusRing,
);

export function HistoryRow({
  row,
  projectId,
}: {
  row: Row;
  projectId: string;
}) {
  const text = useText();
  return (
    <li
      data-history={row.id}
      data-kind={row.kind}
      className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 border-b border-border-subtle px-4 py-3 last:border-b-0"
    >
      <p className="m-0 text-[13px] leading-[22px] text-text-muted tabular-nums">
        <time dateTime={row.at}>{formatTime(row.at)}</time>
      </p>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 text-[14px] leading-[22px]">
          {historySentence(text, row)}
        </p>
        {row.kind === "project.edited" && row.changes.length > 0 && (
          <Disclosure summary={text("history.changes")} flush>
            <dl
              data-history-changes=""
              className="m-0 flex flex-col gap-2 text-[13px] leading-5"
            >
              {row.changes.map((c) => (
                <div key={c.field} data-change={c.field}>
                  <dt className="font-medium text-text-primary">
                    {text(fieldKey(c.field))}
                  </dt>
                  <dd className="m-0 text-text-secondary">
                    {text("history.was", {
                      value: changeValue(text, c.field, c.was),
                    })}
                  </dd>
                  <dd className="m-0 text-text-secondary">
                    {text("history.becomes", {
                      value: changeValue(text, c.field, c.becomes),
                    })}
                  </dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        {(row.bookingId || row.dossierId) && (
          // The ways on are links that start under the sentence, so the lines stay calm.
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {row.bookingId && (
              <Link
                className={wayClass}
                to={`${href("projectTeam", { id: projectId })}?persoon=${row.bookingId}`}
              >
                {text("history.open.job")}
              </Link>
            )}
            {row.dossierId && (
              <Link
                className={wayClass}
                to={href("dossier", { id: row.dossierId })}
              >
                {text("history.open.dossier")}
              </Link>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
