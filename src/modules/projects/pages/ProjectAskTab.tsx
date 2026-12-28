// Uitvragen, step 2 of the project (J16, BOUWPLAN U.4, ARCHITECTUUR 3.135): who can come? The planner asks his whole
// network at once. On top what waits on you, then the open places that are not asked yet to choose, then what came
// back per inquiry. A place stays open until someone stands on it, also when it is asked (U.9): under it stands whom
// it is asked from, and how many can. A sent inquiry stays workable: people and places can be added, a recipient
// changed or taken out, the message and the day changed. Uitvragen opens the panel (AskPanel) for zzp'ers and suppliers together. ?uitvraag=<id> opens that
// inquiry at Wat er binnenkwam, ?uitvraag=nieuw the panel; so /uitvragen/:id, an old address on Inhuur and a
// notification land here. Akkoord is the next step, Inplannen. Kordis fills nothing by itself and ranks nobody.
import "~/core/i18n/ask";
import "~/core/i18n/hire";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { errorText } from "~/core/data/functionError";
import { formatDay, formatMomentDate, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useShiftText, WaitingList } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, Checkbox, ConfirmDialog, cx, ErrorState, focusRing, InlineNotice, Skeleton, useToast } from "~/core/ui";
import {
  AddLinesDialog,
  AddPeopleDialog,
  askedOf,
  AskPanel,
  type AskRecipient,
  AskSent,
  type AskSupplier,
  asksKey,
  closeAsk,
  discardAsk,
  EditMessageDialog,
  EditRecipientDialog,
  fetchProjectAsks,
  MorePlaces,
  type Place,
  placeKey,
  type ProjectAsk,
  remindAsk,
  RemoveRecipientDialog,
  SupplierCountDialog,
  waitingOf,
} from "~/modules/asks";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { openPlaces } from "~/modules/projects/team";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

export default function ProjectAskTab() {
  const text = useText();
  const toast = useToast();
  const shiftText = useShiftText();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(project.id, orgId);
  const asks = useQuery({ queryKey: asksKey(project.id), queryFn: () => fetchProjectAsks(project.id) });
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // A day folds open and shut (3.138). Null: as it starts, open with up to five days, else shut.
  const [openDays, setOpenDays] = useState<Set<string> | null>(null);
  const [panel, setPanel] = useState<{ keys: string[] } | { ask: ProjectAsk } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState<ProjectAsk | null>(null);
  const [closing, setClosing] = useState<ProjectAsk | null>(null);
  const [more, setMore] = useState<AskSupplier | null>(null);
  // A sent inquiry stays workable (U.9): one dialog at a time.
  const [work, setWork] = useState<
    | { kind: "edit"; ask: ProjectAsk; recipient: AskRecipient }
    | { kind: "remove"; who: { recipient: AskRecipient } | { supplier: AskSupplier } }
    | { kind: "count"; supplier: AskSupplier }
    | { kind: "people" | "lines" | "message"; ask: ProjectAsk }
    | null
  >(null);

  // ?uitvraag=nieuw opens the panel, ?uitvraag=<id> that inquiry; closing the panel clears the address.
  const asked = params.get("uitvraag");
  const shownId = openId ?? (asked && asked !== "nieuw" ? asked : null);
  const shownPanel = panel ?? (asked === "nieuw" ? { keys: [] } : null);
  const clearAddress = () => {
    if (!asked) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("uitvraag");
        next.delete("verbinding");
        return next;
      },
      { replace: true },
    );
  };
  useEffect(() => {
    if (shownId) document.querySelector(`[data-ask-item="${shownId}"]`)?.closest("li")?.scrollIntoView?.({ block: "nearest" });
  }, [shownId, asks.data]);

  const lead = project.viewer === "project_lead";
  const canHire =
    party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: lead });

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: asksKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: planningKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: projectKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: ["askNetwork", project.id] }),
      queryClient.invalidateQueries({ queryKey: ["inquiries"] }),
    ]);
  };

  if (planning.isError || roles.isError || asks.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void Promise.all([planning.refetch(), roles.refetch(), asks.refetch()])}
      />
    );
  }
  if (!planning.data || !roles.data || !orgId || asks.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" />
        <Skeleton shape="card" />
      </div>
    );
  }

  const plan = planning.data;
  const canEdit = plan.open && !project.archivedAt;
  if (roles.data.length === 0 || plan.shifts.length === 0) {
    // Asking goes per shift: first the roles and the shifts in Opzet (J16 8).
    return (
      <InlineNotice
        variant="neutral"
        title={text(roles.data.length === 0 ? "ask.noRoles" : "ask.noShifts")}
        action={
          <Button size="sm" href={href("projectRoles", { id: project.id })}>
            {text("team.noDays.link.setup")}
          </Button>
        }
      />
    );
  }

  const roleNames = new Map(roles.data.map((r) => [r.id, r.name]));
  // Every place per day, in the order of the shifts; the open ones stand under Open plekken.
  const allPlaces: Array<Place & { yes: number }> = [...plan.shifts]
    .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))
    .flatMap((shift) =>
      shift.needs
        .map((need) => ({
          key: placeKey(shift.id, need.roleId),
          shiftId: shift.id,
          roleId: need.roleId,
          day: shift.day,
          startsAt: shift.startsAt,
          roleName: roleNames.get(need.roleId) ?? "",
          shiftLabel: shiftText(shift),
          whenLabel: `${formatShortDay(shift.day)} · ${shiftText(shift)}`,
          open: openPlaces(shift, need.roleId),
          yes: need.yes ?? 0,
        })),
    );
  const places = allPlaces.filter((p) => p.open > 0);
  const placeOf = (shiftId: string, roleId: string) => allPlaces.find((p) => p.shiftId === shiftId && p.roleId === roleId);
  const days = [...new Set(places.map((p) => p.day))];
  const toggle = (keys: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const k of keys) {
        if (on) next.add(k);
        else next.delete(k);
      }
      return next;
    });
  // An inquiry everyone was removed from, without a supplier, is nothing: it is not shown or counted (ARCHITECTUUR 3.144).
  const list = (asks.data ?? []).filter((a) => !a.empty);
  // One inquiry per project (ARCHITECTUUR 3.142): Versturen adds to the open one, the oldest if there are more.
  const openAsk =
    list
      .filter((a) => a.state === "sent")
      .sort((x, y) => (x.sentAt ?? "").localeCompare(y.sentAt ?? ""))[0] ?? null;

  const done = async () => {
    setPanel(null);
    clearAddress();
    setSelected(new Set());
    await refresh();
  };
  const remind = async (ask: ProjectAsk, to: { recipient: AskRecipient } | { supplier: AskSupplier }) => {
    const result = await remindAsk(
      ask.id,
      "recipient" in to ? { recipientId: to.recipient.recipientId } : { requestId: to.supplier.requestId ?? "" },
    );
    if (!result.ok) {
      const e = result.error.reason === "reminded" ? { key: "status.step.remindLimit" as const, values: undefined } : errorText(result.error);
      toast.problem(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.recipient.remind.done", { name: "recipient" in to ? to.recipient.name : to.supplier.name }));
    await refresh();
  };

  const waiting = waitingOf(list).map((w) => {
    const key = `${w.kind}-${w.ask.id}-${"recipient" in w ? w.recipient.recipientId : "supplier" in w ? (w.supplier.requestId ?? "") : ""}`;
    const date = w.ask.sentAt ? formatMomentDate(w.ask.sentAt) : "";
    switch (w.kind) {
      case "draft":
        return {
          key,
          text: text("ask.waiting.draft", { date: formatMomentDate(w.ask.updatedAt) }),
          action: canEdit && canHire && w.ask.canAct ? (
            <Button size="sm" onClick={() => setPanel({ ask: w.ask })}>{text("ask.waiting.draft.action")}</Button>
          ) : null,
        };
      case "answers":
        return {
          key,
          text: text("ask.waiting.answers", { count: w.count, date }),
          action: <Button size="sm" onClick={() => setOpenId(w.ask.id)}>{text("ask.waiting.view")}</Button>,
        };
      case "names":
        return {
          key,
          text: text("ask.waiting.names", { supplier: w.supplier.name, date }),
          action: <Button size="sm" onClick={() => setOpenId(w.ask.id)}>{text("ask.waiting.view")}</Button>,
        };
      case "lapsing":
        return {
          key,
          text: text("ask.waiting.lapsing", { name: w.recipient.name, date: formatShortDay(w.recipient.lapsesOn ?? "") }),
          action: <Button size="sm" href={href("projectTeam", { id: project.id })}>{text("ask.waiting.lapsing.action")}</Button>,
        };
      case "notSupplied": {
        const again = (w.supplier.unavailablePlaces ?? [])
          .map((p) => placeKey(p.shiftId, p.roleId))
          .filter((k) => places.some((p) => p.key === k));
        return {
          key,
          text: text("ask.waiting.notSupplied", { supplier: w.supplier.name, count: w.supplier.unavailable ?? 0 }),
          action: canEdit && canHire && again.length > 0 ? (
            <Button size="sm" onClick={() => setPanel({ keys: again })}>{text("ask.waiting.notSupplied.action")}</Button>
          ) : null,
        };
      }
    }
  });

  const chosenPlaces = places.filter((p) => selected.has(p.key));
  // Al gevraagd aan ... · ... kan er 1 niet leveren: whom a place is asked from, at most three names.
  const askedLine = (p: Place) => {
    const a = askedOf(list, p.shiftId, p.roleId);
    const parts: string[] = [];
    if (a.names.length > 0) {
      const shown = a.names.slice(0, 3).join(", ");
      parts.push(a.names.length > 3 ? text("ask.places.askedMore", { names: shown, count: a.names.length - 3 }) : text("ask.places.asked", { names: shown }));
    }
    for (const n of a.notSupplied) parts.push(text("ask.places.notSupplied", { supplier: n.supplier, count: n.count }));
    return parts.join(" · ");
  };
  const workDone = async () => {
    setWork(null);
    await refresh();
  };

  return (
    <div data-tab="ask" className="flex flex-col gap-6">
      {project.archivedAt ? (
        <InlineNotice variant="neutral" title={text("ask.archived")} />
      ) : !plan.open ? (
        <InlineNotice
          variant="neutral"
          title={text("ask.closed")}
          action={
            party.status === "ready" && party.party.role === "owner" ? (
              <Button size="sm" href={href("settingsModules")}>{text("common.error.cannotHire.link")}</Button>
            ) : undefined
          }
        />
      ) : (
        <p className="m-0 max-w-[720px] text-[14px] leading-[22px] text-text-secondary">{text("ask.lead")}</p>
      )}

      <WaitingList title={text("ask.waiting.title")} items={waiting} />

      <Card
        title={text("ask.places.title")}
        as="h2"
        region
        flush
        footer={
          places.length > 0 && canEdit ? (
            <>
              {selected.size > 0 && (
                <span className="flex items-center gap-2">
                  <span data-ask-chosen={chosenPlaces.length} className="text-[13px] leading-5 font-medium">
                    {text("ask.places.chosen", { count: chosenPlaces.length })}
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>{text("ask.places.clear")}</Button>
                </span>
              )}
              {canHire && (
                <span className="ml-auto">
                  <Button size="sm" variant="primary" disabled={chosenPlaces.length === 0} onClick={() => setPanel({ keys: chosenPlaces.map((p) => p.key) })}>
                    {text("ask.places.ask")}
                  </Button>
                </span>
              )}
            </>
          ) : undefined
        }
      >
        {places.length === 0 ? (
          <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">{text("ask.places.none")}</p>
        ) : (
          <div className="flex flex-col">
            {canEdit && (
              <div data-ask-all="" className="flex min-h-11 items-center border-b border-border-subtle py-2 pr-4 pl-11">
                <Checkbox
                  name="ask-all"
                  checked={places.every((p) => selected.has(p.key))}
                  onChange={(on) => toggle(places.map((p) => p.key), on)}
                >
                  <span className="font-medium">{text("ask.places.all")}</span>
                </Checkbox>
              </div>
            )}
            {days.map((day) => {
              const ofDay = places.filter((p) => p.day === day);
              const all = ofDay.every((p) => selected.has(p.key));
              const isOpen = openDays ? openDays.has(day) : days.length <= 5;
              const flip = () => {
                const next = new Set(openDays ?? (days.length <= 5 ? days : []));
                if (next.has(day)) next.delete(day);
                else next.add(day);
                setOpenDays(next);
              };
              return (
                <section key={day} data-ask-day={day} data-open={isOpen ? "" : undefined} className="border-b border-border-subtle last:border-b-0">
                  <div className="flex min-h-11 items-center gap-2 bg-surface-sunken/60 px-4 py-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={formatDay(day)}
                      onClick={flip}
                      className={cx("-ml-1 grid size-6 flex-none place-items-center rounded-sm text-text-muted hover:text-text-primary", focusRing)}
                    >
                      <svg aria-hidden="true" viewBox="0 0 12 12" className={cx("size-3 transition-transform duration-[120ms] ease-out", isOpen && "rotate-90")}>
                        <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </button>
                    {canEdit ? (
                      <Checkbox name={`ask-day-${day}`} checked={all} onChange={(on) => toggle(ofDay.map((p) => p.key), on)}>
                        <span className="font-semibold">{formatDay(day)}</span>
                      </Checkbox>
                    ) : (
                      <span className="text-[14px] leading-5 font-semibold">{formatDay(day)}</span>
                    )}
                    {!isOpen && (
                      <span className="ml-auto text-[13px] leading-5 whitespace-nowrap text-text-secondary tabular-nums">
                        {text("ask.places.dayCount", { count: ofDay.length, open: ofDay.reduce((n, p) => n + p.open, 0) })}
                      </span>
                    )}
                  </div>
                  {isOpen && <ul className="m-0 list-none p-0">
                    {ofDay.map((p) => {
                      const chosen = selected.has(p.key);
                      const asked = askedLine(p);
                      const label = (
                        <span className="flex flex-col">
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-medium">{p.roleName}</span>
                            <span className="text-text-secondary">{p.shiftLabel}</span>
                          </span>
                          {asked && <span data-ask-asked="" className="text-[13px] leading-5 text-text-secondary">{asked}</span>}
                        </span>
                      );
                      return (
                        <li
                          key={p.key}
                          data-ask-place={p.key}
                          data-chosen={chosen ? "" : undefined}
                          className={cx(
                            "flex min-h-12 items-center justify-between gap-3 border-t border-border-subtle px-4 py-2 pl-[68px] max-sm:flex-col max-sm:items-start max-sm:gap-1 max-sm:pl-4",
                            chosen && "bg-interactive-subtle",
                          )}
                        >
                          {canEdit ? (
                            <Checkbox name={`ask-${p.key}`} checked={chosen} onChange={(on) => toggle([p.key], on)}>
                              {label}
                            </Checkbox>
                          ) : (
                            <span className="text-[14px] leading-[22px]">{label}</span>
                          )}
                          <span className="flex shrink-0 items-center gap-3 max-sm:pl-8">
                            {p.yes > 0 && (
                              <span data-ask-yes={p.yes} className="rounded-full bg-interactive-subtle px-2.5 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap tabular-nums">
                                {text("ask.places.yes", { count: p.yes })}
                              </span>
                            )}
                            <span className="text-[13px] leading-5 font-semibold whitespace-nowrap text-accent-pink-fg tabular-nums">
                              {text("ask.places.open", { count: p.open })}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>}
                </section>
              );
            })}
          </div>
        )}
      </Card>

      <AskSent
        asks={list}
        openId={shownId}
        canEdit={canEdit}
        lead={lead}
        onContinue={(ask) => setPanel({ ask })}
        onDiscard={setDiscarding}
        onClose={setClosing}
        onRemind={(ask, to) => void remind(ask, to)}
        onMore={(_ask, supplier) => {
          if (chosenPlaces.length === 0) toast.problem(text("ask.more.choose"));
          else setMore(supplier);
        }}
        onEdit={(ask, recipient) => setWork({ kind: "edit", ask, recipient })}
        onRemove={(_ask, who) => setWork({ kind: "remove", who })}
        onCount={(_ask, supplier) => setWork({ kind: "count", supplier })}
        onAddPeople={(ask) => setWork({ kind: "people", ask })}
        onAddLines={(ask) => setWork({ kind: "lines", ask })}
        hasNewPlaces={(ask) => places.some((p) => !ask.items.some((it) => it.shiftId === p.shiftId && it.roleId === p.roleId))}
        onEditMessage={(ask) => setWork({ kind: "message", ask })}
      />

      <div className="flex justify-end">
        <Button href={href("projectTeam", { id: project.id })}>{text("ask.next")}</Button>
      </div>

      {shownPanel && canEdit && (
        <AskPanel
          open
          projectId={project.id}
          places={places}
          start={shownPanel}
          roles={roles.data.map((r) => ({ id: r.id, name: r.name }))}
          lead={lead}
          openAsk={openAsk ? { sentAt: openAsk.sentAt } : null}
          onClose={() => {
            setPanel(null);
            clearAddress();
          }}
          onDone={() => void done()}
        />
      )}
      {more && (
        <MorePlaces
          supplier={more}
          places={chosenPlaces}
          onClose={() => setMore(null)}
          onDone={() => {
            setMore(null);
            void done();
          }}
        />
      )}
      {work?.kind === "edit" && (
        <EditRecipientDialog ask={work.ask} recipient={work.recipient} placeOf={placeOf} onClose={() => setWork(null)} onDone={() => void workDone()} />
      )}
      {work?.kind === "remove" && <RemoveRecipientDialog who={work.who} onClose={() => setWork(null)} onDone={() => void workDone()} />}
      {work?.kind === "count" && (
        <SupplierCountDialog supplier={work.supplier} placeOf={placeOf} onClose={() => setWork(null)} onDone={() => void workDone()} />
      )}
      {work?.kind === "people" && (
        <AddPeopleDialog
          ask={work.ask}
          projectId={project.id}
          roles={roles.data.map((r) => ({ id: r.id, name: r.name }))}
          placeOf={placeOf}
          onClose={() => setWork(null)}
          onDone={() => void workDone()}
        />
      )}
      {work?.kind === "lines" && <AddLinesDialog ask={work.ask} places={places} onClose={() => setWork(null)} onDone={() => void workDone()} />}
      {work?.kind === "message" && <EditMessageDialog ask={work.ask} onClose={() => setWork(null)} onDone={() => void workDone()} />}
      {discarding && (
        <ConfirmDialog
          open
          onClose={() => setDiscarding(null)}
          title={text("ask.discard.title")}
          body={<p className="m-0">{text("ask.discard.body")}</p>}
          confirmVerb={text("ask.discard.confirm")}
          variant="danger"
          onConfirm={async () => {
            const result = await discardAsk(discarding.id);
            if (result.code !== "ok") throw new Error(result.code);
            toast.confirm(text("ask.discard.done"));
            await refresh();
          }}
        />
      )}
      {closing && (
        <ConfirmDialog
          open
          onClose={() => setClosing(null)}
          title={text("ask.close.title")}
          body={<p className="m-0">{text("ask.close.body")}</p>}
          confirmVerb={text("ask.close.confirm")}
          onConfirm={async () => {
            const result = await closeAsk(closing.id);
            if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("ask.close.done"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
