// Crew aanvragen (J2 4, PL-2): a number of people with a role from a crew supplier, for the chosen places. The
// supplier is one with an active relation (J10); per shift and role the number of open places that were chosen;
// with a fixed agreement each role shows the agreed price without btw and the surcharges, without one no price
// (D11: crew_agreement_price per role on its first chosen day). An optional message. Versturen goes through
// request-crew: the supplier gets a notification and the places show Aangevraagd. Only owner and planner open it;
// a project lead sees no price (E00 open point 2). With addTo it is Plekken bijvragen (P.24): the supplier of that
// request, no choice and no message, through add-crew-slots into the same request.
import { useQueries, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { formatMoney, formatShortDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { useShiftText } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  DefinitionRow,
  ErrorState,
  Field,
  SidePanel,
  Select,
  Skeleton,
  Textarea,
  useToast,
} from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import {
  type CrewPrice,
  crewAsks,
  crewSuppliersKey,
  fetchCrewPrice,
  addCrewSlots,
  type CrewRequest,
  fetchCrewSuppliers,
  requestCrew,
  type Slot,
} from "~/modules/projects/team";

export interface CrewRequestPanelProps {
  open: boolean;
  orgId: string;
  planning: Planning;
  slots: Slot[];
  roleNames: Map<string, string>;
  /** Plekken bijvragen in this running request instead of a new one. */
  addTo?: CrewRequest;
  onClose: () => void;
  onSent: () => void;
}

const surchargeKinds = ["evening", "night", "weekend", "holiday"] as const;

/** The price of a role as terms.summary.rate.*. */
function rateLine(price: CrewPrice, text: ReturnType<typeof useText>): string {
  const amount = formatMoney(price.rateCents);
  return price.rateUnit === "day" && price.hoursPerDay !== null
    ? text("terms.summary.rate.day", {
        amount,
        hours: String(price.hoursPerDay).replace(".", ","),
      })
    : text("terms.summary.rate.hour", { amount });
}

/** The surcharges of the agreement, the same for every role (crew_agreement_surcharges). */
function surchargeLines(
  price: CrewPrice | undefined,
  text: ReturnType<typeof useText>,
): Array<{ kind: (typeof surchargeKinds)[number]; value: string }> {
  const columns = price?.surcharges ?? {};
  return surchargeKinds.flatMap((kind) => {
    const pct = columns[`surcharge_${kind}_pct`];
    const cents = columns[`surcharge_${kind}_cents`];
    const unit = columns[`surcharge_${kind}_unit`] === "day" ? "day" : "hour";
    if (typeof pct === "number")
      return [
        { kind, value: text("terms.summary.surcharge.value.percent", { pct }) },
      ];
    if (typeof cents === "number")
      return [
        {
          kind,
          value: text(`terms.summary.surcharge.value.amount.${unit}`, {
            amount: formatMoney(cents),
          }),
        },
      ];
    return [];
  });
}

export function CrewRequestPanel({
  open,
  orgId,
  planning,
  slots,
  roleNames,
  addTo,
  onClose,
  onSent,
}: CrewRequestPanelProps) {
  const text = useText();
  const toast = useToast();
  const shiftText = useShiftText();
  const suppliers = useQuery({
    queryKey: crewSuppliersKey(orgId),
    queryFn: () => fetchCrewSuppliers(orgId),
    enabled: open,
  });
  const [chosen, setChosen] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const list = suppliers.data ?? [];
  const connectionId = addTo
    ? addTo.supplierConnectionId
    : (chosen ?? (list.length === 1 ? list[0]!.connectionId : null));
  const supplier = addTo
    ? { connectionId: addTo.supplierConnectionId, name: addTo.supplierName }
    : (list.find((s) => s.connectionId === connectionId) ?? null);

  const asks = crewAsks(planning, slots)
    .map((ask) => ({
      ask,
      shift: planning.shifts.find((s) => s.id === ask.shiftId)!,
    }))
    .sort((a, b) =>
      a.shift.startsAt < b.shift.startsAt
        ? -1
        : a.shift.startsAt > b.shift.startsAt
          ? 1
          : 0,
    );
  // Per role the first day it is asked on: the agreement that holds then gives the price.
  const roleDays = new Map<string, string>();
  for (const { ask, shift } of asks) {
    const day = roleDays.get(ask.roleId);
    if (!day || shift.day < day) roleDays.set(ask.roleId, shift.day);
  }
  const roles = [...roleDays.entries()].sort((a, b) =>
    (roleNames.get(a[0]) ?? "").localeCompare(roleNames.get(b[0]) ?? "", "nl"),
  );
  const prices = useQueries({
    queries: roles.map(([roleId, day]) => ({
      queryKey: ["crewPrice", connectionId, roleId, day],
      queryFn: () => fetchCrewPrice(connectionId!, roleId, day),
      enabled: open && connectionId !== null,
    })),
  });
  const anyPrice = prices.find((p) => p.data)?.data ?? undefined;
  const surcharges = surchargeLines(anyPrice, text);

  const send = async () => {
    if (!supplier || asks.length === 0) return;
    setSending(true);
    try {
      const result = addTo
        ? await addCrewSlots(
            addTo.id,
            asks.map(({ ask }) => ask),
          )
        : await requestCrew(
            supplier.connectionId,
            asks.map(({ ask }) => ask),
            message.trim() === "" ? null : message.trim(),
          );
      if (!result.ok) {
        const t = errorText(result.error);
        toast.problem(text(t.key, t.values));
        return;
      }
      toast.confirm(
        text(addTo ? "team.crew.more.done" : "team.crew.done", {
          supplier: supplier.name,
        }),
      );
      setMessage("");
      setChosen(null);
      onSent();
    } finally {
      setSending(false);
    }
  };

  const body = () => {
    if (suppliers.isError) {
      return (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void suppliers.refetch()}
        />
      );
    }
    if (!suppliers.data) return <Skeleton shape="card" />;
    // No crew supplier yet: the way to Afspraken met crew-leveranciers (J10), as the Wie panel did.
    if (!addTo && suppliers.data.length === 0) {
      return (
        <div data-crew-request="none" className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.crew.supplier.none")}
          </p>
          <div>
            <Button href={href("networkSuppliers")}>
              {text("team.crew.supplier.none.link")}
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div
        data-crew-request={addTo ? "more" : ""}
        className="flex flex-col gap-5"
      >
        {addTo ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.crew.more.lead", { supplier: addTo.supplierName })}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={text("team.crew.supplier")}>
              <Select
                name="crew-supplier"
                value={connectionId}
                onChange={(value) => setChosen(value)}
                options={list.map((s) => ({
                  value: s.connectionId,
                  label: s.name,
                }))}
              />
            </Field>
          </div>
        )}

        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-[14px] leading-5 font-semibold">
            {text("team.crew.ask")}
          </h3>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {asks.map(({ ask, shift }) => (
              <li
                key={`${ask.shiftId}|${ask.roleId}`}
                data-ask={`${ask.shiftId}|${ask.roleId}`}
                className="text-[14px] leading-[22px]"
              >
                {text("team.crew.ask.row", {
                  count: ask.count,
                  role: roleNames.get(ask.roleId) ?? "",
                  shift: `${formatShortDay(shift.day)} ${shiftText(shift)}`,
                })}
              </li>
            ))}
          </ul>
        </section>

        {supplier && (
          <section data-crew-agreement="" className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] leading-5 font-semibold">
              {text("team.crew.agreement")}
            </h3>
            {prices.some((p) => p.isPending) ? (
              <Skeleton shape="text" />
            ) : !anyPrice ? (
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {text("team.crew.agreement.none")}
              </p>
            ) : (
              <>
                <dl className="m-0">
                  {roles.map(([roleId], index) => {
                    const price = prices[index]?.data ?? null;
                    return (
                      <DefinitionRow
                        key={roleId}
                        label={roleNames.get(roleId) ?? ""}
                      >
                        <span data-price={roleId}>
                          {price
                            ? rateLine(price, text)
                            : text("team.crew.agreement.none")}
                        </span>
                      </DefinitionRow>
                    );
                  })}
                </dl>
                {surcharges.length > 0 && (
                  <dl className="m-0">
                    {surcharges.map((s) => (
                      <DefinitionRow
                        key={s.kind}
                        label={text(`terms.surcharge.${s.kind}` as TextKey)}
                      >
                        {s.value}
                      </DefinitionRow>
                    ))}
                  </dl>
                )}
              </>
            )}
          </section>
        )}

        {!addTo && (
          <Field label={text("team.crew.message")} optional>
            <Textarea
              name="crew-message"
              value={message}
              onChange={setMessage}
              rows={3}
            />
          </Field>
        )}
      </div>
    );
  };

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={
        addTo
          ? text("team.crew.more.title", { supplier: addTo.supplierName })
          : text("team.crew.title")
      }
      wide
      // The handling of the panel stands in its footer (rule 7), full width on a phone (rule 12).
      footer={
        suppliers.data ? (
          <Button
            variant="primary"
            className="max-sm:w-full"
            loading={sending}
            disabled={!supplier || asks.length === 0 || sending}
            onClick={() => void send()}
          >
            {text(addTo ? "team.crew.more.send" : "team.crew.send")}
          </Button>
        ) : undefined
      }
    >
      {body()}
    </SidePanel>
  );
}
