// One line of an inquiry at the zzp'er (D4 3, F8 3): the project, the role, the days, the agreement and his
// answer. Kan ik niet is as large as Kan ik: saying no is ordinary (D4 8). In the app the line also says
// what clashes in his own diary; that stays on his screen (answer.agenda.note).
import { formatDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import {
  TermsForm,
  TermsSummary,
  checkTerms,
  emptyTerms,
} from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { daysBetween, inquiryAnswerState } from "~/core/status/inquiry";
import {
  Button,
  Checkbox,
  ChoiceGroup,
  Disclosure,
  Field,
  InlineNotice,
  Select,
  Textarea,
} from "~/core/ui";
import {
  type Answer,
  type MyItem,
  type Reply,
  type ReplyError,
} from "~/modules/inquiries/inquiries";

const errorKey: Record<ReplyError, TextKey> = {
  days: "answer.error.days",
  agreement: "answer.error.agreement",
  terms: "answer.error.terms",
};

export function AnswerLine({
  item,
  reply,
  onChange,
  editable,
  closed,
  orgName,
  sameDay,
  error,
  tried,
}: {
  item: MyItem;
  reply: Reply;
  onChange: (reply: Reply) => void;
  /** He may answer: signed in as the person it went to, the inquiry runs and the line has no outcome. */
  editable: boolean;
  closed: boolean;
  orgName: string;
  /** He says yes on another line of this inquiry on the same days (F8 5). */
  sameDay: boolean;
  error: ReplyError | undefined;
  tried: boolean;
}) {
  const text = useText();
  const state = inquiryAnswerState(item.response);
  const where = [
    item.place,
    item.countryCode !== "NL"
      ? text(`common.country.${item.countryCode.toLowerCase()}` as TextKey)
      : null,
  ]
    .filter(Boolean)
    .join(", ");
  const yes = reply.answer === "yes" || reply.answer === "partly";
  const agreement =
    item.agreements.find((a) => a.id === reply.agreementId) ??
    (item.agreements.length === 1 ? item.agreements[0] : undefined);
  const set = (patch: Partial<Reply>) => onChange({ ...reply, ...patch });

  let outcome = null;
  if (state === "assigned" && item.response?.bookingId) {
    outcome = (
      <div className="flex flex-col items-start gap-2">
        <InlineNotice title={text("answer.assigned")} />
        <Button href={href("job", { id: item.response.bookingId })}>
          {text("answer.toJob")}
        </Button>
      </div>
    );
  } else if (state === "not_this_time")
    outcome = <InlineNotice title={text("answer.notThisTime")} />;
  else if (state === "lapsed")
    outcome = (
      <InlineNotice
        title={text("answer.lapsed", {
          date: formatDay(item.response!.validUntil!),
        })}
      />
    );
  else if (closed) outcome = <InlineNotice title={text("answer.closed")} />;

  return (
    <li
      data-line={item.id}
      data-state={state}
      className="flex flex-col gap-3 border-t border-border-subtle py-4 first:border-t-0"
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-[16px] leading-6 font-semibold">
          {item.projectName}
        </span>
        <span className="text-[14px] leading-[21px] text-text-secondary">
          {[item.roleName, where].filter(Boolean).join(" · ")}
        </span>
        <span className="text-[14px] leading-[21px]">
          {text("common.period", {
            from: formatDay(item.startsOn),
            to: formatDay(item.endsOn),
          })}
        </span>
      </div>

      {item.agenda && (
        <div
          data-agenda=""
          className="flex flex-col gap-0.5 text-[13px] leading-5 text-text-secondary"
        >
          {item.agenda.jobs.length === 0 &&
            !item.agenda.block &&
            item.agenda.holds.length === 0 && (
              <span>{text("answer.agenda.free")}</span>
            )}
          {item.agenda.jobs.map((org) => (
            <span key={`job-${org}`}>
              {text("answer.agenda.job", { orgName: org })}
            </span>
          ))}
          {item.agenda.block && <span>{text("answer.agenda.block")}</span>}
          {item.agenda.holds.map((org) => (
            <span key={`hold-${org}`}>
              {text("answer.agenda.hold", { orgName: org })}
            </span>
          ))}
        </div>
      )}

      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
        {agreement
          ? text("answer.line.terms", { name: agreement.name })
          : item.agreements.length > 1
            ? ""
            : text("answer.line.noTerms")}
      </p>

      {outcome}
      {!outcome && !editable && item.response && (
        <p className="m-0 text-[14px] leading-[21px]">
          {item.response.answer === "partly"
            ? `${text("answer.partly")}: ${(item.response.days ?? []).map(formatDay).join(", ")}`
            : text(item.response.answer === "yes" ? "answer.yes" : "answer.no")}
        </p>
      )}

      {editable && (
        <div className="flex flex-col gap-3">
          <ChoiceGroup<Answer>
            name={`answer-${item.id}`}
            value={reply.answer}
            onChange={(answer) => set({ answer })}
            options={[
              { value: "yes", label: text("answer.yes") },
              { value: "partly", label: text("answer.partly") },
              { value: "no", label: text("answer.no") },
            ]}
          />
          {reply.answer === "partly" && (
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-1 p-0 text-[13px] leading-5 font-medium">
                {text("answer.partly.days")}
              </legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {daysBetween(item.startsOn, item.endsOn).map((day) => (
                  <Checkbox
                    key={day}
                    name={`${item.id}-${day}`}
                    checked={reply.days.includes(day)}
                    onChange={(on) =>
                      set({
                        days: on
                          ? [...reply.days, day]
                          : reply.days.filter((d) => d !== day),
                      })
                    }
                  >
                    {formatDay(day)}
                  </Checkbox>
                ))}
              </div>
            </fieldset>
          )}
          {yes && item.agreements.length > 1 && !reply.terms && (
            <Field label={text("answer.line.chooseTerms")}>
              <Select
                name={`${item.id}-agreement`}
                value={reply.agreementId}
                onChange={(agreementId) => set({ agreementId })}
                options={item.agreements.map((a) => ({
                  value: a.id,
                  label: a.name,
                }))}
              />
            </Field>
          )}
          {yes && sameDay && (
            <InlineNotice title={text("answer.sameDay", { orgName })} />
          )}
          {error && (
            <p role="alert" className="m-0 text-[13px] leading-5 text-alert-fg">
              {text(errorKey[error])}
            </p>
          )}
          <Field label={text("answer.remark")} optional>
            <Textarea
              name={`${item.id}-note`}
              value={reply.note}
              onChange={(note) => set({ note })}
              rows={2}
            />
          </Field>
          {yes &&
            (reply.terms ? (
              <div className="flex flex-col gap-3 rounded-md border border-border-subtle px-4 py-3">
                <TermsForm
                  value={reply.terms}
                  onChange={(terms) => set({ terms })}
                  context="job"
                  errors={tried ? checkTerms(reply.terms, "job") : undefined}
                />
                <Field label={text("answer.termsNote")} optional>
                  <Textarea
                    name={`${item.id}-terms-note`}
                    value={reply.termsNote}
                    onChange={(termsNote) => set({ termsNote })}
                    rows={2}
                  />
                </Field>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => set({ terms: null, termsNote: "" })}
                  >
                    {text("answer.removeTerms")}
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => set({ terms: emptyTerms() })}
                >
                  {item.agreements.length > 0
                    ? text("answer.otherTerms")
                    : text("answer.sendTerms")}
                </Button>
              </div>
            ))}
        </div>
      )}
      {!editable && item.response?.note && (
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {item.response.note}
        </p>
      )}
      {!editable && item.response?.proposedTerms && (
        <Disclosure summary={text("answer.otherTerms")}>
          <TermsSummary
            terms={item.response.proposedTerms}
            origin={{ kind: "job" }}
            heading={false}
          />
        </Disclosure>
      )}
    </li>
  );
}
