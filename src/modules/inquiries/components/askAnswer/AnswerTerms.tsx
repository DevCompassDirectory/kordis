// Je voorwaarden (U.5, D4 4.3): the terms that go with his yes, one set for every shift of the inquiry. A standing
// agreement holds unless he picks other terms for this inquiry (ARCHITECTUUR 3.143). Else a set from Mijn voorwaarden,
// which he can change for this inquiry only. Without any, he fills them in first; they are saved in Mijn voorwaarden too
// (F6), with a name.
import "~/core/i18n/ownTerms";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { TermsForm, TermsSummary } from "~/core/patterns";
import { checkTerms, emptyTerms, fromRow, type TermsErrors } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import { Button, Card, ChoiceGroup, Field, InlineNotice, TextInput } from "~/core/ui";
import type { TermsPick } from "~/modules/inquiries/askAnswer";
import type { Agreement } from "~/modules/inquiries/inquiries";
import type { OwnTermsSet } from "~/modules/passport";

export interface AnswerTermsProps {
  orgName: string;
  agreements: Agreement[];
  ownSets: OwnTermsSet[];
  pick: TermsPick;
  onPick: (pick: TermsPick) => void;
  /** The company already gave akkoord on a shift: the terms hold for the job (D4 4.4). */
  locked: boolean;
  /** The first set: saved in Mijn voorwaarden. Returns false when it did not save. */
  onSaveFirst: (name: string, terms: TermsValues) => Promise<boolean>;
  /** Shown after a first try to send a yes without terms or agreement. */
  error: "terms" | "agreement" | null;
}

export function AnswerTerms({ orgName, agreements, ownSets, pick, onPick, locked, onSaveFirst, error }: AnswerTermsProps) {
  const text = useText();
  return (
    <Card>
      <section data-answer-terms="" aria-labelledby="answer-terms" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="answer-terms" className="m-0 text-[17px] leading-6 font-semibold">
            {text("askAnswer.terms.title")}
          </h2>
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.lead", { orgName })}</p>
        </div>
        {locked && <InlineNotice title={text("askAnswer.terms.locked", { orgName })} />}
        {agreements.length > 0 ? (
          <WithAgreement
            orgName={orgName}
            agreements={agreements}
            ownSets={ownSets}
            pick={pick}
            onPick={onPick}
            locked={locked}
            onSaveFirst={onSaveFirst}
            error={error}
          />
        ) : (
          <OwnTerms orgName={orgName} ownSets={ownSets} pick={pick} onPick={onPick} locked={locked} onSaveFirst={onSaveFirst} error={error} />
        )}
      </section>
    </Card>
  );
}

function OwnTerms({ orgName, ownSets, pick, onPick, locked, onSaveFirst, error }: Omit<AnswerTermsProps, "agreements">) {
  if (ownSets.length > 0) return <Own sets={ownSets} pick={pick} onPick={onPick} locked={locked} orgName={orgName} />;
  return (
    <FirstTerms
      orgName={orgName}
      onSaveFirst={async (name, terms) => {
        const ok = await onSaveFirst(name, terms);
        // The new set is the only one: it goes with this yes.
        if (ok) onPick({ kind: "own", setId: "", name, terms, edited: false });
        return ok;
      }}
      error={error === "terms"}
    />
  );
}

/** A standing agreement holds for these lines: it goes with his yes, or other terms for this inquiry only. */
function WithAgreement(props: AnswerTermsProps) {
  const { orgName, agreements, ownSets, pick, onPick, locked, error } = props;
  const text = useText();
  const [mode, setMode] = useState<"agreement" | "other">(pick.kind === "own" ? "other" : "agreement");
  const shown = pick.kind === "own" ? "other" : pick.kind === "agreement" ? "agreement" : mode;
  const choose = (next: "agreement" | "other") => {
    setMode(next);
    if (next === "agreement") onPick(agreements.length === 1 ? { kind: "agreement", agreementId: agreements[0]!.id } : { kind: "none" });
    else {
      const set = ownSets[0];
      onPick(set ? { kind: "own", setId: set.id, name: set.name, terms: set.terms, edited: false } : { kind: "none" });
    }
  };
  return (
    <div className="flex flex-col gap-4">
      {!locked && (
        <Field label={text("askAnswer.terms.which")}>
          <ChoiceGroup<"agreement" | "other">
            name="answer-terms-which"
            value={shown}
            onChange={choose}
            options={[
              { value: "agreement", label: text("askAnswer.terms.which.agreement") },
              { value: "other", label: text("askAnswer.terms.which.other") },
            ]}
          />
        </Field>
      )}
      {shown === "agreement" ? (
        <Standing agreements={agreements} pick={pick} onPick={onPick} locked={locked} error={error === "agreement"} />
      ) : (
        <div data-terms-other="" className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.other.note", { orgName })}</p>
          <OwnTerms {...props} />
        </div>
      )}
    </div>
  );
}

function Standing({
  agreements,
  pick,
  onPick,
  locked,
  error,
}: {
  agreements: Agreement[];
  pick: TermsPick;
  onPick: (pick: TermsPick) => void;
  locked: boolean;
  error: boolean;
}) {
  const text = useText();
  const chosen = pick.kind === "agreement" ? agreements.find((a) => a.id === pick.agreementId) : agreements.length === 1 ? agreements[0] : undefined;
  return (
    <div className="flex flex-col gap-3">
      {agreements.length > 1 && !locked && (
        <Field label={text("askAnswer.terms.standing.choose")} error={error && !chosen ? text("askAnswer.error.agreement") : undefined}>
          <ChoiceGroup
            name="answer-agreement"
            value={pick.kind === "agreement" ? pick.agreementId : null}
            onChange={(agreementId) => onPick({ kind: "agreement", agreementId })}
            options={agreements.map((a) => ({ value: a.id, label: a.name }))}
          />
        </Field>
      )}
      {chosen && (
        <>
          <p className="m-0 text-[15px] leading-6 font-medium">{text("askAnswer.terms.standing", { name: chosen.name })}</p>
          {chosen.terms && <TermsSummary terms={fromRow(chosen.terms)} heading={false} />}
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.standing.note")}</p>
        </>
      )}
    </div>
  );
}

function Own({
  sets,
  pick,
  onPick,
  locked,
  orgName,
}: {
  sets: OwnTermsSet[];
  pick: TermsPick;
  onPick: (pick: TermsPick) => void;
  locked: boolean;
  orgName: string;
}) {
  const text = useText();
  const [editing, setEditing] = useState<TermsValues | null>(null);
  const [errors, setErrors] = useState<TermsErrors | undefined>(undefined);
  const current = pick.kind === "own" ? pick : null;
  const set = sets.find((s) => s.id === current?.setId) ?? sets[0]!;
  const terms = current?.terms ?? set.terms;
  const choose = (s: OwnTermsSet) => onPick({ kind: "own", setId: s.id, name: s.name, terms: s.terms, edited: false });

  if (editing) {
    return (
      <div data-terms-edit="" className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.context", { orgName })}</p>
        <TermsForm value={editing} onChange={setEditing} context="job" intro={false} errors={errors} />
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.edit.note")}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            onClick={() => {
              const found = checkTerms(editing, "job");
              if (Object.keys(found).length > 0) return setErrors(found);
              onPick({ kind: "own", setId: set.id, name: set.name, terms: editing, edited: true });
              setEditing(null);
              setErrors(undefined);
            }}
          >
            {text("askAnswer.terms.use")}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setEditing(null);
              setErrors(undefined);
            }}
          >
            {text("askAnswer.terms.cancel")}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {sets.length > 1 && !locked && (
        <Field label={text("askAnswer.terms.own.choose")}>
          <ChoiceGroup
            name="answer-own-terms"
            value={set.id}
            onChange={(id) => choose(sets.find((s) => s.id === id)!)}
            options={sets.map((s) => ({ value: s.id, label: s.name }))}
          />
        </Field>
      )}
      <p className="m-0 text-[15px] leading-6 font-medium">
        {current?.edited ? text("askAnswer.terms.edited") : text("askAnswer.terms.own", { name: set.name })}
      </p>
      <TermsSummary terms={terms} heading={false} />
      {!locked && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setEditing(terms)}>{text("askAnswer.terms.edit")}</Button>
          {current?.edited && (
            <Button variant="ghost" onClick={() => choose(set)}>
              {text("askAnswer.terms.reset", { name: set.name })}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function FirstTerms({ orgName, onSaveFirst, error }: { orgName: string; onSaveFirst: AnswerTermsProps["onSaveFirst"]; error: boolean }) {
  const text = useText();
  const [name, setName] = useState("");
  const [terms, setTerms] = useState<TermsValues>(emptyTerms);
  const [errors, setErrors] = useState<TermsErrors | undefined>(undefined);
  const [nameError, setNameError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div data-terms-first="" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="m-0 text-[15px] leading-6 font-medium">{text("askAnswer.terms.none.title")}</p>
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.none.body", { orgName })}</p>
      </div>
      {error && <InlineNotice variant="alert" title={text("askAnswer.error.terms")} />}
      <Field label={text("ownTerms.set.name")} hint={text("ownTerms.set.name.hint")} error={nameError ? text("ownTerms.set.name.error") : undefined}>
        <TextInput name="answer-terms-name" value={name} onChange={setName} />
      </Field>
      <TermsForm value={terms} onChange={setTerms} context="own_terms" intro={false} errors={errors} />
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("askAnswer.terms.none.saved")}</p>
      {failed && <InlineNotice variant="alert" title={text("common.error.generic")} />}
      <div>
        <Button
          variant="primary"
          loading={busy}
          onClick={async () => {
            const found = checkTerms(terms, "own_terms");
            const noName = name.trim() === "";
            setNameError(noName);
            if (noName || Object.keys(found).length > 0) return setErrors(found);
            setErrors(undefined);
            setBusy(true);
            const ok = await onSaveFirst(name.trim(), terms);
            setBusy(false);
            setFailed(!ok);
          }}
        >
          {text("askAnswer.terms.none.submit")}
        </Button>
      </div>
    </div>
  );
}
