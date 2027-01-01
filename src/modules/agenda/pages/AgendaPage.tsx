// G1 Agenda on /agenda (step 3.2, O.57, ARCHITECTUUR 3.83 and 3.206). For everyone with an account: a sole trader
// sees his jobs, what he holds for an inquiry and his blocks; a company its projects in the colour of their stand,
// with who stands on them; an employee the days he stands on a project. The agenda is for looking: nothing is moved
// here (G1 4). Month and week are the shared MonthCalendar and WeekCalendar (O.56); a bar of a project opens a
// window with who stands on it, "+N meer" a window with the whole day.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { HelpTip } from "~/core/content/HelpTip";
import "~/core/i18n/agenda";
import { today as todayOf } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { type CalendarEvent, WeekCalendar } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton } from "~/core/ui";
import {
  type AgendaProject,
  type AgendaShift,
  agendaItems,
  fetchAgenda,
  fetchMyShifts,
  periodOf,
  periodTitle,
  type Show,
  stepAnchor,
  weekOf,
} from "~/modules/agenda/agenda";
import {
  blockedDays,
  calendarEvents,
  companyLegend,
} from "~/modules/agenda/agendaEvents";
import { monthOf } from "~/modules/agenda/calendar";
import { AgendaHeader } from "~/modules/agenda/components/AgendaHeader";
import { DayWindow } from "~/modules/agenda/components/DayWindow";
import { EmptyLine } from "~/modules/agenda/components/EmptyLine";
import { ListView } from "~/modules/agenda/components/ListView";
import { MonthView } from "~/modules/agenda/components/MonthView";
import { ProjectsList } from "~/modules/agenda/components/ProjectsList";
import { ProjectWindow } from "~/modules/agenda/components/ProjectWindow";
import { ShiftDialog } from "~/modules/agenda/components/ShiftDialog";
import { useAgendaShow, useAgendaView } from "~/modules/agenda/useAgendaView";

/** What is open at an anchor: the window of a project, or of a day behind "+N meer". */
type Opened = (
  { kind: "project"; project: AgendaProject } | { kind: "day"; day: string }
) & {
  anchor: HTMLElement;
  /** Counts each opening, so a window opened anew mounts anew and takes the focus. */
  n: number;
};

export default function AgendaPage() {
  const text = useText();
  const active = useActiveParty();
  const party = active.status === "ready" ? active.party : null;
  const today = todayOf();
  const [view, setView] = useAgendaView();
  const [chosenShow, setShow] = useAgendaShow();
  const [anchor, setAnchor] = useState(today);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [shift, setShift] = useState<AgendaShift | null>(null);
  // What opened the card of a shift: the bar, or "+N meer" when it came from the window of a day. The card goes
  // away when it closes, so the page gives the focus back, once the card is gone.
  const shiftAnchor = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (shift) return;
    const at = shiftAnchor.current;
    shiftAnchor.current = null;
    if (at?.isConnected) at.focus({ preventScroll: true });
  }, [shift]);
  // Whoever runs the projects of a company: the list per month, the ? and the legend (O.57). Known before the
  // agenda is read, because the list asks a month. The same roles as manages in agenda_items (0146): an employee
  // and a crewlid see the days they stand on.
  const runsProjects =
    party?.kind === "company" &&
    ["owner", "planner", "project_lead"].includes(party.role);

  const period = periodOf(view, anchor, runsProjects);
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
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void agenda.refetch()}
        />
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
  const shown = items.filter(
    (item) => item.startsOn <= period.to && item.endsOn >= period.from,
  );
  const byKey = new Map(items.map((item) => [item.key, item]));
  const events = calendarEvents(text, items, { worker });
  const blocked = blockedDays(items, period.from, period.to);
  // The legend says what the colours of the projects mean: for whoever runs them, and for a sole trader who hires
  // when his projects are shown (3.206).
  const legend =
    runsProjects || (hires && show !== "jobs")
      ? companyLegend(text)
      : undefined;

  // A bar opens what it is: a project its window (again on the same bar closes it), a shift its card. A job of a
  // sole trader is a link to his job (F4); held days, blocks and the job of an employee only show.
  const openEvent = (event: CalendarEvent, at: HTMLElement) => {
    const item = byKey.get(event.key);
    if (!item) return;
    if (item.kind === "project" && item.project) {
      const same =
        opened?.kind === "project" &&
        opened.anchor === at &&
        opened.project.id === item.project.id;
      setOpened(
        same
          ? null
          : {
              kind: "project",
              project: item.project,
              anchor: at,
              n: (opened?.n ?? 0) + 1,
            },
      );
    } else if (item.kind === "shift" && item.shift) {
      shiftAnchor.current = at;
      setOpened(null);
      setShift(item.shift);
    }
  };
  // "+N meer" opens the window of its day; again on the same one closes it.
  const openDay = (day: string, at: HTMLElement) => {
    const same =
      opened?.kind === "day" && opened.anchor === at && opened.day === day;
    setOpened(
      same ? null : { kind: "day", day, anchor: at, n: (opened?.n ?? 0) + 1 },
    );
  };

  // An empty period says so in the calendar itself, where the bars would be (G1 5). What comes on a new
  // account, the Startpunt says.
  const empty =
    !agenda.isPlaceholderData && shown.length === 0
      ? text("agenda.empty.period")
      : undefined;
  // The ways out of the agenda stand next to the title, both as a ghost link; on a phone as their icon, still
  // named by their text. The address of Agenda koppelen holds his own jobs and shifts (H6 4): whoever runs
  // the projects makes an address per project, from the project (H6 6), so he does not get this link.
  const ownFeed = worker || data.viewer === "member";
  const links = ownFeed ? (
    <div className="flex items-center gap-1.5">
      <Button
        variant="ghost"
        href={href("settingsCalendar")}
        icon={<CalendarPlus className="size-4" />}
        className="max-sm:w-[34px] max-sm:px-0"
      >
        <span className="max-sm:sr-only">{text("agenda.calendar.link")}</span>
      </Button>
      {worker && (
        <Button
          variant="ghost"
          href={href("availability")}
          icon={<CalendarDays className="size-4" />}
          className="max-sm:w-[34px] max-sm:px-0"
        >
          <span className="max-sm:sr-only">
            {text("agenda.availability.link")}
          </span>
        </Button>
      )}
    </div>
  ) : undefined;

  const step = (by: -1 | 1) => {
    setOpened(null);
    setAnchor(stepAnchor(view, anchor, by, runsProjects));
  };
  const projects = data.projects
    .filter((p) => p.startsOn <= period.to && p.endsOn >= period.from)
    .sort(
      (a, b) =>
        a.startsOn.localeCompare(b.startsOn) ||
        b.endsOn.localeCompare(a.endsOn) ||
        a.name.localeCompare(b.name),
    );

  return (
    <PageShell
      title={title}
      primaryAction={null}
      width="wide"
      titleAside={links}
    >
      <div className="flex flex-col gap-4" aria-busy={agenda.isFetching}>
        <AgendaHeader
          title={periodTitle(text, view, anchor, runsProjects)}
          tip={
            runsProjects ? (
              <HelpTip
                text={text("agenda.help.tip")}
                article="agenda-bedrijf"
              />
            ) : undefined
          }
          view={view}
          onView={(next) => {
            setOpened(null);
            setView(next);
          }}
          onStep={step}
          onToday={() => {
            setOpened(null);
            setAnchor(today);
          }}
          show={hires ? show : undefined}
          onShow={hires ? setShow : undefined}
        />
        {view === "month" && (
          <MonthView
            month={monthOf(anchor)}
            today={today}
            events={events}
            blocked={blocked}
            legend={legend}
            onEvent={openEvent}
            onMore={openDay}
            empty={empty}
          />
        )}
        {view === "week" && (
          <div data-agenda-view="week" className="relative">
            <WeekCalendar
              days={weekOf(anchor)}
              today={today}
              events={events}
              blocked={blocked}
              onEvent={openEvent}
              legend={legend}
            />
            {empty && <EmptyLine text={empty} />}
          </div>
        )}
        {view === "list" &&
          (runsProjects ? (
            <ProjectsList
              month={monthOf(anchor)}
              projects={projects}
              shifts={shown.filter((item) => item.kind === "shift")}
              loading={agenda.isPlaceholderData || shifts.isPlaceholderData}
            />
          ) : (
            <ListView from={period.from} items={items} linkJobs={worker} />
          ))}
        {/* The note is about the jobs of a sole trader: a company moves its days in the project. */}
        {worker && (
          <p className="m-0 text-[13px] leading-5 text-text-muted">
            {text("agenda.note")}
          </p>
        )}
      </div>
      {opened?.kind === "project" && (
        <ProjectWindow
          key={opened.n}
          project={opened.project}
          anchor={opened.anchor}
          onClose={() => setOpened(null)}
        />
      )}
      {opened?.kind === "day" && (
        <DayWindow
          key={opened.n}
          day={opened.day}
          events={events}
          anchor={opened.anchor}
          onClose={() => setOpened(null)}
          onEvent={openEvent}
        />
      )}
      <ShiftDialog
        shift={shift}
        onClose={() => setShift(null)}
        onChanged={() => void shifts.refetch()}
      />
    </PageShell>
  );
}
