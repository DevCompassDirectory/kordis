// A person in the network (E10 3): name and business, where he lives, whether he shares his passport, a
// mark for a certificate that expires soon, the stand of the agreement, the last job and his groups. No
// colour for a person, and no price in the list (E10 9).
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import type { ListState } from "~/modules/network/agreements";
import { type Group, type NetworkRow as Row, rowName } from "~/modules/network/network";

export function NetworkRow({
  row,
  groups,
  agreement,
  available,
}: {
  row: Row;
  groups: Group[];
  agreement?: { state: ListState; count: number };
  /** Only when a period is chosen (E10 3): free on every day of it, or not. Never why. */
  available?: boolean | null;
}) {
  const text = useText();
  const expiring = row.certificates.some((c) => c.status === "expiring" || c.status === "expired");
  const groupNames = groups.filter((g) => row.groups.includes(g.id)).map((g) => g.name);
  return (
    <ListRow
      href={href("networkPerson", { id: row.id })}
      stackOnPhone
      primary={
        <span data-person={row.id}>
          {rowName(row)}
          {row.businessName && <span className="ml-2 font-normal text-text-muted">{row.businessName}</span>}
        </span>
      }
      secondary={[
        row.city ?? "",
        [text(row.sharesPassport ? "network.row.shares" : "network.row.noShare"), expiring ? text("network.row.expiring") : ""].filter(Boolean).join(" · "),
        agreement ? agreementLine(agreement, text) : "",
        row.lastJob ? text("network.row.lastJob", { date: formatDay(row.lastJob) }) : text("network.row.noJob"),
        groupNames.join(", "),
        ...(available === undefined
          ? []
          : [
              <span key="available" data-available={available ?? undefined}>
                {available === null ? "" : text(available ? "network.row.available" : "network.row.unavailable")}
              </span>,
            ]),
      ]}
    />
  );
}

/** The stand of the agreements in a list (E10 3, F9 2): with more than one, the number. */
export function agreementLine(agreement: { state: ListState; count: number }, text: ReturnType<typeof useText>): string {
  if (agreement.count > 1) return text("network.row.agreements", { count: agreement.count });
  return text(`status.standing.${agreement.state}`);
}
