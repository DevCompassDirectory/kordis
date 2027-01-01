// Uitvragen, step 2 of the project (J16, O.49a, ARCHITECTUUR 3.181): who can come? Once an inquiry was sent the page
// shows Lopend (AskRunning): four tiles and a row per party with what was said. Before that, and with Mensen of plekken
// vragen, it shows the asking (AskCompose, O.49b), for zzp'ers and parties with people together; it always goes into
// the one inquiry of the project. ?uitvraag=nieuw opens the asking (with ?verbinding=<id> that person chosen, from the network), ?persoon=<id> the row of that party;
// ?uitvraag=<id>, from an old address or a notification, just lands here. Choosing who comes is the next step,
// Inplannen. Kordis fills nothing by itself and ranks nobody.
import "~/core/i18n/ask";
import "~/core/i18n/hire";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatMomentDate, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useShiftText } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, ConfirmDialog, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { AskCompose, AskRunning, asksKey, discardAsk, fetchProjectAsks, OpenPlacesCard, type Place, placeKey, type ProjectAsk, runFigures } from "~/modules/asks";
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
  const { project, setBar } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(project.id, orgId);
  const asks = useQuery({ queryKey: asksKey(project.id), queryFn: () => fetchProjectAsks(project.id) });
  const [params, setParams] = useSearchParams();
  const [asking, setAsking] = useState<{ focus: string[]; draft: ProjectAsk | null } | null>(null);
  // A new round empties the form after sending or saving, also when the asking stays.
  const [round, setRound] = useState(0);
  const [discarding, setDiscarding] = useState<ProjectAsk | null>(null);

  const wanted = asking ?? (params.get("uitvraag") === "nieuw" ? { focus: [], draft: null } : null);
  const stopAsking = () => {
    setAsking(null);
    if (!params.has("uitvraag")) return;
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

  const lead = project.viewer === "project_lead";
  const canHire = party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: lead });

  // Every place, in the order of the shifts, with how many are asked and how many can.
  const places = useMemo(() => {
    const names = new Map((roles.data ?? []).map((r) => [r.id, r.name]));
    return [...(planning.data?.shifts ?? [])]
      .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))
      .flatMap((shift) =>
        shift.needs.map((need): Place & { asked: number; yes: number } => ({
          key: placeKey(shift.id, need.roleId),
          shiftId: shift.id,
          roleId: need.roleId,
          day: shift.day,
          startsAt: shift.startsAt,
          endsAt: shift.endsAt,
          shiftName: shift.name || null,
          roleName: names.get(need.roleId) ?? "",
          shiftLabel: shiftText(shift),
          whenLabel: `${formatShortDay(shift.day)} · ${shiftText(shift)}`,
          open: openPlaces(shift, need.roleId),
          asked: need.asked ?? 0,
          yes: need.yes ?? 0,
        })),
      );
    // shiftText is a new function on every render and only depends on the language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planning.data, roles.data]);

  // An inquiry everyone was removed from is nothing: it is not shown or counted (ARCHITECTUUR 3.144).
  const list = (asks.data ?? []).filter((a) => !a.empty);
  const sent = list.filter((a) => a.state === "sent").sort((a, b) => (a.sentAt ?? "").localeCompare(b.sentAt ?? ""));
  const closed = list.filter((a) => a.state === "closed").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const shown = sent.length > 0 ? sent : closed.slice(0, 1);
  const drafts = list.filter((a) => a.state === "draft" && (a.mine || a.canAct));
  const figures = shown.length > 0 ? runFigures(shown, places) : null;

  // The next step stands in the bar at the bottom, as in the proef.
  // The effect holds on to the words, not to text(): that is a new function on every render.
  const running = figures !== null && !wanted;
  const summary = figures && figures.people > 0 ? text("ask.run.people", { count: figures.people }) : null;
  const next = text("ask.run.next");
  useEffect(() => {
    if (!running) return;
    setBar?.({ summary: summary ? { strong: summary } : undefined, primary: { label: next, href: href("projectTeam", { id: project.id }) } });
    return () => setBar?.(null);
  }, [running, summary, next, project.id, setBar]);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: asksKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: planningKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: projectKey(project.id) }),
      queryClient.invalidateQueries({ queryKey: ["askNetwork", project.id] }),
      queryClient.invalidateQueries({ queryKey: ["projectProvisional", project.id] }),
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

  const open = places.filter((p) => p.open > 0);
  const ask = canEdit && canHire ? (chosen: Place[]) => setAsking({ focus: chosen.map((p) => p.key), draft: null }) : undefined;
  // Without an inquiry the page starts in the asking.
  const compose = ask ? (wanted ?? (figures ? null : { focus: [], draft: null })) : null;

  return (
    <div data-tab="ask" className="flex flex-col gap-4">
      {project.archivedAt ? (
        <InlineNotice variant="neutral" title={text("ask.archived")} />
      ) : !plan.open ? (
        <InlineNotice
          variant="neutral"
          title={text("ask.closed")}
          action={
            party.status === "ready" && party.party.role === "owner" ? (
              <Button size="sm" href={href("settingsModules")}>
                {text("common.error.cannotHire.link")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        !figures && !compose && <p className="m-0 max-w-[720px] text-[14px] leading-[22px] text-text-secondary">{text("ask.lead")}</p>
      )}

      {drafts.filter((draft) => draft.id !== compose?.draft?.id).map((draft) => (
        <InlineNotice
          key={draft.id}
          variant="neutral"
          title={text("ask.sent.draft", { date: formatMomentDate(draft.updatedAt) })}
          action={
            canEdit && canHire && draft.canAct ? (
              <span data-ask-draft={draft.id} className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setAsking({ focus: [], draft })}>
                  {text("ask.sent.draft.continue")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDiscarding(draft)}>
                  {text("ask.sent.draft.discard")}
                </Button>
              </span>
            ) : undefined
          }
        />
      ))}

      {compose ? (
        <AskCompose
          key={`${compose.draft?.id ?? "new"}-${round}`}
          projectId={project.id}
          places={places}
          roles={roles.data.map((r) => ({ id: r.id, name: r.name }))}
          running={sent[0] ?? null}
          draft={compose.draft}
          focus={compose.focus}
          startWith={compose.draft ? null : params.get("verbinding")}
          setBar={setBar}
          onCancel={
            figures || compose.draft
              ? () => {
                  stopAsking();
                  // A concept saved by a sending that failed.
                  void refresh();
                }
              : undefined
          }
          onDone={async () => {
            await refresh();
            stopAsking();
            setRound((n) => n + 1);
          }}
          onStale={refresh}
        />
      ) : figures ? (
        <AskRunning
          asks={shown}
          figures={figures}
          project={{ id: project.id, name: project.name }}
          placeOf={(shiftId, roleId) => places.find((p) => p.shiftId === shiftId && p.roleId === roleId)}
          person={params.get("persoon")}
          manager={!lead}
          canEdit={canEdit}
          onAsk={ask}
          onChanged={refresh}
        />
      ) : (
        <OpenPlacesCard roles={roles.data.map((r) => ({ id: r.id, name: r.name }))} unasked={open.filter((p) => p.asked + p.yes === 0)} />
      )}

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
    </div>
  );
}
