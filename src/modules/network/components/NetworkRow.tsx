// A person in the network (E10 3): name and business, where he lives, whether he shares his passport, a
// mark for a certificate that expires soon, the last job and his groups. No colour for a person.
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import { type Group, type NetworkRow as Row, rowName } from "~/modules/network/network";

export function NetworkRow({ row, groups }: { row: Row; groups: Group[] }) {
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
        row.lastJob ? text("network.row.lastJob", { date: formatDay(row.lastJob) }) : text("network.row.noJob"),
        groupNames.join(", "),
      ]}
    />
  );
}
