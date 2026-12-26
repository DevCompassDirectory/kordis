// A medewerker in Eigen personeel (J6 3): name, roles, a sign for his certificates, his coming shifts and, for the
// owner alone, the internal hourly rate. The row opens his panel on the same page. From lg (980 pixels) every value
// has its own column under a heading; below lg the values stand under the name, one per line, as on a phone
// (List stackBelow lg), so no column gets squeezed to nothing next to the menu.
import { CertificateFlag, RoleLabels } from "~/core/patterns";
import { formatDay, formatMoney } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Avatar, cx, ListRow } from "~/core/ui";
import type { StaffRow as Row } from "~/modules/network/staff";

/**
 * One column per cell (redesign rule 8): the name with the avatar, roles, certificates, shifts, and the rate. The
 * name and the sign of the certificates keep a minimum; the rest shares what is left. The first column also holds
 * the padding of the row (16) and the avatar with its gap (40), so 11.5rem leaves the name 128 pixels; 10.25rem
 * holds "Deelt zijn paspoort niet" with its icon. With these minimums every value of the owner fits on one line
 * from 1000 pixels; between 980 and 1000 a short value may take a second line in its own column, never over another. The columns count from lg
 * (List stackBelow lg); below lg the row is stacked.
 */
export const staffColumns = (owner: boolean) => [
  "minmax(11.5rem,1.3fr)",
  "minmax(0,0.9fr)",
  "minmax(10.25rem,1.2fr)",
  "minmax(0,1.5fr)",
  ...(owner ? ["max-content"] : []),
];

/** The headings of the columns, shown from lg. */
export const staffHeader = (
  owner: boolean,
  text: ReturnType<typeof useText>,
) => [
  text("staff.col.name"),
  text("staff.col.roles"),
  text("staff.col.certificates"),
  text("staff.col.shifts"),
  ...(owner ? [text("staff.col.rate")] : []),
];

export function StaffRow({
  row,
  owner,
  selected,
  link,
}: {
  row: Row;
  owner: boolean;
  selected: boolean;
  /** Where the row goes: this page with his panel open, keeping the search and the filter. */
  link?: string;
}) {
  const text = useText();
  const c = row.certificates;
  const flag = !c.shared ? (
    <CertificateFlag state="not_shared">
      {text("network.row.noShare")}
    </CertificateFlag>
  ) : c.expired ? (
    <CertificateFlag state="expired">
      {text("staff.row.expired")}
    </CertificateFlag>
  ) : c.missing ? (
    <CertificateFlag state="missing">
      {text("staff.row.missing")}
    </CertificateFlag>
  ) : c.expiring ? (
    <CertificateFlag state="expiring">
      {text("network.row.expiring")}
    </CertificateFlag>
  ) : null;
  const lead = <Avatar name={row.name} size="md" tone="pink" />;
  const primary = (
    <span
      data-staff={row.id}
      aria-current={selected ? "true" : undefined}
      className={cx("[overflow-wrap:anywhere]", selected && "font-semibold")}
    >
      {row.name}
    </span>
  );
  const values = [
    row.roles.length > 0 ? (
      <RoleLabels key="roles" roles={row.roles.map((r) => r.name)} />
    ) : (
      <span key="roles">{text("staff.row.noRoles")}</span>
    ),
    flag ? <span key="certificates">{flag}</span> : "",
    <span key="shifts" className="flex flex-col">
      <span>
        {row.upcoming > 0
          ? text("shift.count", { count: row.upcoming })
          : text("staff.row.noShifts")}
      </span>
      {row.next && (
        <span className="text-[12px] leading-[18px] text-text-muted">
          {text("staff.row.next", {
            date: formatDay(row.next.day),
            shift: row.next.shiftName,
            project: row.next.projectName,
          })}
        </span>
      )}
    </span>,
    ...(owner
      ? [
          row.rate ? (
            <span
              key="rate"
              data-staff-rate=""
              className="whitespace-nowrap tabular-nums"
            >
              {text("staff.row.rate", {
                amount: formatMoney(row.rate.rateCents),
              })}
            </span>
          ) : (
            // An empty rate says nothing when the values stand under the name, without the heading: only in the column.
            <span
              key="rate"
              data-staff-rate=""
              className="whitespace-nowrap max-lg:hidden"
            >
              {text("staff.row.rate.none")}
            </span>
          ),
        ]
      : []),
  ];
  const to = link ?? `${href("networkStaff")}?medewerker=${row.id}`;
  return (
    <ListRow
      href={to}
      lead={lead}
      primary={primary}
      secondary={values}
      stackOnPhone
    />
  );
}
