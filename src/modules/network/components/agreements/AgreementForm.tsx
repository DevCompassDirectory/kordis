// Afspraak invullen, Iets anders voorstellen and Vervangen (E12 4, F9 4, ARCHITECTUUR 3.66). One form:
// the name, the day it starts and the terms, with TermsForm. A counter starts from what lies on the table
// and keeps the name; Kordis fills in nothing. The company side picks the roles it holds for; none is every role
// (ARCHITECTUUR 3.143).
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { learnTitle } from "~/core/content/learnIndex";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { checkTerms, emptyTerms, TermsForm } from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { href } from "~/core/routing/paths";
import {
  Button,
  Checkbox,
  DateInput,
  Field,
  InlineNotice,
  Textarea,
  TextInput,
} from "~/core/ui";
import { fetchPresumption } from "~/modules/passport";

export interface AgreementDraft {
  name: string;
  effectiveFrom: string | null;
  terms: TermsValues;
  note: string;
  /** The work roles it holds for; empty is every role. Only with roles given. */
  workRoleIds: string[];
}

export function AgreementForm({
  mode,
  start,
  otherName,
  intro,
  roles,
  onSubmit,
  onCancel,
}: {
  mode: "new" | "counter";
  start?: Partial<AgreementDraft>;
  /** Who gets it: in the words above the form and at the note. */
  otherName: string;
  /** The words of the company above a new agreement (agreement.form.company). */
  intro?: string;
  /** The work roles of the company: shown only on the company side. */
  roles?: Array<{ id: string; name: string }>;
  onSubmit: (draft: AgreementDraft) => Promise<string | null>;
  onCancel: () => void;
}) {
  const text = useText();
  const day = today();
  const presumption = useQuery({
    queryKey: ["presumption", day],
    queryFn: () => fetchPresumption(day),
    staleTime: 60 * 60 * 1000,
  });
  const [draft, setDraft] = useState<AgreementDraft>({
    name: start?.name ?? "",
    effectiveFrom: start?.effectiveFrom ?? null,
    terms: start?.terms ?? emptyTerms(),
    note: "",
    workRoleIds: start?.workRoleIds ?? [],
  });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const context =
    mode === "counter" ? "counter_proposal" : "standing_agreement";

  const nameError =
    tried && mode === "new" && draft.name.trim() === ""
      ? text("agreement.name.error")
      : undefined;
  const dateError =
    tried &&
    (mode === "new"
      ? draft.effectiveFrom === null || draft.effectiveFrom < day
      : draft.effectiveFrom !== null &&
        draft.effectiveFrom < day &&
        draft.effectiveFrom !== start?.effectiveFrom)
      ? text("agreement.effectiveFrom.error")
      : undefined;
  const termsErrors = tried
    ? checkTerms(draft.terms, "standing_agreement")
    : {};

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    setFailed(null);
    const nameBad = mode === "new" && draft.name.trim() === "";
    const dateBad =
      mode === "new"
        ? draft.effectiveFrom === null || draft.effectiveFrom < day
        : false;
    if (
      nameBad ||
      dateBad ||
      Object.keys(checkTerms(draft.terms, "standing_agreement")).length > 0
    )
      return;
    setBusy(true);
    const problem = await onSubmit({
      ...draft,
      name: draft.name.trim(),
      note: draft.note.trim(),
    });
    setBusy(false);
    setFailed(problem);
  }

  return (
    <form
      noValidate
      data-form="agreement"
      className="flex flex-col gap-5"
      onSubmit={(event) => void submit(event)}
    >
      {intro && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {intro}
        </p>
      )}
      <div className="grid max-w-[560px] gap-4 sm:grid-cols-2">
        <Field
          label={text("agreement.name")}
          hint={text("agreement.name.hint")}
          error={nameError}
        >
          <TextInput
            name="agreement-name"
            value={draft.name}
            onChange={(name) => setDraft({ ...draft, name })}
          />
        </Field>
        <Field label={text("agreement.effectiveFrom")} error={dateError}>
          <DateInput
            name="agreement-effective-from"
            value={draft.effectiveFrom}
            min={day}
            onChange={(effectiveFrom) => setDraft({ ...draft, effectiveFrom })}
          />
        </Field>
      </div>
      {roles && roles.length > 0 && (
        <fieldset data-agreement-roles="" className="m-0 flex max-w-[560px] flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-[13px] leading-5 font-medium text-text-primary">{text("agreement.roles")}</legend>
          <p className="m-0 mb-1 text-[13px] leading-5 text-text-secondary">{text("agreement.roles.hint")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {roles.map((role) => (
              <Checkbox
                key={role.id}
                name={`agreement-role-${role.id}`}
                checked={draft.workRoleIds.includes(role.id)}
                onChange={(on) =>
                  setDraft({
                    ...draft,
                    workRoleIds: on ? [...draft.workRoleIds, role.id] : draft.workRoleIds.filter((id) => id !== role.id),
                  })
                }
              >
                {role.name}
              </Checkbox>
            ))}
          </div>
        </fieldset>
      )}
      <TermsForm
        value={draft.terms}
        onChange={(terms) => setDraft({ ...draft, terms })}
        context={context}
        // A block has one intro (redesign rule 11): with the words of the company above, TermsForm leaves out its own.
        intro={!intro}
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
      <div className="max-w-[560px]">
        <Field label={text("agreement.note", { name: otherName })} optional>
          <Textarea
            name="agreement-note"
            value={draft.note}
            onChange={(note) => setDraft({ ...draft, note })}
            rows={3}
          />
        </Field>
      </div>
      {failed && <InlineNotice variant="alert" title={failed} />}
      <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-5">
        <Button type="submit" variant="primary" loading={busy}>
          {text("agreement.propose")}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {text("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
