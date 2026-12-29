// Wie vraag je (J16 4.2): the whole network in one list, by name. On top search, a filter on role, only who can on
// all chosen shifts, and Kies iedereen in deze lijst. Per party a line that folds open: closed the name, whether it is
// a zzp'er, crew or both, and in a word how his availability is; with a box to choose him. A zzp'er who also supplies
// crew stands here once, with Zelf and Met crew. What you choose stays chosen while you search or filter. Kordis ranks
// nobody and proposes nobody.
import "~/core/i18n/ask";
import { useMemo, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Checkbox, cx, Field, focusRing, Select, TextInput } from "~/core/ui";
import { FilteredEmpty } from "~/core/patterns";
import {
  type AskForm,
  canWord,
  defaultOff,
  type Party,
  partyKind,
  type Place,
} from "~/modules/asks/asks";
import { CrewLine } from "~/modules/asks/components/CrewLine";
import { PersonLine } from "~/modules/asks/components/PersonLine";

export interface NetworkListProps {
  parties: Party[];
  projectId: string;
  /** The roles of the project: for the filter. */
  roles: Array<{ id: string; name: string }>;
  /** The chosen places, with how many you look for. */
  places: Array<Place & { count: number }>;
  form: AskForm;
  onChange: (next: Pick<AskForm, "workers" | "suppliers">) => void;
  /** A project lead sees no suppliers, so no kind either. */
  lead: boolean;
}

export function NetworkList({ parties, projectId, roles, places, form, onChange, lead }: NetworkListProps) {
  const text = useText();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [allShifts, setAllShifts] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const shifts = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of places) if (!seen.has(p.shiftId)) seen.set(p.shiftId, p.whenLabel);
    return [...seen].map(([shiftId, label]) => ({ shiftId, label }));
  }, [places]);
  const shiftIds = shifts.map((s) => s.shiftId);

  const shown = parties.filter((p) => {
    if (search.trim() && !p.name.toLocaleLowerCase("nl").includes(search.trim().toLocaleLowerCase("nl"))) return false;
    if (role && !(p.worker?.roleIds.includes(role) || p.supplier?.roleIds.includes(role))) return false;
    if (allShifts) {
      if (!p.worker) return false;
      const w = canWord(p.worker, shiftIds);
      if (w.total === 0 || w.can < w.total) return false;
    }
    return true;
  });

  const chosen = (p: Party) =>
    (p.worker && !!form.workers[p.worker.connectionId]) || (p.supplier && !!form.suppliers[p.supplier.supplierConnectionId]);
  const count = Object.keys(form.workers).length + Object.keys(form.suppliers).length;

  const choose = (list: Party[], on: boolean) => {
    const workers = { ...form.workers };
    const suppliers = { ...form.suppliers };
    for (const p of list) {
      if (p.worker) {
        if (on) workers[p.worker.connectionId] ??= { off: defaultOff(p.worker, shiftIds) };
        else delete workers[p.worker.connectionId];
      }
      if (p.supplier && (!p.worker || !on)) {
        if (on) suppliers[p.supplier.supplierConnectionId] ??= { lines: {} };
        else delete suppliers[p.supplier.supplierConnectionId];
      }
    }
    onChange({ workers, suppliers });
  };
  const toggleOpen = (key: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  if (parties.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.who.empty")}</p>
        <Button size="sm" href={href("network")}>{text("ask.who.empty.link")}</Button>
      </div>
    );
  }

  return (
    <div data-network-list="" className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)]">
        <Field label={text("ask.who.search")}>
          <TextInput name="ask-search" value={search} onChange={setSearch} />
        </Field>
        <Field label={text("ask.who.role")}>
          <Select
            name="ask-role"
            value={role}
            onChange={setRole}
            options={[{ value: "", label: text("ask.who.role.all") }, ...roles.map((r) => ({ value: r.id, label: r.name }))]}
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Checkbox name="ask-all-shifts" checked={allShifts} onChange={setAllShifts}>
          {text("ask.who.allShifts")}
        </Checkbox>
        <span className="flex items-center gap-3">
          <span data-ask-who-count={count} className="text-[13px] leading-5 font-medium tabular-nums">
            {text("ask.who.chosen", { count })}
          </span>
          <Button size="sm" disabled={shown.length === 0} onClick={() => choose(shown, true)}>
            {text("ask.who.chooseAll")}
          </Button>
        </span>
      </div>
      {shown.length === 0 ? (
        <FilteredEmpty
          onReset={() => {
            setSearch("");
            setRole("");
            setAllShifts(false);
          }}
        />
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
          {shown.map((p) => {
            const isOpen = open.has(p.key);
            const kind = partyKind(p);
            const word = p.worker ? canWord(p.worker, shiftIds) : null;
            const canText = word
              ? word.total > 0 && word.can === word.total
                ? text("ask.who.can.all")
                : word.can === 0
                  ? text("ask.who.can.none")
                  : text("ask.who.can.some", { count: word.can, total: word.total })
              : null;
            const crewChoice = p.supplier ? (form.suppliers[p.supplier.supplierConnectionId] ?? null) : null;
            return (
              <li key={p.key} data-party={p.key} data-chosen={chosen(p) ? "" : undefined} className={cx(chosen(p) && "bg-interactive-subtle/40")}>
                <div className="flex min-h-12 items-center justify-between gap-3 px-3 py-2">
                  <Checkbox name={`ask-choose-${p.key}`} checked={!!chosen(p)} onChange={(on) => choose([p], on)}>
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-medium">{p.name}</span>
                      {!lead && <span className="text-[13px] text-text-secondary">{text(`ask.who.kind.${kind}`)}</span>}
                      {canText && <span className="text-[13px] text-text-secondary">{canText}</span>}
                    </span>
                  </Checkbox>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={text("ask.who.details", { name: p.name })}
                    onClick={() => toggleOpen(p.key)}
                    className={cx("flex size-9 flex-none items-center justify-center rounded-md hover:bg-surface-sunken", focusRing)}
                  >
                    <svg aria-hidden="true" viewBox="0 0 12 12" className={cx("size-3 text-text-muted transition-transform duration-[120ms]", isOpen && "rotate-90")}>
                      <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                </div>
                {isOpen && (
                  <div className="flex flex-col gap-4 border-t border-border-subtle px-3 py-3 sm:pl-10">
                    {p.worker && (
                      <section className="flex flex-col gap-2">
                        {kind === "both" && <h4 className="m-0 text-[13px] leading-5 font-semibold">{text("ask.worker.self")}</h4>}
                        <PersonLine
                          worker={p.worker}
                          shifts={shifts}
                          choice={form.workers[p.worker.connectionId] ?? null}
                          onChange={(c) => onChange({ workers: { ...form.workers, [p.worker!.connectionId]: c }, suppliers: form.suppliers })}
                        />
                      </section>
                    )}
                    {p.supplier && (
                      <section className="flex flex-col gap-2">
                        {kind === "both" && (
                          <Checkbox
                            name={`ask-crew-${p.key}`}
                            checked={!!crewChoice}
                            onChange={(on) => {
                              const suppliers = { ...form.suppliers };
                              if (on) suppliers[p.supplier!.supplierConnectionId] = { lines: {} };
                              else delete suppliers[p.supplier!.supplierConnectionId];
                              onChange({ workers: form.workers, suppliers });
                            }}
                          >
                            <span className="font-semibold">{text("ask.worker.withCrew")}</span>
                          </Checkbox>
                        )}
                        <CrewLine
                          supplier={p.supplier}
                          projectId={projectId}
                          places={places}
                          selfOff={
                            p.worker
                              ? {
                                  name: p.worker.name,
                                  // The shifts he is not asked for himself: busy, held, on the project, or unticked.
                                  shiftIds: form.workers[p.worker.connectionId]?.off ?? defaultOff(p.worker, shiftIds),
                                }
                              : undefined
                          }
                          choice={crewChoice}
                          onChange={(c) => onChange({ workers: form.workers, suppliers: { ...form.suppliers, [p.supplier!.supplierConnectionId]: c } })}
                        />
                      </section>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
