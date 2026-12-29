// Someone with crew, open (J16 4.2): per role and day how many of his crew can, and per chosen place how many you
// want of him, 0 to the places of that line, at most 100. When the supplier set its crew visible for you (J10), the
// names stand under it with whether they can; you may point at a name as preference, which counts in the number.
// A zzp'er in his crew stands there only when he agreed himself (J13). Never contact details. The crew is fetched
// only when the line is open. Above the places: one number for all of them, or for one shift such as Opbouw, so
// fifteen days are not fifteen fields (28-12).
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, NumberInput, Select, Skeleton } from "~/core/ui";
import { crewKey, fetchCrew, LINE_MAX, type NetSupplier, type Place, type SupplierChoice } from "~/modules/asks/asks";
import { answerKey, answerTone } from "~/modules/asks/components/shiftAnswer";

export interface CrewLineProps {
  supplier: NetSupplier;
  projectId: string;
  /** The chosen places with how many you look for. */
  places: Array<Place & { count: number }>;
  /** A zzp'er with crew: the shifts he is not asked for himself, to fill those with his crew at once. */
  selfOff?: { name: string; shiftIds: string[] };
  /** He is chosen: then the numbers count. */
  choice: SupplierChoice | null;
  onChange: (choice: SupplierChoice) => void;
}

export function CrewLine({ supplier, projectId, places, selfOff, choice, onChange }: CrewLineProps) {
  const text = useText();
  const [target, setTarget] = useState("all");
  const [many, setMany] = useState<number | null>(1);
  const crew = useQuery({
    queryKey: crewKey(supplier.supplierConnectionId, projectId),
    queryFn: () => fetchCrew(supplier.supplierConnectionId, projectId),
  });
  if (crew.isPending) return <Skeleton shape="text" />;
  const data = crew.data;
  const available = (p: Place) =>
    data?.lines.find((l) => l.shiftId === p.shiftId && l.roleId === p.roleId)?.available ?? 0;
  const anyone = places.some((p) => available(p) > 0);
  const set = (key: string, line: { count: number; preferred: string[] }) =>
    onChange({ lines: { ...(choice?.lines ?? {}), [key]: line } });
  // The groups: a role on one kind of shift (Opbouw, 08:00 tot 17:00), in the order they come.
  const groupOf = (p: Place) => `${p.roleId}|${p.shiftLabel}`;
  const groups = [...new Map(places.map((p) => [groupOf(p), p])).values()];
  const selfCount = selfOff ? places.filter((p) => selfOff.shiftIds.includes(p.shiftId)).length : 0;
  const fill = () => {
    const lines = { ...(choice?.lines ?? {}) };
    for (const p of places) {
      if (target === "self" ? !selfOff?.shiftIds.includes(p.shiftId) : target !== "all" && groupOf(p) !== target) continue;
      const count = Math.max(0, Math.min(Math.min(LINE_MAX, p.count), many ?? 0));
      lines[p.key] = { count, preferred: (lines[p.key]?.preferred ?? []).slice(0, count) };
    }
    onChange({ lines });
  };

  return (
    <div data-crew-line={supplier.supplierConnectionId} className="flex flex-col gap-3">
      <p className="m-0 text-[13px] leading-5 font-medium">{text("ask.crew.available")}</p>
      {!anyone && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.crew.available.none")}</p>}
      {choice && places.length > 1 && (
        <div data-crew-bulk="" className="flex flex-col gap-2 rounded-md bg-surface-sunken px-3 py-3">
          <div className="flex flex-wrap items-end gap-3">
            {(groups.length > 1 || selfCount > 0) && (
              <div className="min-w-0 flex-1 sm:max-w-[320px]">
                <Field label={text("ask.crew.bulk.which")}>
                  <Select
                    name={`crew-bulk-which-${supplier.supplierConnectionId}`}
                    value={target}
                    onChange={setTarget}
                    options={[
                      { value: "all", label: text("ask.crew.bulk.all", { count: places.length }) },
                      ...(selfOff && selfCount > 0
                        ? [{ value: "self", label: text("ask.crew.bulk.selfOff", { name: selfOff.name, count: selfCount }) }]
                        : []),
                      ...(groups.length > 1 ? groups : []).map((g) => ({
                        value: groupOf(g),
                        label: text("ask.crew.bulk.group", {
                          role: g.roleName,
                          shift: g.shiftLabel,
                          count: places.filter((p) => groupOf(p) === groupOf(g)).length,
                        }),
                      })),
                    ]}
                  />
                </Field>
              </div>
            )}
            <div className="w-32">
              <Field label={text("ask.crew.bulk.count")}>
                <NumberInput name={`crew-bulk-count-${supplier.supplierConnectionId}`} value={many} min={0} max={LINE_MAX} onChange={setMany} />
              </Field>
            </div>
            <Button onClick={fill}>{text("ask.crew.bulk.fill")}</Button>
          </div>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.crew.bulk.note")}</p>
        </div>
      )}
      <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-md border border-border-subtle p-0">
        {places.map((p) => {
          const max = Math.min(LINE_MAX, p.count);
          const line = choice?.lines[p.key] ?? { count: 0, preferred: [] };
          const names = data?.visible
            ? data.people.filter((person) => person.shifts.some((s) => s.shiftId === p.shiftId && s.roleId === p.roleId))
            : [];
          const full = line.preferred.length >= line.count;
          return (
            <li key={p.key} data-crew-place={p.key} className="flex flex-col gap-3 px-3 py-3">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] leading-5 font-medium">{p.roleName}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">{p.whenLabel}</span>
                  <span className="text-[13px] leading-5 text-text-secondary tabular-nums">
                    {text("ask.crew.available.row", { role: p.roleName, date: formatShortDay(p.day), count: available(p) })}
                  </span>
                </span>
                {choice && (
                  <div className="w-40">
                    <Field
                      label={text("ask.crew.count", { supplier: supplier.name })}
                      hint={text("ask.crew.count.hint", { max })}
                      error={line.count > max ? text("ask.crew.count.error", { max }) : undefined}
                    >
                      <NumberInput
                        name={`crew-${supplier.supplierConnectionId}-${p.key}`}
                        value={line.count}
                        min={0}
                        max={max}
                        onChange={(value) => {
                          const count = Math.max(0, Math.min(max, value ?? 0));
                          set(p.key, { count, preferred: line.preferred.slice(0, count) });
                        }}
                      />
                    </Field>
                  </div>
                )}
              </div>
              {choice && names.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="m-0 text-[13px] leading-5 font-medium">{text("ask.crew.names")}</p>
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">
                    {names.map((person) => {
                      const answer = person.shifts.find((s) => s.shiftId === p.shiftId && s.roleId === p.roleId)?.answer ?? "unknown";
                      const preferred = line.preferred.includes(person.crewMemberId);
                      return (
                        <li key={person.crewMemberId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                          {preferred || !full ? (
                            <Checkbox
                              name={`prefer-${p.key}-${person.crewMemberId}`}
                              checked={preferred}
                              onChange={(on) =>
                                set(p.key, {
                                  count: line.count,
                                  preferred: on
                                    ? [...line.preferred, person.crewMemberId]
                                    : line.preferred.filter((x) => x !== person.crewMemberId),
                                })
                              }
                            >
                              {person.name}
                            </Checkbox>
                          ) : (
                            <span className="text-[14px] leading-5 text-text-secondary">{person.name}</span>
                          )}
                          <span className={`text-[13px] leading-5 ${answerTone[answer]}`}>{text(answerKey[answer])}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="m-0 text-[13px] leading-5 text-text-secondary">
                    {text(full && line.count > 0 ? "ask.crew.prefer.full" : "ask.crew.prefer.counts")}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {choice && data?.visible && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.crew.names.lead", { supplier: supplier.name })}</p>
      )}
      {choice && !data?.visible && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.crew.hidden", { supplier: supplier.name })}</p>
      )}
    </div>
  );
}
