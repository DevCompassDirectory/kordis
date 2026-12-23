// Per persoon (E4.3 3 and 4): the control questions of his country, his items with Bewijs bekijken and
// Herinner, and what the company arranges for him with Is geregeld. Before he accepts, it says what will
// apply. Answering and Is geregeld go through the database functions; Herinner through remind-country-item.
import { useState } from "react";
import { type CountryItem, type CountryOverview, answerCountryQuestion, openProof, submitCountryItem } from "~/core/data/abroad";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow } from "~/core/patterns";
import { countryLabel } from "~/core/patterns/abroad/CountryRules";
import { SubmitItemDialog } from "~/core/patterns/abroad/SubmitItemDialog";
import { Button, Card, ChoiceGroup, Field, useToast } from "~/core/ui";
import { type AbroadPerson, ownItems, remindCountryItem, workerItems } from "~/modules/projects/abroad";

export interface AbroadPersonCardProps {
  person: AbroadPerson;
  overview: CountryOverview | undefined;
  onChanged: () => void;
}

export function AbroadPersonCard({ person, overview, onChanged }: AbroadPersonCardProps) {
  const text = useText();
  const toast = useToast();
  const [reminding, setReminding] = useState<string | null>(null);
  const [marking, setMarking] = useState<CountryItem | null>(null);
  const country = countryLabel(text, person.countryCode);
  const accepted = person.state === "accepted";
  const worker = workerItems(person.items);
  const own = ownItems(person.items);
  const questions = overview?.questions ?? [];

  async function answer(key: string, value: boolean) {
    const result = await answerCountryQuestion(person.bookingId, key, value);
    if (!result.ok) return toast.problem(text("common.state.failed.title"));
    toast.confirm(text("abroad.question.answered"));
    onChanged();
  }

  async function remind(item: CountryItem) {
    setReminding(item.itemId);
    const result = await remindCountryItem(item.itemId);
    setReminding(null);
    if (result.ok) toast.confirm(text("abroad.people.reminded"));
    else if (result.error.code === "conflict" && result.error.reason === "recent") toast.problem(text("abroad.people.remindRecent"));
    else toast.problem(text("common.state.failed.title"));
    onChanged();
  }

  const proof = (item: CountryItem) =>
    item.filePath ? (
      <Button variant="ghost" size="sm" onClick={() => void openProof(item.filePath!).catch(() => toast.problem(text("common.state.failed.title")))}>
        {text("abroad.people.proof")}
      </Button>
    ) : null;

  return (
    <div data-abroad-person={person.bookingId}>
      <Card title={person.name} action={<span className="text-[13px] text-text-secondary">{country}</span>}>
        <div className="flex flex-col gap-5">
          {!accepted && <p className="m-0 text-[14px] text-text-secondary">{text("abroad.people.pending", { name: person.name })}</p>}

          {questions.length > 0 && (
            <section className="flex flex-col gap-3">
              <h4 className="m-0 text-[15px] font-medium">{text("abroad.questions.title")}</h4>
              <p className="m-0 text-[13px] text-text-secondary">{text("abroad.questions.lead")}</p>
              {questions.map((q) => (
                <Field key={q.key} label={q.question} hint={q.help}>
                  <ChoiceGroup<boolean>
                    name={`abroad-${person.bookingId}-${q.key}`}
                    value={person.answers[q.key] ?? null}
                    onChange={(value) => void answer(q.key, value)}
                    options={[
                      { value: true, label: text("common.yes") },
                      { value: false, label: text("common.no") },
                    ]}
                  />
                </Field>
              ))}
            </section>
          )}

          <section>
            {worker.length === 0 ? (
              <p className="m-0 text-[14px] text-text-secondary">{text("abroad.people.none", { name: person.name })}</p>
            ) : (
              worker.map((item) => (
                <DeadlineRow
                  key={item.itemId}
                  kind="foreign_item"
                  title={item.name}
                  state={item.state}
                  date={item.dueOn}
                  action={
                    <div className="flex items-center gap-2">
                      {item.reference && <span className="text-[12px] text-text-muted">{text("abroad.people.reference", { reference: item.reference })}</span>}
                      {proof(item)}
                      {accepted && (item.state === "to_submit" || item.state === "overdue" || item.state === "self_check") && (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={item.remindedToday}
                          loading={reminding === item.itemId}
                          onClick={() => void remind(item)}
                        >
                          {text("abroad.people.remind")}
                        </Button>
                      )}
                    </div>
                  }
                />
              ))
            )}
          </section>

          {own.length > 0 && (
            <section className="flex flex-col gap-1">
              <h4 className="m-0 text-[15px] font-medium">{text("abroad.own.title")}</h4>
              {own.map((item) => (
                <DeadlineRow
                  key={item.itemId}
                  kind="foreign_item"
                  title={item.name}
                  state={item.state}
                  date={item.dueOn}
                  action={
                    item.state === "submitted" ? (
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] text-text-secondary">
                          {text("abroad.own.done", { date: item.submittedAt ? formatMomentDate(item.submittedAt) : "" })}
                        </span>
                        {proof(item)}
                      </div>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={() => setMarking(item)}>
                        {text("abroad.own.markDone")}
                      </Button>
                    )
                  }
                />
              ))}
            </section>
          )}
        </div>
      </Card>
      {marking && (
        <SubmitItemDialog
          item={marking}
          submit={(file, reference) => submitCountryItem({ itemId: marking.itemId, bookingId: person.bookingId }, file, reference)}
          onClose={() => setMarking(null)}
          onDone={() => {
            toast.confirm(text("abroad.own.saved"));
            onChanged();
          }}
        />
      )}
    </div>
  );
}
