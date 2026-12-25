// G1 Agenda on /agenda (step 3.2, ARCHITECTUUR 3.83). For everyone with an account: a sole trader sees his
// jobs, what he holds for an inquiry and his blocks; a company its projects with who stands on them; an
// employee the days he stands on a project. The agenda is for looking: a job is never moved here (G1 4).
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/agenda";
import { formatMonth, formatShortDay, today as todayOf } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton } from "~/core/ui";
import { type AgendaItem, type AgendaShift, type AgendaViewer, agendaItems, fetchAgenda, fetchMyShifts, periodOf, type Show, stepAnchor, weekNumber } from "~/modules/agenda/agenda";
import { monthOf } from "~/modules/agenda/calendar";
import { AgendaHeader } from "~/modules/agenda/components/AgendaHeader";
import { ListView } from "~/modules/agenda/components/ListView";
import { MonthView } from "~/modules/agenda/components/MonthView";
import { ProjectDialog } from "~/modules/agenda/components/ProjectDialog";
import { ShiftDialog } from "~/modules/agenda/components/ShiftDialog";
import { WeekView } from "~/modules/agenda/components/WeekView";
import { useAgendaShow, useAgendaView } from "~/modules/agenda/useAgendaView";

/** The line of an empty period (G1 5): what will stand here, and when. */
function emptyKey(viewer: AgendaViewer, show: Show, hires: boolean): TextKey {
  if (viewer === "member") return "agenda.empty.member";
  if (viewer !== "worker" || show === "projects") return "agenda.empty.company";
  return hires && show === "both" ? "agenda.empty.both" : "agenda.empty.worker";
}

export default function AgendaPage() {
  const text = useText();
  const active = useActiveParty();
  const party = active.status === "ready" ? active.party : null;
  const today = todayOf();
  const [view, setView] = useAgendaView();
  const [chosenShow, setShow] = useAgendaShow();
  const [anchor, setAnchor] = useState(today);
  const [project, setProject] = useState<AgendaItem | null>(null);
  const [shift, setShift] = useState<AgendaShift | null>(null);
  const open = (item: AgendaItem) => (item.kind === "shift" ? setShift(item.shift ?? null) : setProject(item));

  const period = periodOf(view, anchor);
  const agenda = useQuery({
    queryKey: ["agenda", party?.orgId, period.from, period.to],
    queryFn: () => fetchAgenda(party!.orgId, period.from, period.to),
    enabled: party !== null,
    placeholderData: keepPreviousData,
  });
  // His own shifts, with their times (P.10): a job with shifts shows as its shifts.
  const shifts = useQuery({
    queryKey: ["myShifts", period.from, period.to],
    queryFn: () => fetchMyShifts(period.from, period.to),
    enabled: party !== null,
    placeholderData: keepPreviousData,
  });

  const title = text("agenda.title");
  if (agenda.isError)
    return (
      <PageShell title={title} primaryAction={null} width="wide">
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void agenda.refetch()} />
      </PageShell>
    );
  if (!agenda.data)
    return (
      <PageShell title={title} primaryAction={null} width="wide">
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );

  const data = agenda.data;
  const worker = data.viewer === "worker";
  // A sole trader who hires chooses what he sees (G1 5).
  const hires = worker && !!party?.canHostProjects;
  const show: Show = hires ? chosenShow : "both";
  const items = agendaItems(data, show, shifts.data ?? []);
  const shown = items.filter((item) => item.startsOn <= period.to && item.endsOn >= period.from);
  const periodText = text("agenda.period", { from: formatShortDay(period.from), to: formatShortDay(period.to) });

  return (
    <PageShell title={title} primaryAction={null} width="wide">
      <div className="flex flex-col gap-4" aria-busy={agenda.isFetching}>
        <AgendaHeader
          title={view === "month" ? formatMonth(monthOf(anchor)) : view === "week" ? text("agenda.week.title", { number: weekNumber(period.from) }) : periodText}
          period={view === "week" ? periodText : undefined}
          view={view}
          onView={setView}
          onStep={(step) => setAnchor(stepAnchor(view, anchor, step))}
          onToday={() => setAnchor(today)}
          show={hires ? show : undefined}
          onShow={hires ? setShow : undefined}
        />
        {view === "month" && <MonthView month={monthOf(anchor)} items={items} today={today} linkJobs={worker} onProject={open} />}
        {view === "week" && <WeekView anchor={anchor} items={items} today={today} linkJobs={worker} onProject={open} />}
        {view === "list" && <ListView from={period.from} items={items} linkJobs={worker} />}
        {shown.length === 0 && (
          <p data-agenda-empty="" className="m-0 text-[14px] text-text-secondary">
            {text(emptyKey(data.viewer, show, hires))}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-[13px] text-text-muted">{text("agenda.note")}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" href={href("settingsCalendar")} icon={<CalendarPlus aria-hidden="true" className="h-4 w-4" />}>
              {text("agenda.calendar.link")}
            </Button>
            {worker && (
              <Button variant="secondary" size="sm" href={href("availability")} icon={<CalendarDays aria-hidden="true" className="h-4 w-4" />}>
                {text("agenda.availability.link")}
              </Button>
            )}
          </div>
        </div>
      </div>
      <ProjectDialog project={project} onClose={() => setProject(null)} />
      <ShiftDialog shift={shift} onClose={() => setShift(null)} onChanged={() => void shifts.refetch()} />
    </PageShell>
  );
}
