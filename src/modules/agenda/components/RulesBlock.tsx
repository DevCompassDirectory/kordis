// Vaste regels (F5 3.3): the days of the week on which he cannot, until a day or for good. Regel toevoegen
// asks which days of the week, or a period. A period in which he cannot is a block (DATABASE 9.1): it is
// added to his blocks (ARCHITECTUUR 3.82).
import { useState } from "react";
import { formatDay, formatList, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  Checkbox,
  ChoiceGroup,
  DateInput,
  Field,
  InlineNotice,
} from "~/core/ui";
import type { NewBlock, Rule } from "~/modules/agenda/availability";
import { weekdaysFromMonday } from "~/modules/agenda/calendar";

export interface RulesBlockProps {
  rules: Rule[];
  today: string;
  saving: boolean;
  failed: boolean;
  onAddRule: (weekdays: number[], until: string | null) => Promise<boolean>;
  onAddPeriod: (block: NewBlock) => Promise<boolean>;
  onRemove: (rule: Rule) => void;
}

type Kind = "weekdays" | "period";

function RuleForm({
  today,
  saving,
  failed,
  onAddRule,
  onAddPeriod,
  onDone,
}: Omit<RulesBlockProps, "rules" | "onRemove"> & { onDone: () => void }) {
  const text = useText();
  const [kind, setKind] = useState<Kind>("weekdays");
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [until, setUntil] = useState<string | null>(null);
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  const weekdaysError =
    tried && kind === "weekdays" && weekdays.length === 0
      ? text("availability.rules.weekdays.required")
      : undefined;
  const fromError =
    tried && kind === "period" && !from
      ? text("common.field.required")
      : undefined;
  const toError =
    tried && kind === "period"
      ? !to
        ? text("common.field.required")
        : from && to < from
          ? text("availability.block.order")
          : undefined
      : undefined;

  async function submit() {
    setTried(true);
    if (kind === "weekdays" ? weekdays.length === 0 : !from || !to || to < from)
      return;
    const done =
      kind === "weekdays"
        ? await onAddRule(weekdays, until)
        : await onAddPeriod({
            startsOn: from!,
            endsOn: to!,
            hours: null,
            note: "",
          });
    if (done) onDone();
  }

  return (
    <div className="flex flex-col gap-4 border-t border-border-subtle pt-4">
      <Field label={text("availability.rules.add")}>
        <ChoiceGroup<Kind>
          name="kind"
          value={kind}
          onChange={setKind}
          options={[
            { value: "weekdays", label: text("availability.rules.weekdays") },
            {
              value: "period",
              label: text("availability.rules.period"),
              description: text("availability.rules.period.note"),
            },
          ]}
        />
      </Field>
      {kind === "weekdays" ? (
        <>
          {/* A group of boxes is a fieldset: a Field gives one id to one control. */}
          <fieldset
            className="m-0 flex flex-col gap-2 border-0 p-0"
            aria-invalid={weekdaysError ? true : undefined}
            aria-describedby={weekdaysError ? "weekdays-error" : undefined}
          >
            <legend className="mb-2 p-0 text-[14px] font-medium">
              {text("availability.rules.weekdays")}
            </legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {weekdaysFromMonday.map((weekday) => (
                <Checkbox
                  key={weekday}
                  name={`weekday-${weekday}`}
                  checked={weekdays.includes(weekday)}
                  onChange={(checked) =>
                    setWeekdays((all) =>
                      checked
                        ? [...all, weekday]
                        : all.filter((d) => d !== weekday),
                    )
                  }
                >
                  {weekdayName(weekday)}
                </Checkbox>
              ))}
            </div>
            {weekdaysError && (
              <p
                id="weekdays-error"
                className="m-0 text-[13px] font-medium text-alert-fg"
              >
                {weekdaysError}
              </p>
            )}
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={text("availability.rules.until")}
              hint={text("availability.rules.until.hint")}
              optional
            >
              <DateInput
                name="until"
                value={until}
                onChange={setUntil}
                min={today}
              />
            </Field>
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("availability.block.from")} error={fromError}>
            <DateInput
              name="from"
              value={from}
              onChange={setFrom}
              min={today}
            />
          </Field>
          <Field label={text("availability.block.to")} error={toError}>
            <DateInput
              name="to"
              value={to}
              onChange={setTo}
              min={from ?? today}
            />
          </Field>
        </div>
      )}
      {failed && (
        <InlineNotice
          variant="alert"
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button loading={saving} onClick={() => void submit()}>
          {text("availability.rules.add")}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          {text("common.cancel")}
        </Button>
      </div>
    </div>
  );
}

export function RulesBlock(props: RulesBlockProps) {
  const text = useText();
  const [adding, setAdding] = useState(false);
  return (
    <Card
      title={text("availability.rules.title")}
      action={
        !adding && (
          <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
            {text("availability.rules.add")}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-3">
        <ul
          className="m-0 flex list-none flex-col gap-3 p-0"
          data-block="rules"
        >
          {props.rules.length === 0 && (
            <li className="text-[15px] text-text-secondary">
              {text("availability.rules.empty")}
            </li>
          )}
          {props.rules.map((rule) => (
            <li
              key={rule.ids.join()}
              data-availability-rule={rule.ids.join()}
              className="flex items-start justify-between gap-3"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[14px] font-medium">
                  {text("availability.rules.row.weekday", {
                    days: formatList(rule.weekdays.map((d) => weekdayName(d))),
                  })}
                </span>
                {rule.validUntil && (
                  <span className="text-[13px] text-text-secondary">
                    {text("common.until", { date: formatDay(rule.validUntil) })}
                  </span>
                )}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => props.onRemove(rule)}
              >
                {text("availability.remove")}
              </Button>
            </li>
          ))}
        </ul>
        {adding && <RuleForm {...props} onDone={() => setAdding(false)} />}
      </div>
    </Card>
  );
}
