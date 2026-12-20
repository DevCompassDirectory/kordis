import {
  Briefcase,
  CalendarDays,
  ClipboardList,
  Copy,
  FileSignature,
  FolderKanban,
  Lock,
  type LucideIcon,
  MessageSquare,
  Truck,
  User,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "~/core/ui";
import { Lines, Person, SketchFigure, card, soft } from "./CoreSketch";
import { PlanningSketch } from "./PlanningSketch";

// The sketches of Planning (A04 3, 9.1): drawn for the site and not from a working app, in the same
// style as the sketches of Mensen en dossiers, and so unlike the examples from the app. Shapes and
// icons only, no words, no numbers, no stars. Brand colour and neutrals only.

export type PlanningSketchName = "shifts" | "team" | "staff" | "crew" | "replacement" | "board" | "chat" | "calendar" | "reuse" | "review";

const bar = "h-[22px] rounded-[5px] border border-interactive/40 bg-interactive-subtle";

/** A project in days, a day in shifts with a start and an end. */
function Shifts() {
  const days = [
    [
      { from: 0, to: 60 },
      { from: 55, to: 100 },
    ],
    [{ from: 20, to: 80 }],
    [
      { from: 0, to: 45 },
      { from: 50, to: 95 },
    ],
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {days.map((shifts, index) => (
        <div key={index} className={cx(card, "flex flex-col gap-2")}>
          <span className={cx(soft, "w-1/2")} />
          <div className="relative h-[120px] rounded-md bg-surface-sunken">
            {shifts.map((shift, position) => (
              <span
                key={position}
                className={cx(bar, "absolute inset-x-1.5 h-auto")}
                style={{ top: `${shift.from}%`, bottom: `${100 - shift.to}%` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Per shift who has the role: own people, invited zzp'ers, crew, with certificates and a clash. */
function Team() {
  const people: Array<{ tone: "brand" | "plain"; certs: number; clash?: boolean }> = [
    { tone: "brand", certs: 3 },
    { tone: "plain", certs: 2 },
    { tone: "plain", certs: 3, clash: true },
    { tone: "brand", certs: 1 },
  ];
  return (
    <div className={cx(card, "flex flex-col gap-2.5")}>
      <div className="flex items-center gap-2">
        <span className={cx(bar, "w-24")} />
        <span className={cx(soft, "w-16")} />
      </div>
      {people.map((person, index) => (
        <div key={index} className={cx("flex items-center gap-3 rounded-md px-2 py-1.5", person.clash && "outline-2 outline-interactive")}>
          <Person tone={person.tone} />
          <span className="flex-1">
            <span className={cx(soft, "block w-2/3")} />
          </span>
          <span className="flex gap-1">
            {[0, 1, 2].map((cert) => (
              <span
                key={cert}
                className={cx("size-2.5 rounded-full", cert < person.certs ? "bg-interactive" : "border border-dashed border-border-strong")}
              />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Own staff in the same planning, without an invitation and without a dossier. */
function Staff() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[Briefcase, User].map((Icon, column) => (
        <div key={column} className={cx(card, "flex flex-col gap-2.5")}>
          <span
            className={cx(
              "grid size-8 place-items-center rounded-lg",
              column === 0 ? "bg-interactive text-on-interactive" : "bg-interactive-subtle text-interactive",
            )}
          >
            <Icon size={16} strokeWidth={2} />
          </span>
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-2">
              <Person tone={column === 0 ? "brand" : "plain"} />
              <span className={cx(soft, "flex-1")} />
              {column === 1 && <ClipboardList size={14} strokeWidth={1.75} className="text-interactive" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A number of people with a role asked of a supplier, who sends back the names. */
function Crew() {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className={cx(card, "flex min-w-0 flex-1 flex-col items-center gap-2.5")}>
        <span className="flex gap-1 sm:gap-1.5">
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className="size-5 rounded-full border-2 border-dashed border-interactive sm:size-6" />
          ))}
        </span>
        <span className={cx(soft, "w-2/3")} />
      </div>
      <span className="grid size-11 flex-none place-items-center rounded-full bg-interactive-subtle text-interactive">
        <Truck size={20} strokeWidth={1.75} />
      </span>
      <div className={cx(card, "flex min-w-0 flex-1 flex-col items-center gap-2.5")}>
        <span className="flex gap-1 sm:gap-1.5">
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className="grid size-5 place-items-center rounded-full bg-interactive text-on-interactive sm:size-6">
              <User size={12} strokeWidth={2.5} />
            </span>
          ))}
        </span>
        <span className={cx(soft, "w-2/3")} />
      </div>
    </div>
  );
}

/** Someone drops out: who has the same role, the certificates, and can that day. */
function Replacement() {
  return (
    <div className="flex flex-col gap-2">
      <div className={cx(card, "flex items-center gap-3 opacity-60")}>
        <span className="relative">
          <Person />
          <span className="absolute top-1/2 left-[-3px] h-0.5 w-[34px] -rotate-45 bg-text-muted" />
        </span>
        <span className={cx(soft, "w-1/2")} />
      </div>
      {[true, false, false].map((best, index) => (
        <div key={index} className={cx(card, "ml-6 flex items-center gap-3", best && "border-interactive")}>
          <Person tone={best ? "brand" : "plain"} />
          <span className="flex-1">
            <Lines widths={["55%"]} strong={best} />
          </span>
          <span className={cx("size-3 rounded-full", best ? "bg-interactive" : "border border-dashed border-border-strong")} />
        </div>
      ))}
    </div>
  );
}

/** A chat per project, for everyone on it. */
function Chat() {
  const messages: Array<{ mine: boolean; width: string }> = [
    { mine: false, width: "62%" },
    { mine: true, width: "48%" },
    { mine: false, width: "70%" },
    { mine: true, width: "38%" },
  ];
  return (
    <div className={cx(card, "flex flex-col gap-2.5")}>
      <div className="flex items-center gap-2 border-b border-border-subtle pb-2.5">
        <span className="grid size-7 place-items-center rounded-lg bg-interactive-subtle text-interactive">
          <MessageSquare size={14} strokeWidth={2} />
        </span>
        <span className={cx(soft, "w-1/3")} />
      </div>
      {messages.map((message, index) => (
        <div key={index} className={cx("flex items-end gap-2", message.mine && "flex-row-reverse")}>
          {!message.mine && <Person />}
          <span
            className={cx("h-8 rounded-2xl", message.mine ? "rounded-br-sm bg-interactive-subtle" : "rounded-bl-sm bg-surface-sunken")}
            style={{ width: message.width }}
          />
        </div>
      ))}
    </div>
  );
}

/** Busy in your own agenda counts as not available: the other sees that, not why. */
function Calendar() {
  const week = (blocked: boolean[], hidden: boolean) => (
    <div className={cx(card, "flex-1")}>
      <span className="mb-2 grid size-7 place-items-center rounded-lg bg-interactive-subtle text-interactive">
        {hidden ? <Lock size={14} strokeWidth={2} /> : <CalendarDays size={14} strokeWidth={2} />}
      </span>
      <div className="grid grid-cols-5 gap-1">
        {blocked.map((busy, index) => (
          <span
            key={index}
            className={cx(
              "h-14 rounded",
              !busy && "bg-surface-sunken",
              busy && !hidden && "bg-interactive-subtle p-1",
              busy && hidden && "bg-[repeating-linear-gradient(135deg,var(--border-default)_0_4px,transparent_4px_8px)]",
            )}
          >
            {busy && !hidden && <span className={cx(soft, "block w-full bg-interactive/40")} />}
          </span>
        ))}
      </div>
    </div>
  );
  const days = [false, true, false, true, false];
  return (
    <div className="flex items-center gap-2.5">
      {week(days, false)}
      <span aria-hidden="true" className="h-0.5 w-5 flex-none border-t-2 border-dashed border-border-strong" />
      {week(days, true)}
    </div>
  );
}

/** Last year's event is the start of this year's: the same roles and days, on a new date. */
function Reuse() {
  const project = (faded: boolean) => (
    <div className={cx(card, "flex-1", faded && "opacity-60")}>
      <Lines widths={["60%", "40%"]} strong />
      <div className="mt-3 flex flex-col gap-1.5">
        {[70, 55, 85].map((width, index) => (
          <span key={index} className={cx(bar, "h-3.5")} style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  );
  return (
    <div className="flex items-center gap-3">
      {project(true)}
      <span className="grid size-10 flex-none place-items-center rounded-full bg-interactive text-on-interactive">
        <Copy size={18} strokeWidth={2} />
      </span>
      {project(false)}
    </div>
  );
}

/** After the job each side says something about the work. No score, no stars. */
function Review() {
  const side = (mine: boolean) => (
    <div className={cx("flex items-start gap-2.5", mine && "flex-row-reverse")}>
      <Person tone={mine ? "brand" : "plain"} />
      <div className={cx(card, "flex-1", mine ? "rounded-tr-sm" : "rounded-tl-sm")}>
        <Lines widths={["85%", "70%", "45%"]} />
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-3">
      {side(false)}
      {side(true)}
    </div>
  );
}

const sketches: Record<Exclude<PlanningSketchName, "board">, () => ReactNode> = {
  shifts: Shifts,
  team: Team,
  staff: Staff,
  crew: Crew,
  replacement: Replacement,
  chat: Chat,
  calendar: Calendar,
  reuse: Reuse,
  review: Review,
};

export function PlanningPartSketch({ name }: { name: PlanningSketchName }) {
  if (name === "board") return <PlanningSketch animate />;
  const Sketch = sketches[name];
  return (
    <SketchFigure name={name}>
      <Sketch />
    </SketchFigure>
  );
}

/** What Planning builds on (A04 3.2): the five parts that are there, running into the planning. */
export function FitSketch() {
  const parts: LucideIcon[] = [FolderKanban, Users, Users, FileSignature, ClipboardList];
  return (
    <SketchFigure name="fit">
      <div className="flex items-center gap-4">
        <div className="flex flex-1 flex-col gap-2">
          {parts.map((Icon, index) => (
            <div key={index} className={cx(card, "flex items-center gap-2.5 py-2")}>
              <span className="grid size-7 place-items-center rounded-lg bg-interactive-subtle text-interactive">
                <Icon size={14} strokeWidth={2} />
              </span>
              <span className={cx(soft, "flex-1")} />
            </div>
          ))}
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 40 200"
          className="h-[200px] w-8 flex-none text-border-strong"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
        >
          {[20, 60, 100, 140, 180].map((y) => (
            <path key={y} d={`M0 ${y} C 24 ${y}, 16 100, 40 100`} />
          ))}
        </svg>
        <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border-2 border-interactive bg-interactive-subtle p-4">
          <span className="grid size-10 place-items-center rounded-xl bg-interactive text-on-interactive">
            <CalendarDays size={20} strokeWidth={1.75} />
          </span>
          <div className="grid w-full grid-cols-3 gap-1">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className={cx("h-3 rounded-sm", index % 4 === 1 ? "bg-interactive/30" : "bg-interactive")} />
            ))}
          </div>
        </div>
      </div>
    </SketchFigure>
  );
}
