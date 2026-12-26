import type { ReactNode } from "react";
import { useId } from "react";
import { useText } from "~/core/i18n/useText";
import { PresumptionNotice } from "~/core/patterns/terms/PresumptionNotice";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import {
  completeTerms,
  unitsFor,
  type TermsContext,
  type TermsErrors,
} from "~/core/patterns/terms/termsSchema";
import type {
  PresumptionInput,
  Surcharge,
  TermsValues,
} from "~/core/patterns/types";
import {
  AmountInput,
  Checkbox,
  ChoiceGroup,
  Field,
  NumberInput,
  Select,
  Textarea,
} from "~/core/ui";

export interface TermsFormProps {
  value: TermsValues;
  onChange: (value: TermsValues) => void;
  context: TermsContext;
  presumption?: PresumptionInput;
  /** The link under the notice at the price; the page gives it (COMPONENTS 4.7). */
  presumptionMore?: ReactNode;
  /** Shows TermsSummary beside the form, as the other side sees it. */
  preview?: boolean;
  /** What is wrong, by place, from checkTerms. Shown after a first try to save. */
  errors?: TermsErrors;
  /**
   * Shows the sentence for the place above the form (terms.context.*). Leave it out (false) when the page
   * already explains it right above, so a block has one intro (rule 11). Default: true.
   */
  intro?: boolean;
}

const contextKey = {
  own_terms: "terms.context.own",
  standing_agreement: "terms.context.standing",
  job: "terms.context.job",
  counter_proposal: "terms.context.counter",
} as const;

const surchargeKinds = ["night", "weekend", "holiday"] as const;
const mealKinds = ["breakfast", "lunch", "dinner"] as const;

/**
 * A group of the form with its title. A group with one field uses its title as the label of that field,
 * which then has a label for a screen reader only (Field hideLabel); optional then stands after the title.
 */
function Group({
  title,
  children,
  id,
  optional = false,
}: {
  title: string;
  children: ReactNode;
  id: string;
  optional?: boolean;
}) {
  const text = useText();
  return (
    <section
      className="flex flex-col gap-3 border-b border-border-subtle pb-5 last:border-b-0 last:pb-0"
      aria-labelledby={id}
    >
      <h3 id={id} className="m-0 text-[14px] leading-5 font-semibold">
        {title}
        {optional && (
          <span className="font-normal text-text-muted">
            {" "}
            ({text("common.optional")})
          </span>
        )}
      </h3>
      {children}
    </section>
  );
}

/**
 * The form for terms (COMPONENTS 4.5): built once, used on six places. Kordis fills in nothing: there is
 * no prop for an amount, and a new form starts from emptyTerms. The place changes the words above the
 * form, and own terms and a standing agreement have no fixed price for a job (ARCHITECTUUR 3.60).
 */
export function TermsForm({
  value,
  onChange,
  context,
  presumption,
  presumptionMore,
  preview = false,
  errors = {},
  intro = true,
}: TermsFormProps) {
  const text = useText();
  const id = useId();
  const set = <K extends keyof TermsValues>(key: K, next: TermsValues[K]) =>
    onChange({ ...value, [key]: next });
  const error = (place: string) => {
    const key = errors[place];
    return key ? text(key) : undefined;
  };
  const unitSuffix =
    value.rateUnit === "fixed"
      ? undefined
      : text(`terms.rate.unit.${value.rateUnit}`);

  const setSurcharge = (
    kind: (typeof surchargeKinds)[number],
    next: Surcharge,
  ) => set("surcharges", { ...value.surcharges, [kind]: next });
  // While every surcharge is Geen, the three selects stand side by side; once one is chosen, each gets a
  // row of its own with its value beside it. The same elements stay, so the focus stays on the select.
  const surchargeRows = surchargeKinds.some(
    (kind) => value.surcharges[kind].kind !== "none",
  );

  const form = (
    <div className="flex flex-col gap-5" data-terms-form={context}>
      {intro && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text(contextKey[context])}
        </p>
      )}

      <Group title={text("terms.rate.title")} id={`${id}rate`}>
        <ChoiceGroup
          name={`${id}unit`}
          value={value.rateUnit}
          labelledBy={`${id}rate`}
          layout="row"
          onChange={(unit) =>
            onChange({
              ...value,
              rateUnit: unit,
              hoursPerDay: unit === "day" ? value.hoursPerDay : null,
            })
          }
          options={unitsFor(context).map((unit) => ({
            value: unit,
            label: text(`terms.rate.unit.${unit}`),
          }))}
        />
        <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
          <Field label={text("terms.rate.amount")} error={error("rateCents")}>
            <AmountInput
              name="rateCents"
              value={value.rateCents}
              onChange={(cents) => set("rateCents", cents)}
              suffix={unitSuffix}
            />
          </Field>
          {value.rateUnit === "day" && (
            <Field
              label={text("terms.rate.hoursPerDay")}
              hint={text("terms.rate.hoursPerDay.hint")}
              error={error("hoursPerDay")}
            >
              <NumberInput
                name="hoursPerDay"
                value={value.hoursPerDay}
                onChange={(hours) => set("hoursPerDay", hours)}
                min={0.5}
                max={24}
                step={0.5}
              />
            </Field>
          )}
        </div>
        {presumption && (
          <PresumptionNotice
            terms={value}
            input={presumption}
            more={presumptionMore}
          />
        )}
      </Group>

      <Group
        title={text("terms.surcharge.title")}
        id={`${id}surcharge`}
        optional
      >
        <div
          data-surcharge-layout={surchargeRows ? "rows" : "side"}
          className={
            surchargeRows ? "flex flex-col gap-4" : "grid gap-4 sm:grid-cols-3"
          }
        >
          {surchargeKinds.map((kind) => {
            const surcharge = value.surcharges[kind];
            return (
              <div
                key={kind}
                className={
                  surchargeRows
                    ? "grid gap-4 sm:grid-cols-2 sm:items-start"
                    : "min-w-0"
                }
                data-surcharge={kind}
              >
                <Field label={text(`terms.surcharge.${kind}`)}>
                  <Select
                    name={`surcharge-${kind}`}
                    value={surcharge.kind}
                    onChange={(next) =>
                      setSurcharge(
                        kind,
                        next === "percent"
                          ? { kind: "percent", pct: null as unknown as number }
                          : next === "amount"
                            ? {
                                kind: "amount",
                                cents: null as unknown as number,
                                unit: "hour",
                              }
                            : { kind: "none" },
                      )
                    }
                    options={[
                      {
                        value: "none" as const,
                        label: text("terms.surcharge.none"),
                      },
                      {
                        value: "percent" as const,
                        label: text("terms.surcharge.percent"),
                      },
                      {
                        value: "amount" as const,
                        label: text("terms.surcharge.amount"),
                      },
                    ]}
                  />
                </Field>
                {surcharge.kind === "percent" && (
                  <Field
                    label={text("terms.surcharge.percent")}
                    hint={text("terms.surcharge.percent.hint")}
                    error={error(`surcharges.${kind}`)}
                  >
                    <NumberInput
                      name={`surcharge-${kind}-pct`}
                      value={surcharge.pct ?? null}
                      onChange={(pct) =>
                        setSurcharge(kind, {
                          kind: "percent",
                          pct: pct as number,
                        })
                      }
                      min={100}
                      suffix="%"
                    />
                  </Field>
                )}
                {surcharge.kind === "amount" && (
                  <div className="flex min-w-0 flex-col gap-3">
                    <Field
                      label={text("terms.surcharge.amount")}
                      error={error(`surcharges.${kind}`)}
                    >
                      <AmountInput
                        name={`surcharge-${kind}-cents`}
                        value={surcharge.cents ?? null}
                        onChange={(cents) =>
                          setSurcharge(kind, {
                            ...surcharge,
                            cents: cents as number,
                          })
                        }
                      />
                    </Field>
                    <ChoiceGroup
                      name={`${id}surcharge-${kind}-unit`}
                      value={surcharge.unit}
                      labelledBy={`${id}surcharge`}
                      layout="row"
                      onChange={(unit) =>
                        setSurcharge(kind, { ...surcharge, unit })
                      }
                      options={(["hour", "day"] as const).map((unit) => ({
                        value: unit,
                        label: text(`terms.rate.unit.${unit}`),
                      }))}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Group>

      <Group
        title={text("terms.travelTime.title")}
        id={`${id}travelTime`}
        optional
      >
        <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
          <Field
            label={text("terms.travelTime.own")}
            error={error("travelTimeOwnMinutes")}
          >
            <NumberInput
              name="travelTimeOwnMinutes"
              value={value.travelTimeOwnMinutes}
              onChange={(minutes) => set("travelTimeOwnMinutes", minutes)}
              min={0}
              suffix={text("terms.travelTime.own.unit")}
            />
          </Field>
          <Field label={text("terms.travelTime.paid")}>
            <NumberInput
              name="travelTimePaidPct"
              value={value.travelTimePaidPct}
              onChange={(pct) => set("travelTimePaidPct", pct)}
              min={0}
              max={100}
              suffix={text("terms.travelTime.paid.unit")}
            />
          </Field>
        </div>
      </Group>

      <Group title={text("terms.travelCost.title")} id={`${id}travelCost`}>
        <ChoiceGroup
          name={`${id}travelCost`}
          value={value.travelCost.kind}
          labelledBy={`${id}travelCost`}
          layout="row"
          onChange={(kind) =>
            set(
              "travelCost",
              kind === "per_km"
                ? { kind, centsPerKm: null as unknown as number }
                : { kind },
            )
          }
          options={[
            { value: "none" as const, label: text("terms.travelCost.none") },
            { value: "per_km" as const, label: text("terms.travelCost.perKm") },
            {
              value: "actual" as const,
              label: text("terms.travelCost.actual"),
            },
          ]}
        />
        {value.travelCost.kind === "per_km" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={text("terms.travelCost.perKm")}
              error={error("travelCost")}
            >
              <AmountInput
                name="centsPerKm"
                value={value.travelCost.centsPerKm ?? null}
                onChange={(cents) =>
                  set("travelCost", {
                    kind: "per_km",
                    centsPerKm: cents as number,
                  })
                }
              />
            </Field>
          </div>
        )}
      </Group>

      <Group title={text("terms.lodging.title")} id={`${id}lodging`}>
        <ChoiceGroup
          name={`${id}lodging`}
          value={value.lodging}
          labelledBy={`${id}lodging`}
          columns={2}
          onChange={(lodging) => set("lodging", lodging)}
          options={(["none", "hotel", "holiday_home", "other"] as const).map(
            (lodging) => ({
              value: lodging,
              label: text(`terms.lodging.${lodging}`),
            }),
          )}
        />
      </Group>

      <Group title={text("terms.meals.title")} id={`${id}meals`}>
        <div
          className="flex flex-wrap gap-x-6 gap-y-2"
          role="group"
          aria-labelledby={`${id}meals`}
        >
          {mealKinds.map((meal) => (
            <Checkbox
              key={meal}
              name={`meal-${meal}`}
              checked={value.meals[meal]}
              onChange={(on) => set("meals", { ...value.meals, [meal]: on })}
            >
              {text(`terms.meals.${meal}`)}
            </Checkbox>
          ))}
        </div>
      </Group>

      <Group
        title={text("terms.cancellation.title")}
        id={`${id}cancellation`}
        optional
      >
        <Field
          label={text("terms.cancellation.title")}
          hint={text("terms.cancellation.hint")}
          optional
          hideLabel
        >
          <Textarea
            name="cancellation"
            value={value.cancellation}
            onChange={(cancellation) => set("cancellation", cancellation)}
            rows={3}
          />
        </Field>
      </Group>

      <Group title={text("terms.payment.title")} id={`${id}payment`} optional>
        <Field label={text("terms.payment.title")} optional hideLabel>
          <NumberInput
            name="paymentTermDays"
            value={value.paymentTermDays}
            onChange={(days) => set("paymentTermDays", days)}
            min={1}
            max={365}
            suffix={text("terms.payment.unit")}
          />
        </Field>
      </Group>

      <Group title={text("terms.note.title")} id={`${id}note`} optional>
        <Field
          label={text("terms.note.title")}
          hint={text("terms.note.hint")}
          optional
          hideLabel
        >
          <Textarea
            name="note"
            value={value.note}
            onChange={(note) => set("note", note)}
            rows={3}
          />
        </Field>
      </Group>
    </div>
  );

  if (!preview) return form;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-start">
      {form}
      <aside
        className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-sunken p-4 lg:sticky lg:top-6"
        aria-labelledby={`${id}preview`}
        data-terms-preview=""
      >
        <h3
          id={`${id}preview`}
          className="m-0 text-[13px] leading-5 font-medium text-text-muted"
        >
          {text("terms.preview.title")}
        </h3>
        <TermsSummary terms={completeTerms(value)} />
      </aside>
    </div>
  );
}
