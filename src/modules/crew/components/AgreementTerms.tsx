// What an agreement holds (J10 5): the period, per role the name, the required certificates and the price, the
// surcharges for all roles and the note. Only owner and planner on either side get here (crew_agreement_detail).
import "~/core/i18n/crew";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DefinitionRow } from "~/core/ui";
import {
  type AgreementDetail,
  rateText,
  surchargeKinds,
  surchargeText,
} from "~/modules/crew/crewAgreements";
import { CertificateNames } from "./CertificateNames";

export function AgreementTerms({
  agreement: a,
}: {
  agreement: AgreementDetail;
}) {
  const text = useText();
  const surcharges = surchargeKinds.flatMap((kind) => {
    const value = surchargeText(a.surcharges[kind], text);
    return value ? [{ kind, value }] : [];
  });
  return (
    <div data-agreement-terms="" className="flex flex-col gap-5">
      <dl className="m-0">
        <DefinitionRow label={text("crewAgreements.period")}>
          {text("common.period", {
            from: formatDay(a.validFrom),
            to: formatDay(a.lastDay),
          })}
        </DefinitionRow>
      </dl>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-[14px] leading-5 font-semibold">
          {text("crewAgreements.rates.title")}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {a.rates.map((rate) => (
            <li
              key={rate.workRoleId}
              data-rate={rate.workRoleId}
              className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-b-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[14px] leading-5 font-medium">
                  {rate.name}
                </span>
                <span className="text-[14px] leading-5 tabular-nums">
                  {rateText(rate, text)}
                </span>
              </div>
              <CertificateNames certificates={rate.certificates} />
              {rate.archived && (
                <p className="m-0 text-[13px] leading-5 text-text-muted">
                  {text("crewAgreements.rates.archived")}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("crewAgreements.rates.empty")}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-[14px] leading-5 font-semibold">
          {text("terms.surcharge.title")}
        </h3>
        {surcharges.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("crewAgreements.surcharges.none")}
          </p>
        ) : (
          <>
            <dl className="m-0">
              {surcharges.map((s) => (
                <DefinitionRow
                  key={s.kind}
                  label={text(`terms.surcharge.${s.kind}`)}
                >
                  {s.value}
                </DefinitionRow>
              ))}
            </dl>
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("crewAgreements.surcharges.all")}
            </p>
          </>
        )}
      </section>

      {a.note && (
        <section className="flex flex-col gap-1">
          <h3 className="m-0 text-[14px] leading-5 font-semibold">
            {text("crewAgreements.note.title")}
          </h3>
          <p className="m-0 whitespace-pre-line text-[14px] leading-[22px] text-text-secondary">
            {a.note}
          </p>
        </section>
      )}
    </div>
  );
}
