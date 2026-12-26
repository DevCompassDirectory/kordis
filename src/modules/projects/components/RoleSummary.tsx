// The card De rol (E11 3): deel 1 as text, with Wijzigen. Once someone is invited it also offers Eis toevoegen,
// and says why the rest is fixed.
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/projects";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { Button, Card, DefinitionRow, InlineNotice } from "~/core/ui";
import { RoleCertificates } from "~/modules/projects/components/RoleCertificates";
import { countryKey, isWorkCountry } from "~/modules/projects/projects";
import type { RoleDetail } from "~/modules/projects/roles";

interface Props {
  role: RoleDetail;
  names: Map<string, string>;
  canEdit: boolean;
  onEdit: () => void;
  onAddRequirement: () => void;
}

export function RoleSummary({
  role,
  names,
  canEdit,
  onEdit,
  onAddRequirement,
}: Props) {
  const text = useText();
  const country = isWorkCountry(role.countryCode)
    ? text(countryKey(role.countryCode))
    : role.countryCode;
  return (
    <section data-role-summary="" aria-label={role.name}>
      <Card
        title={role.name}
        action={
          canEdit ? (
            <div className="flex flex-wrap items-center gap-2">
              {role.hasInvites && (
                <Button onClick={onAddRequirement}>
                  {text("role.addRequirement")}
                </Button>
              )}
              <Button onClick={onEdit}>{text("common.edit")}</Button>
            </div>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-3">
          {role.hasInvites && (
            <InlineNotice
              variant="neutral"
              title={text("role.locked.title")}
              body={text("role.locked.body")}
            />
          )}
          <dl className="m-0">
            <DefinitionRow label={text("role.headcount")}>
              {text("role.summary.headcount", { count: role.headcount })}
            </DefinitionRow>
            <DefinitionRow label={text("role.period")}>
              {text("role.take.where", {
                period: text("common.period", {
                  from: formatDay(role.startsOn),
                  to: formatDay(role.endsOn),
                }),
                country,
              })}
            </DefinitionRow>
            <DefinitionRow label={text("role.certificates")}>
              <RoleCertificates
                certificates={role.certificates}
                names={names}
              />
            </DefinitionRow>
          </dl>
        </div>
      </Card>
    </section>
  );
}
