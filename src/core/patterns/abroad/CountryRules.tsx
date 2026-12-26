// Wat er voor een land geldt (E4.3 3, D2 5, DOSSIER 9): each rule with who arranges it, the term, and the
// source with the day Kordis last checked it. A rule we did not confirm says Zelf nagaan, with the host of
// its source: never an obligation and never an exemption. Read only; the page puts its actions beside it.
import "~/core/i18n/abroad";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  type CountryOverview,
  type CountryRule,
  authorityOf,
} from "~/core/status/abroad";
import { SourceNote } from "~/core/patterns/evidence/SourceNote";
import { Card, InlineNotice } from "~/core/ui";

export interface CountryRulesProps {
  overview: CountryOverview;
  /** Whose side reads it: the company sees Regelen jullie, the zzp'er the name of the company. */
  side: "company" | "worker";
  orgName?: string;
}

export function countryLabel(
  text: ReturnType<typeof useText>,
  code: string,
): string {
  return text(
    `common.country.${code.toLowerCase()}` as Parameters<typeof text>[0],
  );
}

export function CountryRules({ overview, side, orgName }: CountryRulesProps) {
  const text = useText();
  const country = countryLabel(text, overview.code);
  if (!overview.known) {
    return (
      <InlineNotice
        variant="neutral"
        title={text("abroad.unknown.title", { country })}
        body={text("abroad.unknown.body")}
      />
    );
  }
  return (
    <div data-country-rules={overview.code}>
      <Card title={text("abroad.rules.title", { country })}>
        <div className="flex flex-col gap-4">
          {overview.checkedAt && (
            <p className="m-0 text-[13px] text-text-secondary">
              {text("abroad.checked", {
                country,
                date: formatDay(overview.checkedAt),
              })}
            </p>
          )}
          {overview.changed.length > 0 && (
            <InlineNotice
              variant="neutral"
              title={text("abroad.changed", {
                country,
                what: overview.changed.join(", "),
              })}
            />
          )}
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {overview.rules.map((rule) => (
              <RuleRow
                key={rule.id}
                rule={rule}
                side={side}
                orgName={orgName}
              />
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}

function RuleRow({
  rule,
  side,
  orgName,
}: {
  rule: CountryRule;
  side: "company" | "worker";
  orgName?: string;
}) {
  const text = useText();
  const who =
    rule.responsible === "worker"
      ? side === "worker"
        ? text("job.abroad.yours")
        : text("abroad.rule.who.worker")
      : side === "worker"
        ? text("job.abroad.theirs", { orgName: orgName ?? "" })
        : text("abroad.rule.who.company");
  const facts = [
    who,
    rule.daysBefore
      ? text("abroad.rule.before", { days: rule.daysBefore })
      : null,
    rule.createsItem ? null : text("abroad.rule.notItem"),
    rule.certainty === "self_check" ? text("status.foreign.self_check") : null,
  ].filter(Boolean);
  return (
    <li
      data-rule={rule.key}
      data-certainty={rule.certainty}
      className="flex flex-col gap-1.5 border-b border-border-subtle pb-4 last:border-b-0 last:pb-0"
    >
      <p className="m-0 text-[15px] font-medium">{rule.name}</p>
      <p className="m-0 text-[13px] text-text-secondary">{facts.join(" · ")}</p>
      <p className="m-0 text-[14px] leading-6">{rule.description}</p>
      {rule.certainty === "self_check" && (
        <p className="m-0 text-[14px] leading-6">
          {text("abroad.rule.selfCheck", {
            authority: authorityOf(rule.sourceUrl),
          })}
        </p>
      )}
      {rule.portalUrl && (
        <p className="m-0 text-[14px]">
          <a href={rule.portalUrl} target="_blank" rel="noreferrer">
            {text("abroad.rule.portal")}
          </a>
        </p>
      )}
      <SourceNote
        source={{
          note: rule.sourceNote,
          version: rule.version,
          lastCheckedAt: rule.lastCheckedAt,
          url: rule.sourceUrl,
        }}
        report={{
          kind: "country_rule",
          ruleId: rule.id,
          name: rule.name,
          version: rule.version,
        }}
      />
    </li>
  );
}
