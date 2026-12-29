// A dossier in the overview (E7 3): the person and his business, the project with the days and the roles, the
// state, the outcome and the confirmation. The name opens the dossier (E8). A withdrawn dossier and the one
// that came in its place point at each other (E7 8), so the row itself is no link: one link inside another
// is not allowed.
import { Link } from "react-router";
import "~/core/i18n/dossiers";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { OutcomePill, Period } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { statusLabelKey } from "~/core/status/labels";
import { Avatar, cx, focusRing, ListRow, Pill } from "~/core/ui";
import type { OverviewRow } from "~/modules/dossiers/overview";
import { wholeDates } from "~/core/i18n/wholeDates";

const link = cx(
  "rounded-sm font-medium text-interactive no-underline hover:text-interactive-hover",
  focusRing,
);

export function DossierRow({ row }: { row: OverviewRow }) {
  const text = useText();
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
        ? text("dossiers.row.waiting", {
            name: row.signature.waiting.join(", "),
          })
        : "";

  return (
    <ListRow
      stackOnPhone
      // A person is an Avatar md before the name, the same as on every list of people (rule 8).
      lead={<Avatar name={row.personName} size="md" />}
      primary={
        <span
          data-dossier={row.dossierId}
          className="flex min-w-0 flex-col break-words"
        >
          <Link to={href("dossier", { id: row.dossierId })} className={link}>
            {row.personName}
          </Link>
          {row.businessName && (
            <span className="text-[12px] leading-[18px] font-normal text-text-muted">
              {row.businessName}
            </span>
          )}
        </span>
      }
      secondary={[
        <span key="project" className="flex min-w-0 flex-col break-words">
          <span>{row.projectName}</span>
          <span>
            <Period days={{ from: row.startsOn, to: row.endsOn }} />
          </span>
          {row.roles.length > 0 && (
            <span data-roles="">{row.roles.join(", ")}</span>
          )}
        </span>,
        // The state and the signature share a column, so a long name waiting to sign does not squeeze
        // the other columns until their text runs into each other.
        <span
          key="state"
          data-state={row.state}
          className="flex min-w-0 flex-col break-words"
        >
          <span>
            <Pill
              tone={
                row.state === "locked"
                  ? "brand"
                  : row.state === "withdrawn"
                    ? "neutral"
                    : "neutral"
              }
            >
              {wholeDates(state)}
            </Pill>
          </span>
          {signature && <span data-signature="">{signature}</span>}
          {other && (
            <Link to={href("dossier", { id: other.id })} className={link}>
              {other.label}
            </Link>
          )}
        </span>,
      ]}
      trailing={
        row.outcome ? (
          <OutcomePill outcome={row.outcome} />
        ) : (
          <span className="text-text-muted">
            {text("dossiers.row.noOutcome")}
          </span>
        )
      }
    />
  );
}
