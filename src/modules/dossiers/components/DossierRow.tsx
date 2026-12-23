// A dossier in the overview (E7 3): the person and his business, the project and the days, the roles, the
// state, the outcome and the confirmation. The name opens the dossier (E8). A withdrawn dossier and the one
// that came in its place point at each other (E7 8), so the row itself is no link: one link inside another
// is not allowed.
import { Link } from "react-router";
import "~/core/i18n/dossiers";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { OutcomePill } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { statusLabelKey } from "~/core/status/labels";
import { cx, focusRing, ListRow } from "~/core/ui";
import type { OverviewRow } from "~/modules/dossiers/overview";

const link = cx("rounded-sm font-medium text-interactive no-underline hover:text-interactive-hover", focusRing);

export function DossierRow({ row }: { row: OverviewRow }) {
  const text = useText();
  const period = text("common.period", { from: formatDay(row.startsOn), to: formatDay(row.endsOn) });
  const state =
    row.state === "locked" && row.lockedAt
      ? text("dossiers.row.locked", { date: formatMomentDate(row.lockedAt) })
      : text(statusLabelKey.dossier_state[row.state]);
  const other = row.replacedBy
    ? { id: row.replacedBy, label: text("dossiers.row.replaced") }
    : row.replaces
      ? { id: row.replaces, label: text("dossiers.row.replaces") }
      : null;
  const signature =
    row.signature.state === "signed"
      ? text("dossiers.row.signed")
      : row.signature.state === "waiting" && row.signature.waiting.length > 0
        ? text("dossiers.row.waiting", { name: row.signature.waiting.join(", ") })
        : "";

  return (
    <ListRow
      stackOnPhone
      primary={
        <span data-dossier={row.dossierId} className="flex flex-col">
          <Link to={href("dossier", { id: row.dossierId })} className={link}>
            {row.personName}
          </Link>
          {row.businessName && <span className="font-normal text-text-muted">{row.businessName}</span>}
        </span>
      }
      secondary={[
        <span key="project" className="flex flex-col">
          <span>{row.projectName}</span>
          <span>{period}</span>
        </span>,
        row.roles.join(", "),
        <span key="state" data-state={row.state} className="flex flex-col">
          <span>{state}</span>
          {other && (
            <Link to={href("dossier", { id: other.id })} className={link}>
              {other.label}
            </Link>
          )}
        </span>,
        signature,
      ]}
      trailing={row.outcome ? <OutcomePill outcome={row.outcome} /> : <span className="text-text-muted">{text("dossiers.row.noOutcome")}</span>}
    />
  );
}
