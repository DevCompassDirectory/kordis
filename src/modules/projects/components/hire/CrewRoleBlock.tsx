// De rol under a crew request (E6 10, J12 4): per role of the company on the chosen slots the role of the supplier,
// and what the company asks for those slots. Nothing to choose: the roles follow from the slots.
import type { CertificateType } from "~/core/data/certificateTypes";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { CrewRequestHireRole } from "~/modules/projects/chain";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";

export function CrewRoleBlock({
  roles,
  roleIds,
  orgName,
  types,
}: {
  roles: CrewRequestHireRole[];
  roleIds: string[];
  orgName: string;
  types: CertificateType[];
}) {
  const text = useText();
  const names = new Map(types.map((t) => [t.key, t.name]));
  const shown = roles.filter((r) => roleIds.includes(r.companyRoleId));
  return (
    <Card title={text("hire.role.title")}>
      <ul data-crew-roles="" className="m-0 flex list-none flex-col gap-4 p-0">
        {shown.map((role) => (
          <li
            key={role.companyRoleId}
            data-crew-role={role.companyRoleId}
            className="flex flex-col gap-1.5"
          >
            <span className="text-[14px] leading-[22px] font-medium">
              {text("hire.crewRequest.role", {
                role: role.supplierRole?.name ?? role.name,
              })}
            </span>
            <span className="text-[13px] leading-5 text-text-secondary">
              {text("hire.crewRequest.certificates", { orgName })}
            </span>
            <RoleCertificates certificates={role.certificates} names={names} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
