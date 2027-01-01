// Mensen of plekken vragen (J16, O.49b, ARCHITECTUUR 3.182, as in the proef): Wie vraag je at the left, Nog open and Je
// bericht at the right, on a phone below. The bar at the bottom says who and what. Versturen saves a concept and sends
// it: it goes into the one inquiry of the project, and who was asked already only gets what is new. At an open place
// (focus) you see who does that role. Kordis fills nothing in by itself and ranks nobody: the list is by name.
import "~/core/i18n/ask";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { errorText } from "~/core/data/functionError";
import { formatDay, formatShortDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { PageBar } from "~/core/layout";
import { FilteredEmpty } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Accordion, Button, Card, cx, DateInput, ErrorState, Field, focusRing, Select, Skeleton, Textarea, useToast } from "~/core/ui";
import { inputClass } from "~/core/ui/inputStyle";
import { defaultFeedbackBy, fetchNetwork, networkKey, parties, type Party, type Place, type ProjectAsk, sendAsk, updateAskMessage } from "~/modules/asks/asks";
import { ComposeParty } from "~/modules/asks/components/ComposeParty";
import { OpenPlacesCard } from "~/modules/asks/components/OpenPlacesCard";
import {
  askedOf,
  type AskErrors,
  type AskForm,
  askPayload,
  checkAsk,
  emptyForm,
  feedbackDay,
  formFromAsk,
  isChosen,
  liveForm,
  pick,
  saveAsk,
} from "~/modules/asks/compose";

export interface AskComposeProps {
  projectId: string;
  /** Every place of the project, in the order of the shifts. */
  places: Array<Place & { asked: number; yes: number }>;
  roles: Array<{ id: string; name: string }>;
  /** The sent inquiry of the project: this goes into it. */
  running: ProjectAsk | null;
  /** A concept to go on with. */
  draft: ProjectAsk | null;
  /** The open places it is about, by key: only who does those roles. */
  focus: string[];
  /** A connection to start with, chosen as if ticked (Inhuren from the network). */
  startWith?: string | null;
  /** Puts Annuleren and Versturen in the bar at the bottom of the page. */
  setBar?: (bar: PageBar | null) => void;
  /** Back to Lopend; left out when there is nothing to go back to. */
  onCancel?: () => void;
  /** After sending or saving: reads the page again. */
  onDone: () => Promise<void>;
  /** A place was filled meanwhile: reads the places again. */
  onStale: () => Promise<void>;
}

export function AskCompose({ projectId, places: all, roles, running, draft, focus: start, startWith = null, setBar, onCancel, onDone, onStale }: AskComposeProps) {
  const text = useText();
  const toast = useToast();
  const [focus, setFocus] = useState<string[] | null>(start.length > 0 ? start : null);
  const [form, setForm] = useState<AskForm>(() => ({
    ...(draft ? formFromAsk(draft) : emptyForm()),
    // One inquiry has one message: that of the running one.
    ...(running ? { message: running.message ?? "", feedbackBy: undefined } : {}),
  }));
  const [show, setShow] = useState("");
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState<AskErrors>({});
  const [busy, setBusy] = useState(false);
  // A concept saved while sending failed: the next try goes on with that one.
  const saved = useRef(draft?.id ?? null);

  const [now] = useState(() => new Date());
  const places = useMemo(() => all.filter((p) => p.open > 0 && new Date(p.startsAt) > now), [all, now]);
  const shiftIds = [...new Set(places.map((p) => p.shiftId))];
  const network = useQuery({ queryKey: networkKey(projectId, shiftIds), queryFn: () => fetchNetwork(projectId, shiftIds) });
  const list = useMemo(() => (network.data ? parties(network.data) : []), [network.data]);
  const asked = useMemo(() => askedOf(running), [running]);
  // Inhuren from the network: that person ticked once the list is there, as if the planner did it. Set while
  // rendering, once, so the first paint already shows him chosen.
  const [started, setStarted] = useState(false);
  if (!started && startWith && list.length > 0) {
    setStarted(true);
    const party = list.find((p) => p.worker?.connectionId === startWith || p.supplier?.supplierConnectionId === startWith);
    if (party) setForm((f) => pick(party, places, asked, focus, f));
  }
  const roleNames = new Map(roles.map((r) => [r.id, r.name]));

  const live = liveForm(form, list, places, asked);
  const chosen = list.filter((p) => isChosen(p, live));
  const payload = askPayload(live, places);
  const day = feedbackDay(form, running, payload.lines.length > 0 ? payload.lines : places, now);
  const messageChanged = !running || form.message.trim() !== (running.message ?? "") || day !== running.feedbackBy;

  const focusPlaces = focus ? all.filter((p) => focus.includes(p.key)) : [];
  const focusRoles = focusPlaces.map((p) => p.roleId);
  const does = (p: Party, roleIds: string[]) => [...(p.worker?.roleIds ?? []), ...(p.supplier?.roleIds ?? [])].some((r) => roleIds.includes(r));
  const query = search.trim().toLocaleLowerCase("nl");
  const shown = list.filter(
    (p) =>
      (!focus || does(p, focusRoles)) &&
      (show === "" || (show === "crew" ? p.supplier !== null : does(p, [show]))) &&
      `${p.name} ${p.worker?.businessName ?? ""}`.toLocaleLowerCase("nl").includes(query),
  );
  const unasked = places.filter((p) => p.asked + p.yes === 0);

  const failed = (code: string, field?: string) => {
    if (field === "items") {
      toast.problem(text("ask.send.error.placeTaken"));
      return onStale();
    }
    toast.problem(text(code === "not_found" ? "common.error.notFound" : "common.error.generic"));
  };

  const submit = async (send: boolean) => {
    if (busy) return;
    const found = checkAsk(form.message, day, payload.lines, now);
    // The day of the running inquiry is only checked when you change it.
    const blocking: AskErrors = {
      message: found.message,
      tooMany: found.tooMany,
      ...(send && messageChanged ? { feedbackBy: found.feedbackBy, late: found.late } : {}),
    };
    setErrors(blocking);
    if (blocking.tooMany) toast.problem(text("ask.send.error.tooMany", { count: blocking.tooMany }));
    if (Object.values(blocking).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-ask-message] [aria-invalid]")?.focus());
      return;
    }
    setBusy(true);
    try {
      const first = payload.lines.map((p) => p.day).sort()[0] ?? null;
      const result = await saveAsk(projectId, saved.current, payload, form.message, running || !day || found.feedbackBy ? defaultFeedbackBy(first, now) : day);
      if (!result.ok) {
        await failed(result.code, result.field);
        return;
      }
      saved.current = result.inquiryId;
      if (send) {
        // First the message, so who is new reads it as it is now.
        if (running?.canAct && messageChanged && day) {
          const changed = await updateAskMessage(running.id, form.message.trim() || null, day);
          if (!changed.ok) {
            const e = errorText(changed.error);
            toast.problem(text(e.key, e.values));
            return;
          }
        }
        const sent = await sendAsk(result.inquiryId);
        if (!sent.ok) {
          const e = errorText(sent.error);
          toast.problem(text(e.key, e.values));
          return;
        }
        toast.confirm(text(sent.data.merged ? "ask.send.merged" : "ask.send.done"));
      } else {
        toast.confirm(text("ask.send.saved"));
      }
      await onDone();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  };

  // The bar holds on to words and numbers; what the buttons do is always that of the last render.
  const act = useRef({ submit, onCancel });
  useEffect(() => {
    act.current = { submit, onCancel };
  });
  const names = chosen.map((p) => p.name);
  const strong =
    names.length === 0
      ? text("ask.send.nobody")
      : names.length === 1
        ? names[0]
        : names.length <= 3
          ? text("ask.send.names", { names: names.slice(0, -1).join(", "), last: names.at(-1) ?? "" })
          : text("ask.send.more", { names: names.slice(0, 2).join(", "), count: names.length - 2 });
  const shifts = Object.values(live.workers).reduce((n, on) => n + on.length, 0);
  const people = Object.values(live.crews).reduce((n, c) => n + Object.values(c.counts).reduce((m, x) => m + x, 0), 0);
  const what = [shifts > 0 ? text("ask.send.shifts", { count: shifts }) : null, people > 0 ? text("ask.crew.sum", { count: people }) : null].filter(Boolean);
  const muted = what.length === 2 ? text("ask.send.names", { names: what[0] as string, last: what[1] as string }) : (what[0] ?? undefined);
  const send = names.length > 0 ? text("ask.send.to", { count: names.length }) : text("ask.send.submit");
  const cancel = onCancel ? text("common.cancel") : null;
  const none = names.length === 0;
  useEffect(() => {
    setBar?.({
      summary: { strong, muted },
      primary: { label: send, disabled: none, loading: busy, onClick: () => void act.current.submit(true) },
      secondary: cancel ? { label: cancel, onClick: () => act.current.onCancel?.() } : undefined,
    });
  }, [setBar, strong, muted, send, none, busy, cancel]);
  useEffect(() => () => setBar?.(null), [setBar]);

  const [near] = focusPlaces;
  return (
    <div data-ask-compose="">
      {onCancel && (
        // Back to Lopend, the people you asked, without scrolling down to the bar.
        <button
          type="button"
          onClick={onCancel}
          className={cx(
            "mb-3 inline-flex items-center gap-1.5 self-start border-0 bg-transparent p-0 text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover",
            focusRing,
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {text("ask.compose.back")}
        </button>
      )}
      <h2 className="m-0 mb-3.5 text-[18px] leading-6 font-semibold">{text("ask.compose.title")}</h2>
      <p className="m-0 mb-3.5 max-w-[760px] text-[14px] leading-[22px] text-text-secondary">{text("ask.compose.lead")}</p>
      {focus && near && (
        <div
          data-ask-focus=""
          className="mb-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-surface-tint-strong px-3.5 py-2.5 text-[13.5px] leading-5"
        >
          <span>
            {focusPlaces.length === 1
              ? text("ask.compose.focus", { shift: [formatShortDay(near.day), near.shiftName].filter(Boolean).join(", "), role: near.roleName })
              : text("ask.compose.focusMany")}
          </span>
          <Button variant="link" onClick={() => setFocus(null)}>
            {text("ask.compose.showAll")}
          </Button>
        </div>
      )}
      <div className="grid items-start gap-3.5 min-[960px]:grid-cols-[minmax(0,1fr)_320px]">
        <Card
          title={text("ask.who.title")}
          count={text("ask.who.chosen", { count: names.length })}
          as="h2"
          region
          flush
          action={
            <span className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <Select
                name="ask-show"
                size="sm"
                label={text("ask.who.filter")}
                value={show}
                onChange={setShow}
                options={[
                  { value: "", label: text("ask.who.filter.all") },
                  ...roles.map((r) => ({ value: r.id, label: r.name })),
                  ...(list.some((p) => p.supplier) ? [{ value: "crew", label: text("ask.who.filter.crew") }] : []),
                ]}
              />
              <span className="relative min-w-0 flex-1 sm:w-[218px] sm:flex-none">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-secondary"
                >
                  <path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.6-1.4L14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  name="ask-search"
                  aria-label={text("ask.who.search")}
                  placeholder={text("ask.who.search")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className={cx(inputClass, "h-[30px] w-full pr-2.5 pl-8 text-[13px]")}
                />
              </span>
            </span>
          }
          footer={
            shown.some((p) => !isChosen(p, live)) && places.length > 0 ? (
              <Button
                variant="link"
                onClick={() => setForm((f) => shown.filter((p) => !isChosen(p, live)).reduce((next, p) => pick(p, places, asked, focus, next), f))}
              >
                {text("ask.who.chooseAll")}
              </Button>
            ) : undefined
          }
        >
          {places.length === 0 && <p className="m-0 px-5 py-4 text-[14px] leading-[22px] text-text-secondary">{text("ask.compose.full")}</p>}
          {network.isError ? (
            <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void network.refetch()} />
          ) : network.isPending ? (
            <div aria-hidden="true" className="flex flex-col gap-2 p-5">
              <Skeleton shape="text" />
              <Skeleton shape="text" />
            </div>
          ) : list.length === 0 ? (
            <p className="m-0 px-5 py-4 text-[14px] leading-[22px]">
              {text("ask.who.empty")}{" "}
              <Button variant="link" href={href("network")}>
                {text("ask.who.empty.link")}
              </Button>
            </p>
          ) : shown.length === 0 ? (
            <FilteredEmpty
              onReset={() => {
                setSearch("");
                setShow("");
                setFocus(null);
              }}
            />
          ) : (
            <Accordion bare variant="rows">
              {shown.map((p) => (
                <ComposeParty
                  key={p.key}
                  party={p}
                  projectId={projectId}
                  all={all}
                  places={places}
                  roleNames={roleNames}
                  asked={asked}
                  focus={focus}
                  form={form}
                  live={live}
                  onChange={setForm}
                />
              ))}
            </Accordion>
          )}
        </Card>
        <div className="flex flex-col gap-3.5">
          <OpenPlacesCard roles={roles} unasked={unasked} />
          <Card title={text("ask.send.title")} as="h2" region>
            <div data-ask-message="" className="flex flex-col gap-4">
              {(!running || running.canAct) && (
                <>
                  <Field label={text("ask.send.message")} error={errors.message ? text("ask.send.error.message") : undefined}>
                    <Textarea name="ask-message" rows={3} value={form.message} onChange={(message) => setForm((f) => ({ ...f, message }))} />
                  </Field>
                  <Field
                    label={text("ask.send.feedbackBy")}
                    tip={<HelpTip text={text("ask.send.feedbackBy.hint")} article="vast-tot" />}
                    error={
                      errors.feedbackBy
                        ? text("ask.send.error.feedbackBy")
                        : errors.late
                          ? text("ask.send.error.feedbackByLate", { date: formatDay(errors.late) })
                          : undefined
                    }
                  >
                    <DateInput name="ask-feedback" value={day} min={today()} onChange={(feedbackBy) => setForm((f) => ({ ...f, feedbackBy }))} />
                  </Field>
                </>
              )}
              {running && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.send.running")}</p>}
              <span>
                <Button variant="link" disabled={none || busy} onClick={() => void submit(false)}>
                  {text("ask.send.draft")}
                </Button>
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
