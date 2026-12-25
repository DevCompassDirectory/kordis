// Blok 1 Wie (E6 3): a search over the own network, or an e-mail address of someone who is not in it.
// There is no search over all users of Kordis (E6 8). After choosing: the card of the person, and when he
// shares his passport whether his intake holds.
import { useState } from "react";
import { formatDay, formatList, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card, Field, InlineNotice, TextInput } from "~/core/ui";
import { agreementsFor, type Candidate, isEmail, overlaps, type Who } from "~/modules/projects/hire";

export function WhoBlock({
  candidates,
  who,
  onChange,
  startsOn,
  endsOn,
  error,
}: {
  candidates: Candidate[];
  who: Who | null;
  onChange: (who: Who | null) => void;
  startsOn: string | null;
  endsOn: string | null;
  error?: string;
}) {
  const text = useText();
  const [query, setQuery] = useState("");
  const chosen = who?.kind === "connection" ? (candidates.find((c) => c.connectionId === who.connectionId) ?? null) : null;

  if (who) {
    return (
      <Card title={text("hire.who.title")} action={<Button variant="ghost" onClick={() => onChange(null)}>{text("hire.who.change")}</Button>}>
        <div data-who={who.kind} className="flex flex-col gap-3">
          {chosen ? (
            <ChosenCandidate candidate={chosen} startsOn={startsOn} endsOn={endsOn} />
          ) : who.kind === "email" ? (
            <>
              <p className="m-0 text-[15px] leading-6 font-medium">{who.email}</p>
              <div className="max-w-[360px]">
                <Field label={text("hire.who.name")} optional>
                  <TextInput name="hire-name" value={who.name} onChange={(name) => onChange({ ...who, name })} />
                </Field>
              </div>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("hire.who.noAccount", { email: who.email })}</p>
            </>
          ) : null}
          {error && <InlineNotice variant="alert" title={error} />}
        </div>
      </Card>
    );
  }

  const q = query.trim().toLowerCase();
  const matches = q === "" ? candidates : candidates.filter((c) => [c.personName, c.businessName, c.email].some((v) => v?.toLowerCase().includes(q)));
  const known = candidates.find((c) => c.email?.toLowerCase() === q);
  return (
    <Card title={text("hire.who.title")}>
      <div data-who="search" className="flex flex-col gap-3">
        <div className="max-w-[480px]">
          <Field label={text("hire.who.search")} hint={text("hire.who.searchNote")} error={error}>
            <TextInput name="hire-search" value={query} onChange={setQuery} autoComplete="off" />
          </Field>
        </div>
        {matches.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {matches.slice(0, 8).map((c) => (
              <li key={c.connectionId}>
                <button
                  type="button"
                  data-candidate={c.connectionId}
                  onClick={() => onChange({ kind: "connection", connectionId: c.connectionId })}
                  className="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-md border border-border-default bg-surface-raised px-4 py-2.5 text-left hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span className="text-[14px] leading-5 font-medium">{c.personName}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">{[c.businessName, c.email].filter(Boolean).join(" · ")}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {q !== "" && matches.length === 0 && !isEmail(q) && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("hire.who.none")}</p>}
        {isEmail(q) && !known && (
          <div>
            <Button variant="secondary" onClick={() => onChange({ kind: "email", email: q, name: "" })}>
              {text("hire.who.new", { email: q })}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function ChosenCandidate({ candidate, startsOn, endsOn }: { candidate: Candidate; startsOn: string | null; endsOn: string | null }) {
  const text = useText();
  const intakeValid = candidate.intakeValidUntil !== null && candidate.intakeValidUntil >= today();
  return (
    <div data-candidate-chosen={candidate.connectionId} className="flex flex-col gap-2">
      <div>
        <p className="m-0 text-[15px] leading-6 font-medium">{candidate.personName}</p>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{[candidate.businessName, candidate.email].filter(Boolean).join(" · ")}</p>
      </div>
      {candidate.sharesPassport && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("hire.who.shares")} ·{" "}
          {intakeValid ? text("hire.who.intake.valid", { date: formatDay(candidate.intakeValidUntil!) }) : text("hire.who.intake.missing")}
        </p>
      )}
      {candidate.state === "active" && (
        <p data-agreements={agreementsFor(candidate, startsOn).length} className="m-0 text-[13px] leading-5 text-text-secondary">
          {agreementsFor(candidate, startsOn).length > 0
            ? text("hire.who.agreement", { names: formatList(agreementsFor(candidate, startsOn).map((a) => a.name)) })
            : text("hire.who.noAgreement")}
        </p>
      )}
      {candidate.state === "ended" && <InlineNotice title={text("hire.who.ended", { name: candidate.personName })} />}
      {overlaps(candidate, startsOn, endsOn) && <InlineNotice title={text("hire.who.already", { name: candidate.personName })} />}
    </div>
  );
}
