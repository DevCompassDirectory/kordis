// Afspraak invullen, Tegenvoorstel and Vervangen (J10 5, ARCHITECTUUR 3.107): the period, a price per role from
// Onze rollen, the four surcharges and a note. Its own form next to TermsForm, because a crew agreement has the
// evening surcharge and a price per role. The fields are empty for a new agreement; a counter starts from what lies
// on the table. Kordis suggests no price.
import { type FormEvent, useId, useState } from "react";
import { Link } from "react-router";
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import type { Surcharge } from "~/core/patterns/types";
import { href } from "~/core/routing/paths";
import type { RoleCertificate } from "~/core/roles/workRoles";
import {
  AmountInput,
  Button,
  ChoiceGroup,
  DateInput,
  Field,
  InlineNotice,
  NumberInput,
  Select,
  Textarea,
} from "~/core/ui";
import {
  surchargeKinds,
  type SurchargeKind,
} from "~/modules/crew/crewAgreements";
import {
  checkCrewDraft,
  type CrewDraft,
  emptyCrewDraft,
  emptyRate,
} from "~/modules/crew/crewAgreementSchema";
import { CertificateNames } from "./CertificateNames";

export interface FormRole {
  id: string;
  name: string;
  certificates: RoleCertificate[];
  archived?: boolean;
}

export interface CrewAgreementFormProps {
  mode: "new" | "counter" | "replace";
  otherName: string;
  /** The roles to price: Onze rollen for the company, the roles of the agreement for the supplier. */
  roles: FormRole[];
  start?: CrewDraft;
  /** The first day allowed. */
  minFrom: string;
  onSubmit: (draft: CrewDraft) => Promise<string | null>;
  onCancel: () => void;
}

export function CrewAgreementForm({
  mode,
  otherName,
  roles,
  start,
  minFrom,
  onSubmit,
  onCancel,
}: CrewAgreementFormProps) {
  const text = useText();
  const id = useId();
  const [draft, setDraft] = useState<CrewDraft>(start ?? emptyCrewDraft());
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const errors = tried ? checkCrewDraft(draft, minFrom) : {};
  const error = (place: string) => {
    const key = errors[place];
    return key ? text(key) : undefined;
  };
  const setRate = (roleId: string, next: Partial<CrewDraft["rates"][string]>) =>
    setDraft({
      ...draft,
      rates: {
        ...draft.rates,
        [roleId]: { ...(draft.rates[roleId] ?? emptyRate()), ...next },
      },
    });
  const setSurcharge = (kind: SurchargeKind, next: Surcharge) =>
    setDraft({ ...draft, surcharges: { ...draft.surcharges, [kind]: next } });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    setFailed(null);
    if (Object.keys(checkCrewDraft(draft, minFrom)).length > 0) return;
    setBusy(true);
    const problem = await onSubmit(draft);
    setBusy(false);
    setFailed(problem);
  }

  return (
    <form
      noValidate
      data-form="crew-agreement"
      data-mode={mode}
      className="flex flex-col gap-5"
      onSubmit={(event) => void submit(event)}
    >
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
        {mode === "counter"
          ? text("crewAgreements.counter.context", { name: otherName })
          : mode === "replace"
            ? text("crewAgreements.replace.note")
            : text("crewAgreements.form.context", { name: otherName })}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={text("crewAgreements.form.from")}
          error={error("validFrom")}
        >
          <DateInput
            name="valid-from"
            value={draft.validFrom}
            min={minFrom}
            onChange={(validFrom) => setDraft({ ...draft, validFrom })}
          />
        </Field>
        <Field
          label={text("crewAgreements.form.until")}
          error={error("validUntil")}
        >
          <DateInput
            name="valid-until"
            value={draft.validUntil}
            min={draft.validFrom ?? minFrom}
            onChange={(validUntil) => setDraft({ ...draft, validUntil })}
          />
        </Field>
      </div>

      <section
        className="flex flex-col gap-3 border-b border-border-subtle pb-5"
        aria-labelledby={`${id}rates`}
      >
        <h3
          id={`${id}rates`}
          className="m-0 text-[14px] leading-5 font-semibold"
        >
          {text("crewAgreements.form.rates.title")}
        </h3>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("crewAgreements.form.rates.lead")}
        </p>
        {roles.length === 0 ? (
          <InlineNotice
            title={text("crewAgreements.form.rates.noRoles")}
            action={
              <Link to={href("settingsRoles")}>
                {text("crewAgreements.form.rates.noRoles.link")}
              </Link>
            }
          />
        ) : (
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {roles.map((role) => {
              const r = draft.rates[role.id] ?? emptyRate();
              return (
                <li
                  key={role.id}
                  data-rate-role={role.id}
                  className="flex flex-col gap-3 rounded-md border border-border-subtle p-4"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[14px] leading-5 font-medium">
                      {role.name}
                    </span>
                    <CertificateNames certificates={role.certificates} />
                    {role.archived && (
                      <span className="text-[13px] leading-5 text-text-muted">
                        {text("crewAgreements.rates.archived")}
                      </span>
                    )}
                  </div>
                  {/* As in the form of the terms: the unit as a short row of two, then the fields on one grid
                      of two equal columns (redesign rule 12). */}
                  <ChoiceGroup
                    name={`${id}unit-${role.id}`}
                    value={r.rateUnit}
                    labelledBy={`${id}rates`}
                    layout="row"
                    onChange={(rateUnit) =>
                      setRate(role.id, {
                        rateUnit,
                        hoursPerDay: rateUnit === "day" ? r.hoursPerDay : null,
                      })
                    }
                    options={(["hour", "day"] as const).map((unit) => ({
                      value: unit,
                      label: text(`terms.rate.unit.${unit}`),
                    }))}
                  />
                  <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
                    <Field
                      label={text("terms.rate.amount")}
                      hint={text("crewAgreements.form.rates.hint")}
                      optional
                      error={error(`rate.${role.id}`)}
                    >
                      <AmountInput
                        name={`rate-${role.id}`}
                        value={r.rateCents}
                        onChange={(rateCents) =>
                          setRate(role.id, { rateCents })
                        }
                        suffix={text(`terms.rate.unit.${r.rateUnit}`)}
                      />
                    </Field>
                    {r.rateUnit === "day" && (
                      <Field
                        label={text("terms.rate.hoursPerDay")}
                        hint={text("terms.rate.hoursPerDay.hint")}
                        error={error(`hours.${role.id}`)}
                      >
                        <NumberInput
                          name={`hours-${role.id}`}
                          value={r.hoursPerDay}
                          onChange={(hoursPerDay) =>
                            setRate(role.id, { hoursPerDay })
                          }
                          min={0.5}
                          max={24}
                          step={0.5}
                        />
                      </Field>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {error("rates") && (
          <p
            role="alert"
            className="m-0 text-[14px] leading-[22px] text-danger-fg"
          >
            {error("rates")}
          </p>
        )}
      </section>

      <section
        className="flex flex-col gap-3 border-b border-border-subtle pb-5"
        aria-labelledby={`${id}surcharges`}
      >
        <h3
          id={`${id}surcharges`}
          className="m-0 text-[14px] leading-5 font-semibold"
        >
          {text("terms.surcharge.title")}
        </h3>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("crewAgreements.form.surcharges.lead")}
        </p>
        {surchargeKinds.map((kind) => {
          const s = draft.surcharges[kind];
          return (
            <div
              key={kind}
              className="grid gap-4 sm:grid-cols-2 sm:items-start"
              data-surcharge={kind}
            >
              <Field label={text(`terms.surcharge.${kind}`)} optional>
                <Select
                  name={`surcharge-${kind}`}
                  value={s.kind}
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
              {s.kind === "percent" && (
                <Field
                  label={text("terms.surcharge.percent")}
                  hint={text("terms.surcharge.percent.hint")}
                  error={error(`surcharges.${kind}`)}
                >
                  <NumberInput
                    name={`surcharge-${kind}-pct`}
                    value={s.pct ?? null}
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
              {s.kind === "amount" && (
                <div className="flex flex-col gap-3">
                  <Field
                    label={text("terms.surcharge.amount")}
                    error={error(`surcharges.${kind}`)}
                  >
                    <AmountInput
                      name={`surcharge-${kind}-cents`}
                      value={s.cents ?? null}
                      onChange={(cents) =>
                        setSurcharge(kind, { ...s, cents: cents as number })
                      }
                    />
                  </Field>
                  <ChoiceGroup
                    name={`${id}surcharge-${kind}-unit`}
                    value={s.unit}
                    labelledBy={`${id}surcharges`}
                    layout="row"
                    onChange={(unit) => setSurcharge(kind, { ...s, unit })}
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
      </section>

      <div>
        <Field
          label={text("crewAgreements.note.title")}
          hint={text("crewAgreements.form.note.hint")}
          optional
        >
          <Textarea
            name="note"
            value={draft.note}
            onChange={(note) => setDraft({ ...draft, note })}
            rows={3}
          />
        </Field>
      </div>

      {failed && <InlineNotice variant="alert" title={failed} />}
      <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-5">
        <Button type="submit" variant="primary" loading={busy}>
          {mode === "counter"
            ? text("crewAgreements.counter.submit")
            : text("crewAgreements.propose")}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {text("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
