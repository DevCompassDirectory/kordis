// Someone with people, open (J16, O.49b, as in the proef): how many people per shift with minus and plus, In een keer
// for all shifts or one kind, and the names you like to see, only from the crew he made visible for you (J10). A name
// is a wish: he decides who comes. The crew is read when the row opens.
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, MultiPicker, NumberInput, Select } from "~/core/ui";
import { crewKey, fetchCrew, LINE_MAX, type NetSupplier, type Place, placeKey } from "~/modules/asks/asks";
import { AskShiftList } from "~/modules/asks/components/AskParty";
import { freeWord } from "~/modules/asks/components/shiftAnswer";
import { type CrewChoice, preferredFor } from "~/modules/asks/compose";

export interface ComposeCrewProps {
  supplier: NetSupplier;
  projectId: string;
  places: Place[];
  /** Per place how many you asked him already. */
  asked: Map<string, number> | undefined;
  focus: string[] | null;
  choice: CrewChoice;
  onChange: (choice: CrewChoice) => void;
}

export function ComposeCrew({ supplier, projectId, places, asked, focus, choice, onChange }: ComposeCrewProps) {
  const text = useText();
  const [which, setWhich] = useState("");
  const [many, setMany] = useState<number | null>(1);
  const [touched, setTouched] = useState(false);
  const crew = useQuery({
    queryKey: crewKey(supplier.supplierConnectionId, projectId),
    queryFn: () => fetchCrew(supplier.supplierConnectionId, projectId),
    enabled: supplier.visible,
  });
  const roles = new Set(places.map((p) => p.roleId)).size;
  const label = (p: Place) => [formatShortDay(p.day), p.shiftName, roles > 1 ? p.roleName : null].filter(Boolean).join(", ");
  const kindOf = (p: Place) => [p.shiftName, roles > 1 ? p.roleName : null].filter(Boolean).join(" · ") || p.shiftLabel;
  const kinds = [...new Set(places.map(kindOf))];
  const max = (p: Place) => Math.min(LINE_MAX, p.open);
  const fill = () =>
    onChange({
      ...choice,
      counts: {
        ...choice.counts,
        ...Object.fromEntries(places.filter((p) => which === "" || kindOf(p) === which).map((p) => [p.key, Math.min(max(p), many ?? 0)])),
      },
    });
  const keys = new Set(places.map((p) => p.key));
  const people = (crew.data?.people ?? [])
    .map((person) => ({ ...person, shifts: person.shifts.filter((s) => keys.has(placeKey(s.shiftId, s.roleId))) }))
    .filter((person) => person.shifts.length > 0 || choice.preferred.some((p) => p.id === person.crewMemberId));
  const { over } = preferredFor(choice);
  const nameOf = new Map(people.map((p) => [p.crewMemberId, p.name]));
  const overNames = over.flatMap((id) => nameOf.get(id) ?? []);
  const chosenAny = Object.values(choice.counts).some((n) => n > 0);
  const id = supplier.supplierConnectionId;

  return (
    <div data-compose-crew={id}>
      {places.length > 1 && (
        <div data-crew-bulk="" className="mb-2.5 flex max-w-[600px] flex-wrap items-center gap-2.5 rounded-lg bg-surface-sunken px-3 py-2.5">
          <span className="text-[13px] leading-5 font-medium">{text("ask.crew.bulk.which")}</span>
          <Select
            name={`crew-which-${id}`}
            size="sm"
            label={text("ask.crew.bulk.which")}
            value={which}
            onChange={setWhich}
            options={[{ value: "", label: text("ask.crew.bulk.all") }, ...(kinds.length > 1 ? kinds.map((k) => ({ value: k, label: k })) : [])]}
          />
          <span className="-mt-1.5">
            <Field label={text("ask.crew.bulk.count")} hideLabel>
              <NumberInput name={`crew-many-${id}`} look="stepper" value={many} min={0} max={LINE_MAX} onChange={setMany} />
            </Field>
          </span>
          <Button size="sm" onClick={fill}>
            {text("ask.crew.bulk.fill")}
          </Button>
          <HelpTip article="vragen-met-mensen" text={text("ask.crew.bulk.tip")} />
        </div>
      )}
      <AskShiftList
        rows={places.map((p) => ({
          key: p.key,
          place: p,
          hit: focus?.includes(p.key),
          answer: (
            <>
              {asked?.has(p.key) && (
                <span className="text-[13px] whitespace-nowrap text-text-secondary @max-xl:hidden">
                  {text("ask.party.crew.asked", { count: asked.get(p.key) ?? 0 })}
                </span>
              )}
              <span className="-mt-1.5">
                <Field label={text("ask.crew.count", { shift: label(p) })} hideLabel>
                  <NumberInput
                    name={`crew-${id}-${p.key}`}
                    look="stepper"
                    stepperSize="row"
                    value={Math.min(max(p), choice.counts[p.key] ?? 0)}
                    min={0}
                    max={max(p)}
                    onChange={(value) => onChange({ ...choice, counts: { ...choice.counts, [p.key]: Math.max(0, Math.min(max(p), value ?? 0)) } })}
                  />
                </Field>
              </span>
              <span className="text-[13px] whitespace-nowrap text-text-secondary tabular-nums">{text("ask.crew.max", { count: p.open })}</span>
            </>
          ),
        }))}
      />
      {!supplier.visible ? (
        <div className="mt-3 max-w-[600px]" data-crew-hidden="" onFocus={() => setTouched(true)}>
          <Field label={text("ask.crew.names")} tip={<HelpTip article="vragen-met-mensen" text={text("ask.crew.hidden.tip", { name: supplier.name })} />}>
            <MultiPicker
              name={`crew-names-${id}`}
              value={[]}
              onChange={() => undefined}
              options={[]}
              placeholder={text("ask.crew.names.search")}
              noneText={text("ask.crew.hidden", { supplier: supplier.name })}
              allText={text("ask.crew.hidden", { supplier: supplier.name })}
              listless
            />
          </Field>
          {(touched || choice.askNames) && (
            <div className="mt-2 flex flex-col gap-2">
              <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.crew.hidden", { supplier: supplier.name })}</p>
              <Checkbox name={`crew-ask-names-${id}`} checked={choice.askNames === true} onChange={(on) => onChange({ ...choice, askNames: on })}>
                {text("ask.crew.askNames", { supplier: supplier.name })}
              </Checkbox>
            </div>
          )}
        </div>
      ) : (
        crew.data && (
          <div className="mt-3 max-w-[600px]">
            <Field
              label={text("ask.crew.names")}
              tip={<HelpTip article="vragen-met-mensen" text={text("ask.crew.names.tip", { name: supplier.name })} />}
              error={chosenAny && overNames.length > 0 ? text("ask.crew.names.over", { names: overNames.join(", ") }) : undefined}
            >
              <MultiPicker
                name={`crew-names-${id}`}
                value={choice.preferred.map((p) => p.id)}
                onChange={(ids) =>
                  onChange({
                    ...choice,
                    preferred: ids.map((memberId) => ({
                      id: memberId,
                      keys: people.find((p) => p.crewMemberId === memberId)?.shifts.map((s) => placeKey(s.shiftId, s.roleId)) ?? [],
                    })),
                  })
                }
                options={people.map((p) => ({ value: p.crewMemberId, label: p.name, note: text(...freeWord(p.shifts)) }))}
                placeholder={text("ask.crew.names.search")}
                noneText={text("ask.crew.names.none", { name: supplier.name })}
                allText={text("ask.crew.names.all")}
              />
            </Field>
          </div>
        )
      )}
    </div>
  );
}
