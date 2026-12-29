import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DeadlineRow, OutcomeSummary, PersonStepRow, QuestionCard, TermsSummary } from "~/core/patterns";
import { List, ListGroup, cx } from "~/core/ui";
import { useInView, useReducedMotion } from "~/site/motion";
import { MiniProjectHead } from "./MiniProjectHead";
import { MiniTabs } from "./MiniTabs";
import { SiteWindow } from "./SiteWindow";
import {
  exampleAssessment,
  exampleForeign,
  exampleFrames,
  exampleNow,
  examplePassport,
  examplePersonSteps,
  exampleProject,
  exampleQuestion,
  exampleRequired,
  exampleRoles,
  exampleSource,
  exampleTerms,
  exampleTimeZone,
  exampleViewpoints,
} from "./fixtures";

/**
 * The examples that exist. Inquiry, chain and signing join when their patterns are built
 * (COMPONENTS 9: ChainLink and DocumentRow come later).
 */
export type AppExampleName =
  "project-dossiers" | "person-steps" | "question" | "outcomes" | "passport" | "required" | "terms" | "terms-headline" | "foreign";

export interface AppExampleProps {
  name: AppExampleName;
  /** Lets the steps change every few seconds. Less motion stops it. */
  animate?: boolean;
  caption?: string;
  /** Stretches the card to the height of its row, as in Twee helften. */
  fill?: boolean;
  /** The name in the bar, when the page tells the story of another project, such as Festival Zuid on A3. */
  title?: string;
}

const FRAME_MS = 2600;

/** Starts at the first frame once the example is in view, so the visitor sees every step. */
function useFrame(animate: boolean, ref: RefObject<Element | null>): number {
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.5);
  const [frame, setFrame] = useState(0);
  const running = animate && !reduced && inView;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % exampleFrames), FRAME_MS);
    return () => window.clearInterval(timer);
  }, [running]);
  return running ? frame : 0;
}

function ProjectDossiers({ animate }: { animate: boolean }) {
  const text = useText();
  const ref = useRef<HTMLDivElement>(null);
  const frame = useFrame(animate, ref);
  const people = exampleRoles.flatMap((role) => role.people);
  const complete = people.filter((person) => person.steps[frame] === "complete").length;
  return (
    <>
      <div ref={ref} aria-live="off" className="[&_[data-list]]:rounded-none [&_[data-list]]:border-0">
        <List columns={["minmax(0,1fr)", "auto"]}>
          {exampleRoles.map((role) => (
            <ListGroup key={role.role} title={role.role} count={role.people.length} heading="p">
              {role.people.map((person) => (
                <PersonStepRow key={person.person.name} person={person.person} waitingOn={person.waitingOn} step={person.steps[frame]!} />
              ))}
            </ListGroup>
          ))}
        </List>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border-subtle bg-surface-sunken px-[18px] py-3 text-[13px] text-text-secondary">
        <span>{text("site.example.complete", { complete, total: people.length })}</span>
        {/* A project counts up and never judges: the bar is in the brand colour, not green. */}
        <span aria-hidden="true" className="h-1.5 max-w-40 flex-1 overflow-hidden rounded-full bg-border-subtle">
          <span
            className="block h-full rounded-full bg-interactive transition-[width] duration-500"
            style={{ width: `${(complete / people.length) * 100}%` }}
          />
        </span>
      </div>
    </>
  );
}

function Question() {
  const [value, setValue] = useState<string | null>(exampleQuestion.options[0]!.value);
  const [note, setNote] = useState("");
  return (
    <div className="p-[18px] [&>section]:max-w-none [&>section]:border-0 [&>section]:shadow-none">
      <QuestionCard {...exampleQuestion} value={value} onChange={setValue} note={note} onNoteChange={setNote} source={exampleSource} />
    </div>
  );
}

function Body({ name, animate }: { name: AppExampleName; animate: boolean }): ReactNode {
  switch (name) {
    case "project-dossiers":
      return <ProjectDossiers animate={animate} />;
    case "person-steps":
      return (
        <div className="[&_[data-list]]:rounded-none [&_[data-list]]:border-0">
          <List columns={["minmax(0,1fr)", "auto"]}>
            {examplePersonSteps.map((row) => (
              <PersonStepRow key={row.person.name} person={row.person} waitingOn={row.waitingOn} step={row.step} />
            ))}
          </List>
        </div>
      );
    case "question":
      return <Question />;
    case "outcomes":
      return (
        <div className="p-[18px]">
          <OutcomeSummary
            outcome="attention"
            viewpoints={exampleViewpoints}
            roles={["Rigger"]}
            source={exampleSource}
            assessment={exampleAssessment}
            timeZone={exampleTimeZone}
          />
        </div>
      );
    case "passport":
      return (
        <div className="px-[18px] py-1">
          {examplePassport.map((row) => (
            <DeadlineRow key={row.title} {...row} now={exampleNow} />
          ))}
        </div>
      );
    case "required":
      return (
        <div className="px-[18px] py-1">
          {exampleRequired.map((row) => (
            <DeadlineRow key={row.title} {...row} now={exampleNow} />
          ))}
        </div>
      );
    case "foreign":
      return (
        <div className="px-[18px] py-1">
          {exampleForeign.map((row) => (
            <DeadlineRow key={row.title} {...row} now={exampleNow} />
          ))}
        </div>
      );
    case "terms":
      return (
        <div className="p-[18px]">
          <TermsSummary terms={exampleTerms} origin={{ kind: "standing_agreement", name: "Seizoen 2027", signedAt: "2027-03-02T10:00:00Z" }} />
        </div>
      );
    case "terms-headline":
      return (
        <div className="p-[18px]">
          <TermsSummary terms={exampleTerms} density="headline" />
        </div>
      );
  }
}

/** The examples that show a project: its head and the tab Dossiers above them (B.8, B.23). */
const inProject: ReadonlySet<AppExampleName> = new Set(["project-dossiers", "person-steps"]);

/**
 * An example from the app (COMPONENTS 7.4): the real patterns with fixed values, in a window of the app
 * (SiteWindow). The text around it says what it shows, so the window is hidden from a screen reader and
 * cannot be used; the dossiers of a project have their own label. The word Voorbeeld is always on it.
 */
export function AppExample({ name, animate = false, caption, fill = false, title }: AppExampleProps) {
  const text = useText();
  const project = inProject.has(name);
  return (
    <figure data-example={name} className={cx("m-0 min-w-0", fill && "flex h-full flex-col")}>
      <div inert className={cx("min-w-0", fill && "flex flex-1 flex-col [&>[data-window]]:flex-1")}>
        <SiteWindow
          title={title ?? exampleProject.name}
          label={name === "project-dossiers" ? text("site.example.window.dossiers") : undefined}
          className="[&_[data-window-main]]:p-0"
        >
          {project && (
            <div className="px-[18px] pt-3.5 @min-[480px]:px-[22px] @min-[480px]:pt-[18px]">
              <MiniProjectHead
                name={exampleProject.name}
                when={text("common.period", { from: formatDay(exampleProject.days.from), to: formatDay(exampleProject.days.to) })}
              />
              <MiniTabs current="dossiers" />
            </div>
          )}
          <Body name={name} animate={animate} />
        </SiteWindow>
      </div>
      {caption && <figcaption className="mt-2.5 text-[13px] leading-5 text-text-muted">{caption}</figcaption>}
    </figure>
  );
}
