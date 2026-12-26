// The two questions of a chain on E6 (DOSSIER 7, E6 8, FLOWS KE-5 4, ARCHITECTUUR 3.77): who signs the
// agreement, and under whose leiding en toezicht the person works. When an answer points at the company above,
// the notice of DOSSIER 7.4 with its source and the three other ways. Kordis blocks nothing and says not which.
// Under a crew request (J12 8, ARCHITECTUUR 3.109) the supplier contracts himself: only leiding en toezicht is asked,
// with a line on how to only bring someone in instead.
import { useText } from "~/core/i18n/useText";
import { SourceNote } from "~/core/patterns";
import type { SourceRef } from "~/core/patterns/types";
import { Card, ChoiceGroup, Field, InlineNotice } from "~/core/ui";
import type {
  ChainAnswers,
  CheckAnswer,
  LendingStatus,
  Supervision,
} from "~/modules/projects/chain";
import { pointsAtClient } from "~/modules/projects/chain";

/** The source of DOSSIER 7.4, checked on 19-12-2026 (DOSSIER 0.3). */
export const lendingSource = (note: string): SourceRef => ({
  note,
  version: "2027.1",
  lastCheckedAt: "2026-12-19",
  url: "https://ondernemersplein.overheid.nl/wetswijzigingen/uitzendbureaus-moeten-gecertificeerd-zijn/",
});

export function ChainQuestions({
  answers,
  onChange,
  name,
  orgName,
  lendingStatus,
  error,
  supervisionOnly = false,
}: {
  answers: ChainAnswers;
  onChange: (next: ChainAnswers) => void;
  /** The person taken along, or "deze persoon" while nobody is chosen. */
  name: string;
  orgName: string;
  lendingStatus: LendingStatus;
  error?: string;
  /** Under a crew request: the first question is not asked, he contracts himself (answers.contract is self). */
  supervisionOnly?: boolean;
}) {
  const text = useText();
  const values = { name, orgName };
  const check = (key: "morning" | "report", value: CheckAnswer) =>
    onChange({ ...answers, checks: { ...answers.checks, [key]: value } });
  return (
    <section data-chain-questions className="flex flex-col gap-4">
      <Card>
        <div className="flex flex-col gap-5">
          {supervisionOnly ? (
            <p
              data-chain-contract="self"
              className="m-0 text-[14px] leading-[22px] text-text-secondary"
            >
              {text("hire.crewRequest.contract", values)}
            </p>
          ) : (
            <Field
              label={text("hire.chain.q1", values)}
              error={answers.contract === null ? error : undefined}
            >
              <ChoiceGroup<"self" | "direct">
                name="chain-contract"
                value={answers.contract}
                onChange={(contract) => onChange({ ...answers, contract })}
                options={[
                  { value: "self", label: text("hire.chain.q1.self", values) },
                  {
                    value: "direct",
                    label: text("hire.chain.q1.direct", values),
                  },
                ]}
              />
            </Field>
          )}
          {!supervisionOnly && answers.contract === "direct" && (
            <InlineNotice
              title={text("hire.chain.direct.title", values)}
              body={text("hire.chain.direct.body", values)}
            />
          )}
          {answers.contract === "self" && (
            <Field
              label={text("hire.chain.q2", values)}
              error={answers.supervision === null ? error : undefined}
            >
              <ChoiceGroup<Supervision>
                name="chain-supervision"
                value={answers.supervision}
                onChange={(supervision) =>
                  onChange({ ...answers, supervision })
                }
                options={[
                  { value: "own", label: text("hire.chain.q2.own", values) },
                  {
                    value: "end_client",
                    label: text("hire.chain.q2.client", values),
                  },
                  {
                    value: "varies",
                    label: text("hire.chain.q2.varies", values),
                  },
                ]}
              />
            </Field>
          )}
          {answers.contract === "self" && answers.supervision === "varies" && (
            <div className="flex flex-col gap-4">
              {(["morning", "report"] as const).map((key) => (
                <Field
                  key={key}
                  label={text(`hire.chain.check.${key}`)}
                  error={answers.checks[key] === null ? error : undefined}
                >
                  <ChoiceGroup<CheckAnswer>
                    name={`chain-check-${key}`}
                    value={answers.checks[key]}
                    onChange={(value) => check(key, value)}
                    options={[
                      { value: "own", label: text("hire.chain.check.me") },
                      {
                        value: "end_client",
                        label: text("hire.chain.check.client", values),
                      },
                    ]}
                  />
                </Field>
              ))}
            </div>
          )}
        </div>
      </Card>
      {answers.contract === "self" && pointsAtClient(answers) && (
        <div data-chain-notice className="flex flex-col gap-3">
          <InlineNotice
            title={text("hire.chain.notice.title")}
            body={[
              text("hire.chain.notice.text"),
              lendingStatus === "none"
                ? text("hire.chain.notice.none")
                : text("hire.chain.notice.status", {
                    status: text(`hire.chain.lending.${lendingStatus}`),
                  }),
              text("hire.chain.notice.body"),
            ].join(" ")}
          />
          <div className="flex flex-col gap-1">
            <p className="m-0 text-[14px] leading-[22px] font-medium">
              {text("hire.chain.ways")}
            </p>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px] leading-[22px]">
              <li>{text("hire.chain.way.1")}</li>
              <li>{text("hire.chain.way.2", values)}</li>
              <li>{text("hire.chain.way.3")}</li>
            </ul>
          </div>
          <SourceNote source={lendingSource(text("hire.chain.source"))} />
        </div>
      )}
    </section>
  );
}
