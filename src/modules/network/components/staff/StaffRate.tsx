// The internal hourly rate of a medewerker (J6 4), for the owner alone: an amount per hour from a day on. Empty
// until he fills it in; Kordis suggests nothing and reckons nothing with it. Not in Inhuur, not on the Planbord.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatDay, formatMoney, today } from "~/core/i18n/format";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { AmountInput, Button, DateInput, Field, InlineNotice, useToast } from "~/core/ui";
import { saveStaffRate, type StaffMember } from "~/modules/network/staff";

export function StaffRate({ member, orgId }: { member: StaffMember; orgId: string }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const day = today();
  const rates = member.rates ?? [];
  const now = rates.find((r) => r.validFrom <= day) ?? null;
  const coming = rates.filter((r) => r.validFrom > day).sort((a, b) => a.validFrom.localeCompare(b.validFrom));
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [from, setFrom] = useState<string | null>(day);
  const [errors, setErrors] = useState<{ amount?: string; from?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function save() {
    const found = {
      amount: amount === null || amount <= 0 ? text("staff.panel.rate.amount.error") : undefined,
      from: from ? undefined : text("staff.panel.rate.from.error"),
    };
    if (found.amount || found.from) return setErrors(found);
    setErrors({});
    setBusy(true);
    try {
      await saveStaffRate(orgId, member.id, amount!, from!);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["staffMember", member.id] }),
        queryClient.invalidateQueries({ queryKey: ["staff", orgId] }),
      ]);
      toast.confirm(text("staff.panel.rate.saved"));
      setEditing(false);
    } catch {
      setErrors({ form: text("common.error.generic") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-staff-rate-panel="" className="flex flex-col gap-2">
      <h3 className="m-0 text-[15px] font-semibold">{text("staff.panel.rate")}</h3>
      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("staff.panel.rate.note", { name: member.name })}</p>
      <p className="m-0 text-[14px] tabular-nums">
        {now
          ? text("staff.panel.rate.current", { amount: formatMoney(now.rateCents), date: formatDay(now.validFrom) })
          : text("staff.panel.rate.none")}
      </p>
      {coming.map((r) => (
        <p key={r.id} className="m-0 text-[14px] text-text-secondary tabular-nums">
          {text("staff.panel.rate.next", { amount: formatMoney(r.rateCents), date: formatDay(r.validFrom) })}
        </p>
      ))}
      {!editing ? (
        member.active && (
          <Button
            className="w-fit"
            onClick={() => {
              setAmount(null);
              setFrom(day);
              setEditing(true);
            }}
          >
            {text(rates.length > 0 ? "staff.panel.rate.change" : "staff.panel.rate.add")}
          </Button>
        )
      ) : (
        <div className="flex flex-col gap-3">
          <Field label={text("staff.panel.rate.amount")} error={errors.amount}>
            <AmountInput name="rate" value={amount} onChange={setAmount} />
          </Field>
          <Field label={text("staff.panel.rate.from")} error={errors.from}>
            <DateInput name="rateFrom" value={from} onChange={setFrom} />
          </Field>
          {errors.form && <InlineNotice variant="alert" title={errors.form} />}
          <div className="flex gap-3">
            <Button variant="primary" loading={busy} onClick={() => void save()}>
              {text("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
