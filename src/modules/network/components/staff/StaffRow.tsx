// A medewerker in Eigen personeel (J6 3): name, roles, a sign for his certificates, his coming shifts and, for the
// owner alone, the internal hourly rate. The row opens his panel on the same page.
import { CertificateFlag, RoleLabels } from "~/core/patterns";
import { formatDay, formatMoney } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import type { StaffRow as Row } from "~/modules/network/staff";

export const staffColumns = (owner: boolean) => [
  "minmax(0,1fr)",
  "minmax(0,1.2fr)",
  "minmax(0,1.2fr)",
  "minmax(0,1.3fr)",
  ...(owner ? ["auto"] : []),
];

export function StaffRow({ row, owner, selected }: { row: Row; owner: boolean; selected: boolean }) {
  const text = useText();
  const c = row.certificates;
  const flag = !c.shared ? (
    <CertificateFlag state="not_shared">{text("network.row.noShare")}</CertificateFlag>
  ) : c.expired ? (
    <CertificateFlag state="expired">{text("staff.row.expired")}</CertificateFlag>
  ) : c.missing ? (
    <CertificateFlag state="missing">{text("staff.row.missing")}</CertificateFlag>
  ) : c.expiring ? (
    <CertificateFlag state="expiring">{text("network.row.expiring")}</CertificateFlag>
  ) : null;
  return (
    <ListRow
      href={`${href("networkStaff")}?medewerker=${row.id}`}
      stackOnPhone
      primary={
        <span data-staff={row.id} aria-current={selected ? "true" : undefined} className={selected ? "font-semibold" : undefined}>
          {row.name}
        </span>
      }
      secondary={[
        row.roles.length > 0 ? (
          <RoleLabels key="roles" roles={row.roles.map((r) => r.name)} />
        ) : (
          <span key="roles">{text("staff.row.noRoles")}</span>
        ),
        <span key="certificates">{flag}</span>,
        <span key="shifts" className="flex flex-col">
          <span>{row.upcoming > 0 ? text("shift.count", { count: row.upcoming }) : text("staff.row.noShifts")}</span>
          {row.next && (
            <span className="text-text-muted">
              {text("staff.row.next", { date: formatDay(row.next.day), shift: row.next.shiftName, project: row.next.projectName })}
            </span>
          )}
        </span>,
        ...(owner
          ? [
              <span key="rate" data-staff-rate="" className="tabular-nums">
                {row.rate ? text("staff.row.rate", { amount: formatMoney(row.rate.rateCents) }) : text("staff.row.rate.none")}
              </span>,
            ]
          : []),
      ]}
    />
  );
}
