// A person in the network (E10 3): the avatar, the name with his business and where he lives on the line under
// it, whether he shares his passport, a mark for a certificate that expires soon, the stand of the agreement, the
// last job and his groups. A crew supplier (E10 10) stands in the same list as a business, with the word
// Crew-leverancier under the name and the word of the agreement in the column of the agreement. No colour for a
// person, and no price in the list (E10 8). From lg every value has its own column under a heading; below lg the
// values stand under the name, one per line, as on a phone (List stackBelow lg), so the name never gets squeezed
// next to the menu.
import type { ReactNode } from "react";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { wholeDates } from "~/core/i18n/wholeDates";
import { href } from "~/core/routing/paths";
import { Avatar, ListRow } from "~/core/ui";
import { agreementWordText, type SupplierRow } from "~/modules/crew";
import type { ListState } from "~/modules/network/agreements";
import { FavouriteToggle } from "~/modules/network/components/FavouriteToggle";
import {
  type Group,
  type NoteMark,
  type NetworkRow as Row,
  rowName,
} from "~/modules/network/network";

/** The columns that are there only sometimes. From lg each has its own column (List stackBelow lg). */
export interface NetworkLayout {
  /** The agreements: for owner and planner, not for a project lead (E10 5). */
  agreements: boolean;
  /** Only when the company has groups: an empty column says nothing. */
  groups: boolean;
  /** Only with a period chosen (E10 3). */
  period: boolean;
  /** The star of Favoriet, last: for owner and planner (E10 10). */
  favourites?: boolean;
}

/**
 * The columns: the name, then passport, agreement, last job, groups and the period. Every value column is a share
 * of what is left after the name, never its content, so the columns stand in the same place whatever the filter,
 * and a long value wraps in its own column instead of squeezing the name. The first column also holds the padding
 * of the row (16) and the avatar with its gap (40), so 13rem leaves the name 152 pixels. The last job keeps 5rem, so
 * a date never runs into the next column when all six columns stand next to the menu from 980 pixels. The columns
 * count from lg (List stackBelow lg); below lg the row is stacked.
 */
export const networkColumns = (layout: NetworkLayout): string[] => [
  "minmax(13rem,1.4fr)",
  "minmax(0,1fr)",
  ...(layout.agreements ? ["minmax(0,1.1fr)"] : []),
  "minmax(5rem,0.8fr)",
  ...(layout.groups ? ["minmax(0,0.8fr)"] : []),
  ...(layout.period ? ["minmax(0,1.2fr)"] : []),
  ...(layout.favourites ? ["auto"] : []),
];

/** The headings of the columns, shown from lg. Below lg the values stand under the name, each saying what it is. */
export function networkHeader(
  layout: NetworkLayout,
  text: ReturnType<typeof useText>,
): string[] {
  return [
    text("network.col.name"),
    text("network.col.passport"),
    ...(layout.agreements ? [text("network.col.agreement")] : []),
    text("network.col.lastJob"),
    ...(layout.groups ? [text("network.col.groups")] : []),
    ...(layout.period ? [text("network.col.available")] : []),
    ...(layout.favourites ? [text("network.favorite")] : []),
  ];
}

/** One value in two wordings: stacked under the name (below lg) it says what it is, in its column the bare value. */
function TwoWays({
  stacked,
  column,
}: {
  stacked: ReactNode;
  column: ReactNode;
}) {
  return (
    <>
      <span className="lg:hidden">{stacked}</span>
      <span className="max-lg:hidden">{column}</span>
    </>
  );
}

/** The name in 14/20 medium and one quiet line under it (redesign rule 8). */
function NameLine({
  name,
  detail,
  mark,
}: {
  name: ReactNode;
  detail: string;
  mark: Record<string, string>;
}) {
  return (
    <span className="flex min-w-0 flex-col">
      <span {...mark} className="[overflow-wrap:anywhere]">
        {name}
      </span>
      {detail && (
        <span className="text-[12px] leading-[18px] font-normal text-text-muted">
          {detail}
        </span>
      )}
    </span>
  );
}

export function NetworkRow({
  row,
  groups,
  agreement,
  available,
  layout,
  mark,
  favourite,
}: {
  row: Row;
  groups: Group[];
  /** Whether he is a favourite and has a note (E10 10): only for owner and planner. */
  mark?: NoteMark;
  /** The star to mark him, in the last column, for owner and planner. */
  favourite?: { orgId: string };
  agreement?: { state: ListState; count: number };
  /** Only when a period is chosen (E10 3): free on every day of it, or not. Never why. */
  available?: boolean | null;
  layout: NetworkLayout;
}) {
  const text = useText();
  const expiring = row.certificates.some(
    (c) => c.status === "expiring" || c.status === "expired",
  );
  const groupNames = groups
    .filter((g) => row.groups.includes(g.id))
    .map((g) => g.name);
  const name = rowName(row);
  const shares = text(
    row.sharesPassport ? "network.row.shares" : "network.row.noShare",
  );
  // Under the heading Paspoort the mark for a certificate gets a quiet line of its own; stacked it follows the words.
  const passport = (
    <TwoWays
      key="passport"
      stacked={[shares, expiring ? text("network.row.expiring") : ""]
        .filter(Boolean)
        .join(" · ")}
      column={
        <span className="flex flex-col">
          <span>{shares}</span>
          {expiring && (
            <span className="text-[12px] leading-[18px] text-text-muted">
              {text("network.row.expiring")}
            </span>
          )}
        </span>
      }
    />
  );
  // Under the heading Laatste klus the date alone; stacked the line says what it is.
  const lastJob = row.lastJob ? (
    <TwoWays
      key="lastJob"
      stacked={wholeDates(
        text("network.row.lastJob", { date: formatDay(row.lastJob) }),
      )}
      column={
        <span className="whitespace-nowrap">{formatDay(row.lastJob)}</span>
      }
    />
  ) : (
    text("network.row.noJob")
  );
  return (
    <ListRow
      href={href("networkPerson", { id: row.id })}
      lead={<Avatar name={name} size="md" tone="sky" />}
      primary={
        <NameLine
          name={name}
          detail={[
            row.businessName,
            row.city,
            mark?.hasNote ? text("network.row.note") : null,
          ]
            .filter(Boolean)
            .join(" · ")}
          mark={{ "data-person": row.id }}
        />
      }
      action={
        layout.favourites && favourite ? (
          <FavouriteToggle
            compact
            orgId={favourite.orgId}
            connectionId={row.id}
            name={name}
            favourite={mark?.favourite ?? false}
          />
        ) : undefined
      }
      secondary={[
        passport,
        ...(layout.agreements
          ? [agreement ? agreementLine(agreement, text) : ""]
          : []),
        lastJob,
        ...(layout.groups ? [groupNames.join(", ")] : []),
        ...(layout.period && available !== undefined
          ? [
              available === null ? (
                ""
              ) : (
                <span key="available" data-available={available}>
                  {text(
                    available
                      ? "network.row.available"
                      : "network.row.unavailable",
                  )}
                </span>
              ),
            ]
          : []),
      ]}
      stackOnPhone
    />
  );
}

/** A crew supplier as a business (E10 10): opening goes to the agreement in J10. */
export function NetworkSupplierRow({
  row,
  layout,
}: {
  row: SupplierRow;
  layout: NetworkLayout;
}) {
  const text = useText();
  const word = wholeDates(agreementWordText(row.agreement, row.name, text));
  return (
    <ListRow
      href={
        "id" in row.agreement
          ? `${href("networkSuppliers")}?afspraak=${row.agreement.id}`
          : href("networkSuppliers")
      }
      lead={<Avatar name={row.name} size="md" tone="lila" />}
      primary={
        <NameLine
          name={row.name}
          detail={[row.city, text("network.row.supplier")]
            .filter(Boolean)
            .join(" · ")}
          mark={{ "data-supplier": row.id }}
        />
      }
      // The word of the agreement stands in the column of the agreement of a person; no passport, no last job.
      // Suppliers only show where crew is allowed, so the column of the agreement is always there.
      secondary={layout.agreements ? ["", word] : []}
      stackOnPhone
    />
  );
}

/** A relation that ended (E10 5), under Eerder: the name and the day it ended. */
export function NetworkEndedRow({ row }: { row: Row }) {
  const text = useText();
  const name = rowName(row);
  return (
    <ListRow
      href={href("networkPerson", { id: row.id })}
      lead={<Avatar name={name} size="md" tone="sky" />}
      primary={
        <NameLine
          name={name}
          detail={row.businessName ?? ""}
          mark={{ "data-ended": row.id }}
        />
      }
      secondary={[
        row.endedAt
          ? text("network.row.ended", { date: formatMomentDate(row.endedAt) })
          : "",
      ]}
    />
  );
}

/** The stand of the agreements in a list (E10 3, F9 2): with more than one, the number. */
export function agreementLine(
  agreement: { state: ListState; count: number },
  text: ReturnType<typeof useText>,
): string {
  if (agreement.count > 1)
    return text("network.row.agreements", { count: agreement.count });
  return text(`status.standing.${agreement.state}`);
}
