// Waar je mee akkoord ging (H7 3.4): his own legal_acceptances, newest first, with the version and the date.
import "~/core/i18n/privacy";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { AcceptedRow } from "~/modules/settings/privacy";

export function AcceptedList({ rows }: { rows: AcceptedRow[] }) {
  const text = useText();
  if (rows.length === 0)
    return (
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
        {text("privacy.accepted.empty")}
      </p>
    );
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px] tabular-nums">
      {rows.map((row) => (
        <li key={`${row.document}-${row.version}-${row.acceptedAt}`}>
          {text("privacy.accepted.row", {
            document: text(`privacy.accepted.doc.${row.document}`),
            version: row.version,
            date: formatMomentDate(row.acceptedAt),
          })}
        </li>
      ))}
    </ul>
  );
}
