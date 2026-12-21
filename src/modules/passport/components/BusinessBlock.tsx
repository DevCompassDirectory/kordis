// Ondernemer (F1 3): the status of the intake and the registration number with whether it was checked.
import type { Organization } from "~/core/auth/organization";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { intakeStatus } from "~/core/status/intakeStatus";
import { Button, Card } from "~/core/ui";

const kinds = ["kvk", "kbo", "ust_id", "tax_number", "other"] as const;

export function BusinessBlock({ org, intake }: { org: Organization; intake: { validUntil: string; filledAt: string } | null }) {
  const text = useText();
  const status = intakeStatus(intake?.validUntil ?? null);
  const intakeLine =
    status === "missing" || !intake
      ? text("status.intake.missing")
      : status === "expired"
        ? text("status.intake.expired", { date: formatDay(intake.validUntil) })
        : status === "renew"
          ? text("status.intake.renew", { until: formatDay(intake.validUntil) })
          : text("status.intake.filled", { date: formatMomentDate(intake.filledAt), until: formatDay(intake.validUntil) });
  const kind = (kinds as readonly string[]).includes(org.registrationKind) ? (org.registrationKind as (typeof kinds)[number]) : "other";
  return (
    <Card title={text("passport.business.title")}>
      <div className="flex flex-col gap-3" data-block="business">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[15px]" data-intake={status}>
            {intakeLine}
          </p>
          <Button size="sm" variant={status === "filled" ? "ghost" : "secondary"} href={href("intake")}>
            {text(status === "missing" ? "passport.business.intake.fill" : "passport.business.intake.open")}
          </Button>
        </div>
        {org.registrationNumber && (
          <div className="flex flex-col gap-0.5">
            <p className="m-0 text-[15px] tabular-nums">{text("passport.business.registration", { kind: text(`passport.business.kind.${kind}`), number: org.registrationNumber })}</p>
            <p className="m-0 text-[13px] text-text-secondary">
              {org.registrationVerifiedAt ? text("passport.business.verified", { date: formatMomentDate(org.registrationVerifiedAt) }) : text("passport.business.unverified")}
            </p>
          </div>
        )}
        <Button size="sm" variant="ghost" className="self-start" href={href("settingsOrg")}>
          {text("passport.business.settings")}
        </Button>
      </div>
    </Card>
  );
}
