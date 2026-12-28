// Het paneel Uitvragen (J16 4): a wide window, on a phone a sheet over the whole screen. Three parts under each
// other: the chosen places, who you ask, and sending, with a fixed bar at the bottom. Opslaan als concept keeps it at
// Wat op je wacht; Versturen saves and then sends through send-ask: every zzp'er gets his link, every supplier his
// request. A concept opens again as you left it.
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { errorText } from "~/core/data/functionError";
import { formatDay, formatMomentDate, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, DateInput, ErrorState, Field, Modal, NumberInput, Skeleton, Textarea, useToast } from "~/core/ui";
import {
  type AskError,
  type AskForm,
  checkAsk,
  emptyForm,
  fetchNetwork,
  formFromAsk,
  networkKey,
  parties,
  type Place,
  type ProjectAsk,
  saveAsk,
  sendAsk,
} from "~/modules/asks/asks";
import { NetworkList } from "~/modules/asks/components/NetworkList";

export interface AskPanelProps {
  open: boolean;
  projectId: string;
  /** Every open place of the project that is not asked yet. */
  places: Place[];
  /** The places chosen at Open plekken, or a concept to go on with. */
  start: { keys: string[] } | { ask: ProjectAsk };
  /** The roles of the project, for the filter on role. */
  roles: Array<{ id: string; name: string }>;
  /** A project lead: no suppliers. */
  lead: boolean;
  /** The open inquiry of the project: Versturen adds to it (ARCHITECTUUR 3.142), with its own message and day. */
  openAsk?: { sentAt: string | null } | null;
  onClose: () => void;
  onDone: () => void;
}

const errorKey: Record<AskError["key"], TextKey> = {
  noPlaces: "ask.send.error.noPlaces",
  nobody: "ask.send.error.nobody",
  empty: "ask.send.error.empty",
  message: "ask.send.error.message",
  feedbackBy: "ask.send.error.feedbackBy",
  feedbackByLate: "ask.send.error.feedbackByLate",
  tooMany: "ask.send.error.tooMany",
  lineMax: "ask.send.error.lineMax",
};

export function AskPanel({ open, projectId, places, start, roles, lead, openAsk = null, onClose, onDone }: AskPanelProps) {
  const text = useText();
  const toast = useToast();
  const draft = "ask" in start ? start.ask : null;
  // A concept keeps its own places, also when they are no longer counted as open and not asked.
  const all = useMemo(() => {
    if (!draft) return places;
    const known = new Set(places.map((p) => p.key));
    return places.concat(
      draft.items.flatMap((it) => {
        const key = it.shiftId ? `${it.shiftId}|${it.roleId}` : null;
        const like = places.find((p) => p.shiftId === it.shiftId);
        return key && !known.has(key) && like
          ? [{ ...like, key, roleId: it.roleId, open: it.slotCount }]
          : [];
      }),
    );
  }, [places, draft]);
  const [keys, setKeys] = useState<string[]>(() =>
    draft ? Object.keys(formFromAsk(draft).places) : "keys" in start ? start.keys : [],
  );
  const [form, setForm] = useState<AskForm>(() =>
    draft ? formFromAsk(draft) : emptyForm(all.filter((p) => "keys" in start && start.keys.includes(p.key))),
  );
  const [errors, setErrors] = useState<AskError[]>([]);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState<"draft" | "send" | null>(null);

  const chosen = all.filter((p) => keys.includes(p.key));
  const withCount = chosen.map((p) => ({ ...p, count: form.places[p.key] ?? p.open }));
  const shiftIds = [...new Set(chosen.map((p) => p.shiftId))];
  const network = useQuery({
    queryKey: networkKey(projectId, shiftIds),
    queryFn: () => fetchNetwork(projectId, shiftIds),
    enabled: open && shiftIds.length > 0,
    placeholderData: (previous) => previous,
  });
  const list = useMemo(() => (network.data ? parties(network.data) : []), [network.data]);
  const names = useMemo(
    () => new Map(list.flatMap((p) => [
      ...(p.worker ? [[p.worker.connectionId, p.name] as const] : []),
      ...(p.supplier ? [[p.supplier.supplierConnectionId, p.name] as const] : []),
    ])),
    [list],
  );
  const firstDay = chosen.map((p) => p.day).sort()[0] ?? null;
  const people = Object.keys(form.workers).length;
  const suppliers = Object.keys(form.suppliers).length;
  const total = withCount.reduce((n, p) => n + p.count, 0);
  const summary = (() => {
    const values = {
      people: text("ask.send.people", { count: people }),
      suppliers: text("ask.send.suppliers", { count: suppliers }),
      places: text("ask.send.places", { count: total }),
    };
    if (people > 0 && suppliers > 0) return text("ask.send.summary", values);
    if (suppliers > 0) return text("ask.send.summary.suppliers", values);
    return text("ask.send.summary.people", values);
  })();

  const remove = (key: string) => {
    setKeys((current) => current.filter((k) => k !== key));
    setForm((current) => {
      const next = { ...current.places };
      delete next[key];
      return { ...current, places: next };
    });
  };

  const submit = async (send: boolean) => {
    setFailure(null);
    const found = checkAsk(form, chosen, names);
    const blocking = send ? found : found.filter((e) => e.key === "noPlaces" || e.key === "message" || e.key === "tooMany");
    setErrors(blocking);
    if (blocking.length > 0) return;
    setBusy(send ? "send" : "draft");
    try {
      const saved = await saveAsk(projectId, draft?.id ?? null, form, chosen);
      if (!saved.ok) {
        setFailure(text(saved.code === "not_found" ? "common.error.notFound" : "common.error.generic"));
        return;
      }
      if (!send) {
        toast.confirm(text("ask.send.saved"));
        onDone();
        return;
      }
      const sent = await sendAsk(saved.inquiryId);
      if (!sent.ok) {
        const e = errorText(sent.error);
        setFailure(text(e.key, e.values));
        return;
      }
      toast.confirm(text(sent.data.merged ? "ask.send.merged" : "ask.send.done"));
      onDone();
    } catch {
      setFailure(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("ask.panel.title")}
      wide
      footer={
        <div className="flex w-full flex-col gap-2">
          {(errors.length > 0 || failure) && (
            <ul role="alert" className="m-0 flex list-none flex-col gap-1 p-0 text-[13px] leading-5 text-alert-fg">
              {errors.map((e, i) => (
                <li key={`${e.key}-${i}`}>
                  {text(errorKey[e.key], "name" in e ? { name: e.name } : "date" in e ? { date: formatDay(e.date) } : "count" in e ? { count: e.count } : undefined)}
                </li>
              ))}
              {failure && <li>{failure}</li>}
            </ul>
          )}
          {openAsk && (
            <p data-ask-merge="" className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("ask.panel.mergeInto", { date: openAsk.sentAt ? formatMomentDate(openAsk.sentAt) : "" })}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span data-ask-summary="" className="text-[13px] leading-5 font-medium">{summary}</span>
            <span className="flex flex-wrap gap-2">
              <Button disabled={busy !== null} onClick={() => void submit(false)}>{text("ask.send.draft")}</Button>
              <Button variant="primary" disabled={busy !== null} onClick={() => void submit(true)}>{text("ask.send.submit")}</Button>
            </span>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-8">
        <section aria-labelledby="ask-places" className="flex flex-col gap-3">
          <h3 id="ask-places" className="m-0 text-[15px] leading-6 font-semibold">{text("ask.panel.places")}</h3>
          {chosen.length === 0 ? (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.panel.places.none")}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
              {withCount.map((p) => (
                <li key={p.key} data-ask-chosen-place={p.key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-3">
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[14px] leading-5 font-medium">{p.roleName}</span>
                    <span className="text-[13px] leading-5 text-text-secondary">{p.whenLabel}</span>
                  </span>
                  <span className="flex w-full items-center gap-2 sm:w-auto">
                    <span className="min-w-0 flex-1 sm:w-64 sm:flex-none">
                      <Field label={text("ask.panel.place.count")} hint={text("ask.panel.place.max", { count: p.open })}>
                        <NumberInput
                          name={`ask-count-${p.key}`}
                          value={p.count}
                          min={1}
                          max={p.open}
                          onChange={(value) =>
                            setForm((current) => ({
                              ...current,
                              places: { ...current.places, [p.key]: Math.max(1, Math.min(p.open, value ?? 1)) },
                            }))
                          }
                        />
                      </Field>
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => remove(p.key)}>{text("ask.panel.place.remove")}</Button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="ask-who" className="flex flex-col gap-3">
          <h3 id="ask-who" className="m-0 text-[15px] leading-6 font-semibold">{text("ask.who.title")}</h3>
          {network.isError ? (
            <ErrorState
              title={text("common.state.failed.title")}
              body={text("common.state.failed.body")}
              onRetry={() => void network.refetch()}
            />
          ) : shiftIds.length > 0 && !network.data ? (
            <div aria-hidden="true" className="flex flex-col gap-2">
              <Skeleton shape="text" />
              <Skeleton shape="card" />
            </div>
          ) : (
            <NetworkList
              parties={list}
              projectId={projectId}
              roles={roles}
              places={withCount}
              form={form}
              lead={lead}
              onChange={(next) => setForm((current) => ({ ...current, ...next }))}
            />
          )}
        </section>

        {!openAsk && <section className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <Field label={text("ask.send.message")} hint={text("ask.send.message.hint")} optional>
            <Textarea name="ask-message" value={form.message} rows={3} onChange={(message) => setForm((c) => ({ ...c, message }))} />
          </Field>
          <Field label={text("ask.send.feedbackBy")} hint={text("ask.send.feedbackBy.hint")}>
            <DateInput
              name="ask-feedback"
              value={form.feedbackBy}
              min={today()}
              max={firstDay ?? undefined}
              onChange={(feedbackBy) => setForm((c) => ({ ...c, feedbackBy }))}
            />
          </Field>
        </section>}
      </div>
    </Modal>
  );
}
