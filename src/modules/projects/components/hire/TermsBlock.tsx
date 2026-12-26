// Blok 3 De afspraken (E6 3): the standing agreement when there is one, with its name; with more the
// planner chooses. Otherwise the form, empty: what they agreed, on the phone for instance. Other terms for
// this job than the standing agreement can, with a note. Kordis suggests no price (E6 8).
import { useQuery } from "@tanstack/react-query";
import { learnTitle } from "~/core/content/learnIndex";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  emptyTerms,
  TermsForm,
  TermsSummary,
  type TermsErrors,
} from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { href } from "~/core/routing/paths";
import {
  Card,
  Checkbox,
  Field,
  InlineNotice,
  Select,
  Textarea,
} from "~/core/ui";
import type { CandidateAgreement } from "~/modules/projects/hire";
import { fetchPresumption } from "~/modules/passport";

export function TermsBlock({
  agreements,
  agreementId,
  onAgreement,
  deviate,
  onDeviate,
  terms,
  onTerms,
  note,
  onNote,
  name,
  termsErrors,
  termsError,
  noteError,
}: {
  agreements: CandidateAgreement[];
  agreementId: string | null;
  onAgreement: (id: string | null) => void;
  deviate: boolean;
  onDeviate: (on: boolean, start: TermsValues) => void;
  terms: TermsValues;
  onTerms: (terms: TermsValues) => void;
  note: string;
  onNote: (note: string) => void;
  /** The person, or the address. */
  name: string;
  termsErrors: TermsErrors;
  termsError?: string;
  noteError?: string;
}) {
  const text = useText();
  const day = today();
  const presumption = useQuery({
    queryKey: ["presumption", day],
    queryFn: () => fetchPresumption(day),
    staleTime: 60 * 60 * 1000,
  });
  const agreement = agreements.find((a) => a.id === agreementId) ?? null;
  const form = agreement === null || deviate;

  return (
    <Card title={text("hire.terms.title")}>
      <div data-block="terms" className="flex flex-col gap-5">
        {agreements.length > 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={text("hire.terms.choose")}>
              <Select
                name="hire-agreement"
                value={agreementId}
                onChange={(id) => onAgreement(id)}
                options={agreements.map((a) => ({
                  value: a.id,
                  label: a.name,
                }))}
              />
            </Field>
          </div>
        )}
        {agreement && (
          <div data-agreement={agreement.id} className="flex flex-col gap-3">
            <p className="m-0 text-[14px] leading-[22px] font-medium">
              {text("hire.terms.standing", { name: agreement.name })}
            </p>
            {agreement.terms ? (
              !deviate && (
                <TermsSummary terms={agreement.terms} density="headline" />
              )
            ) : (
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("hire.terms.hidden")}
              </p>
            )}
            <Checkbox
              name="hire-deviate"
              checked={deviate}
              onChange={(on) => onDeviate(on, agreement.terms ?? emptyTerms())}
            >
              {text("hire.terms.deviate")}
            </Checkbox>
          </div>
        )}
        {form && (
          <>
            {/* One intro for the block: this one, so the form does not say it again (rule 11). Without a name
                yet, the sentence does not start with an empty name. */}
            {agreement === null && (
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {name
                  ? text("hire.terms.spoken", { name })
                  : text("hire.terms.spoken.someone")}
              </p>
            )}
            <TermsForm
              value={terms}
              onChange={onTerms}
              context="job"
              intro={agreement !== null}
              errors={termsErrors}
              presumption={presumption.data}
              presumptionMore={
                learnTitle("rechtsvermoeden") ? (
                  <a
                    href={href("blogPost", { slug: "rechtsvermoeden" })}
                    target="_blank"
                    rel="noopener"
                    className="underline underline-offset-2"
                  >
                    {text("terms.presumption.more")}
                  </a>
                ) : undefined
              }
            />
            {termsError && <InlineNotice variant="alert" title={termsError} />}
            {agreement && (
              <Field
                label={text("hire.terms.deviate.note")}
                hint={text("hire.terms.deviate.hint")}
                error={noteError}
              >
                <Textarea
                  name="hire-deviate-note"
                  value={note}
                  onChange={onNote}
                  rows={3}
                />
              </Field>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
