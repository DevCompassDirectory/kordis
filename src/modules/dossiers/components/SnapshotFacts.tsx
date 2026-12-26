import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import { IntakeSummary } from "~/modules/dossiers/components/IntakeSummary";
import type { DossierFacts } from "~/modules/dossiers/dossier";
import { wholeDates } from "~/core/i18n/wholeDates";

/**
 * Certificaten en intake op het moment van vastleggen (E8 3.8, DATABASE 6.3). From the snapshot, in one card
 * with three parts under each other: what the roles required, what was in the passport, and the intake. They
 * stay, also after the sharing stopped. Each part starts the same, with a 12/18 label above its lines; a part
 * with nothing in it is one sentence that names its subject, so it has no label that says it twice.
 */
export function SnapshotFacts({
  facts,
  name,
}: {
  facts: DossierFacts;
  name: string;
}) {
  const text = useText();
  const label = "m-0 text-[12px] leading-[18px] text-text-muted";
  return (
    <div data-snapshot-facts="">
      <Card title={text("dossier.snapshot.title")} as="h2" region>
        <div className="flex flex-col divide-y divide-border-subtle text-[14px] leading-[22px] [&>*]:py-3 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
          {facts.requirements.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className={label}>{text("dossier.snapshot.roles")}</p>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {facts.requirements.map((r) => (
                  <li key={r.roleName}>
                    {r.certificates.length > 0
                      ? text("dossier.snapshot.requirements", {
                          role: r.roleName,
                          certificates: r.certificates.join(", "),
                        })
                      : text("dossier.snapshot.requirements.none", {
                          role: r.roleName,
                        })}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {facts.certificates.length === 0 ? (
            <p className="m-0 text-text-secondary">
              {text("dossier.snapshot.none")}
            </p>
          ) : (
            <div className="flex flex-col gap-1">
              <p className={label}>{text("dossier.snapshot.passport")}</p>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {facts.certificates.map((c, index) => (
                  <li key={`${c.name}-${index}`}>
                    {c.validUntil === null
                      ? text("dossier.snapshot.certificate.open", {
                          name: c.name,
                        })
                      : wholeDates(
                          text(
                            c.validThroughJob
                              ? "dossier.snapshot.certificate"
                              : "dossier.snapshot.certificate.expires",
                            { name: c.name, date: formatDay(c.validUntil) },
                          ),
                        )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {facts.intake ? (
            <div className="flex flex-col gap-1">
              <p className={label}>{text("dossier.snapshot.intakeLabel")}</p>
              <IntakeSummary name={name} intake={facts.intake} bare />
            </div>
          ) : (
            <p className="m-0 text-text-secondary">
              {text("dossier.snapshot.intake.none")}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
