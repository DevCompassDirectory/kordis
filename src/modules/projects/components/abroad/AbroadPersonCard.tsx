// Per persoon (E4.3 3 and 4): the control questions of his country, his items with Bewijs bekijken and
// Herinner, and what the company arranges for him with Is geregeld. Before he accepts, it says what will
// apply. Answering and Is geregeld go through the database functions; Herinner through remind-country-item.
// Each person is an item of an Accordion (ARCHITECTUUR 3.102): closed one row with the name, the country and how
// much is still to be arranged; open the three blocks. What still asks for something stands open.
import { useState } from "react";
import {
  type CountryItem,
  type CountryOverview,
  answerCountryQuestion,
  openProof,
  submitCountryItem,
} from "~/core/data/abroad";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow } from "~/core/patterns";
import { countryLabel } from "~/core/patterns/abroad/CountryRules";
import { SubmitItemDialog } from "~/core/patterns/abroad/SubmitItemDialog";
import {
  AccordionCount,
  AccordionItem,
  Button,
  ChoiceGroup,
  Field,
  useToast,
} from "~/core/ui";
import {
  type AbroadPerson,
  ownItems,
  remindCountryItem,
  workerItems,
} from "~/modules/projects/abroad";

export interface AbroadPersonCardProps {
  person: AbroadPerson;
  overview: CountryOverview | undefined;
  onChanged: () => void;
}

/** What still has to be submitted or checked, by him or by the company. */
const stillToDo = (item: CountryItem) =>
  item.state === "to_submit" ||
  item.state === "overdue" ||
  item.state === "self_check";

/** The heading of a block inside the open item: 13 medium, never larger than the title of the item (rule 5). */
function BlockTitle({ children }: { children: string }) {
  return <h4 className="m-0 text-[13px] leading-5 font-medium">{children}</h4>;
}

/** One person as an item of the Accordion of Per persoon. Place it inside an `Accordion separate`. */
export function AbroadPersonCard({
  person,
  overview,
  onChanged,
}: AbroadPersonCardProps) {
  const text = useText();
  const toast = useToast();
  const [reminding, setReminding] = useState<string | null>(null);
  const [marking, setMarking] = useState<CountryItem | null>(null);
  const country = countryLabel(text, person.countryCode);
  const accepted = person.state === "accepted";
  const worker = workerItems(person.items);
  const own = ownItems(person.items);
  const questions = overview?.questions ?? [];
  const toDo = person.items.filter(stillToDo).length;
  const unanswered = questions.some((q) => person.answers[q.key] == null);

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
    else if (
      result.error.code === "conflict" &&
      result.error.reason === "recent"
    )
      toast.problem(text("abroad.people.remindRecent"));
    else toast.problem(text("common.state.failed.title"));
    onChanged();
  }

  const proof = (item: CountryItem) =>
    item.filePath ? (
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          void openProof(item.filePath!).catch(() =>
            toast.problem(text("common.state.failed.title")),
          )
        }
      >
        {text("abroad.people.proof")}
      </Button>
    ) : null;

  return (
    <AccordionItem
      title={person.name}
      meta={country}
      aside={
        toDo > 0 ? (
          <AccordionCount>
            {text("abroad.people.toDo", { count: toDo })}
          </AccordionCount>
        ) : undefined
      }
      defaultOpen={toDo > 0 || unanswered}
    >
      <div
        data-abroad-person={person.bookingId}
        className="flex flex-col gap-5 pt-2"
      >
        {!accepted && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("abroad.people.pending", { name: person.name })}
          </p>
        )}

        {questions.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <BlockTitle>{text("abroad.questions.title")}</BlockTitle>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("abroad.questions.lead")}
              </p>
            </div>
            {questions.map((q) => (
              <Field key={q.key} label={q.question} hint={q.help}>
                <ChoiceGroup<boolean>
                  name={`abroad-${person.bookingId}-${q.key}`}
                  layout="row"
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

        <section className="flex flex-col gap-1">
          <BlockTitle>
            {text("abroad.people.worker.title", { name: person.name })}
          </BlockTitle>
          {worker.length === 0 ? (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("abroad.people.none", { name: person.name })}
            </p>
          ) : (
            <div>
              {worker.map((item) => (
                <DeadlineRow
                  key={item.itemId}
                  kind="foreign_item"
                  title={item.name}
                  state={item.state}
                  date={item.dueOn}
                  action={
                    <div className="flex flex-wrap items-center gap-2">
                      {item.reference && (
                        <span className="text-[12px] leading-[18px] text-text-muted">
                          {text("abroad.people.reference", {
                            reference: item.reference,
                          })}
                        </span>
                      )}
                      {proof(item)}
                      {accepted && stillToDo(item) && (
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
              ))}
            </div>
          )}
        </section>

        {own.length > 0 && (
          <section className="flex flex-col gap-1">
            <BlockTitle>{text("abroad.own.title")}</BlockTitle>
            <div>
              {own.map((item) => (
                <DeadlineRow
                  key={item.itemId}
                  kind="foreign_item"
                  title={item.name}
                  state={item.state}
                  date={item.dueOn}
                  action={
                    item.state === "submitted" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] leading-5 text-text-secondary">
                          {text("abroad.own.done", {
                            date: item.submittedAt
                              ? formatMomentDate(item.submittedAt)
                              : "",
                          })}
                        </span>
                        {proof(item)}
                      </div>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setMarking(item)}
                      >
                        {text("abroad.own.markDone")}
                      </Button>
                    )
                  }
                />
              ))}
            </div>
          </section>
        )}
        {marking && (
          <SubmitItemDialog
            item={marking}
            submit={(file, reference) =>
              submitCountryItem(
                { itemId: marking.itemId, bookingId: person.bookingId },
                file,
                reference,
              )
            }
            onClose={() => setMarking(null)}
            onDone={() => {
              toast.confirm(text("abroad.own.saved"));
              onChanged();
            }}
          />
        )}
      </div>
    </AccordionItem>
  );
}
