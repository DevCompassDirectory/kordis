import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import { IntakeSummary } from "~/modules/dossiers/components/IntakeSummary";
import type { DossierFacts } from "~/modules/dossiers/dossier";

/**
 * Certificaten en intake op het moment van vastleggen (E8 3.8, DATABASE 6.3). From the snapshot: what the
 * roles required, what was in the passport, and the intake. They stay, also after the sharing stopped.
 */
export function SnapshotFacts({ facts, name }: { facts: DossierFacts; name: string }) {
  const text = useText();
  return (
    <section data-snapshot-facts className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.snapshot.title")}</h2>
      <Card>
        <div className="flex flex-col gap-3 text-[14px] leading-[22px]">
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {facts.requirements.map((r) => (
              <li key={r.roleName}>
                {r.certificates.length > 0
                  ? text("dossier.snapshot.requirements", { role: r.roleName, certificates: r.certificates.join(", ") })
                  : text("dossier.snapshot.requirements.none", { role: r.roleName })}
              </li>
            ))}
          </ul>
          {facts.certificates.length === 0 ? (
            <p className="m-0 text-text-secondary">{text("dossier.snapshot.none")}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-text-secondary">
              {facts.certificates.map((c, index) => (
                <li key={`${c.name}-${index}`}>
                  {c.validUntil === null
                    ? text("dossier.snapshot.certificate.open", { name: c.name })
                    : text(c.validThroughJob ? "dossier.snapshot.certificate" : "dossier.snapshot.certificate.expires", { name: c.name, date: formatDay(c.validUntil) })}
                </li>
              ))}
            </ul>
          )}
          {facts.intake ? <IntakeSummary name={name} intake={facts.intake} /> : <p className="m-0 text-text-secondary">{text("dossier.snapshot.intake.none")}</p>}
        </div>
      </Card>
    </section>
  );
}
