import { Check, FileArchive, FileText, Mail, PenLine, User } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";

// Sketches of parts of the app whose pages are not drawn yet (A03 9.1): shapes only, no words, so
// they cannot say anything the app will not do. The one text is the label that it is a sketch.
// Colour is the brand colour and the neutrals only: green and orange belong to an outcome.

export type CoreSketchName = "inquiry" | "hire" | "signing" | "chain" | "documents" | "bundle";

const line = "h-2 rounded-full bg-border-default";
export const soft = "h-2 rounded-full bg-border-subtle";
export const card = "rounded-lg border border-border-subtle bg-surface p-3";

export function Lines({ widths, strong = false }: { widths: string[]; strong?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      {widths.map((width, index) => (
        <span key={index} className={cx(index === 0 && strong ? line : soft)} style={{ width }} />
      ))}
    </div>
  );
}

export function Person({ tone = "plain" }: { tone?: "plain" | "brand" }) {
  return (
    <span
      className={cx(
        "grid size-7 flex-none place-items-center rounded-full",
        tone === "brand" ? "bg-interactive-subtle text-interactive" : "bg-border-subtle text-text-muted",
      )}
    >
      <User size={14} strokeWidth={2} />
    </span>
  );
}

/** A list of projects sent to the network: per person whether they can, all days, part or not. */
function Inquiry() {
  const answers: Array<Array<"all" | "part" | "none">> = [
    ["all", "all", "part", "none"],
    ["part", "all", "none", "all"],
    ["all", "none", "all", "part"],
  ];
  const dot = {
    all: "bg-interactive",
    part: "bg-[linear-gradient(90deg,var(--interactive)_50%,transparent_50%)] border border-interactive",
    none: "border border-dashed border-border-strong",
  };
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-end gap-3 pr-3">
        {answers[0]!.map((_, index) => (
          <Person key={index} />
        ))}
      </div>
      {answers.map((row, index) => (
        <div key={index} className={cx(card, "flex items-center gap-3")}>
          <div className="min-w-0 flex-1">
            <Lines widths={["70%", "45%"]} strong />
          </div>
          {row.map((answer, column) => (
            <span key={column} className="grid size-7 flex-none place-items-center">
              <span className={cx("size-3.5 rounded-full", dot[answer])} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** An invitation by mail: first the job, the days and the agreement, then yes or no. */
function Hire() {
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-12 flex-none place-items-center rounded-xl bg-interactive-subtle text-interactive">
        <Mail size={22} strokeWidth={1.75} />
      </span>
      <span aria-hidden="true" className="h-0.5 w-6 flex-none border-t-2 border-dashed border-border-strong" />
      <div className={cx(card, "flex-1")}>
        <Lines widths={["60%", "85%", "40%"]} strong />
        <div className="mt-3 grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className={cx("h-4 rounded", index > 1 && index < 5 ? "bg-interactive-subtle" : "bg-border-subtle")} />
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <span className="h-6 w-16 rounded-md bg-interactive" />
          <span className="h-6 w-16 rounded-md border border-border-default" />
        </div>
      </div>
    </div>
  );
}

/** A fixed document, signed through a link, with a proof sheet behind every signature. */
function Signing() {
  return (
    <div className="relative mx-auto w-full max-w-[340px] pt-2 pr-6">
      <div className={cx(card, "absolute top-0 right-0 w-[70%] rotate-3 opacity-70")}>
        <Lines widths={["50%", "80%", "65%"]} />
      </div>
      <div className={cx(card, "relative p-4 shadow-md")}>
        <Lines widths={["55%", "90%", "85%", "70%", "80%"]} strong />
        <div className="mt-5 flex items-end gap-3">
          <span className="grid size-8 place-items-center rounded-full bg-interactive-subtle text-interactive">
            <PenLine size={16} strokeWidth={2} />
          </span>
          <svg viewBox="0 0 120 28" className="h-7 w-28 text-interactive" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M2 20c8-14 14-14 16-4s6 10 12-2 10-8 12 2 8 6 14-6 10-4 12 4 10 4 16-2 12-6 22-4" />
          </svg>
        </div>
        <span className="mt-1 block h-px w-full bg-border-default" />
      </div>
    </div>
  );
}

/** A chain: whoever brings people is their client, every link its own agreement and dossier. */
function Chain() {
  const node = (children: ReactNode, brand = false) => (
    <div className={cx(card, "flex items-center gap-2.5", brand && "border-interactive")}>
      <Person tone={brand ? "brand" : "plain"} />
      <div className="min-w-0 flex-1">{children}</div>
      <FileText size={16} strokeWidth={1.75} className="flex-none text-interactive" />
    </div>
  );
  return (
    <div className="flex flex-col items-start gap-0">
      <div className="w-[62%]">{node(<Lines widths={["70%", "40%"]} strong />)}</div>
      <span aria-hidden="true" className="ml-8 h-5 w-0.5 bg-border-strong" />
      <div className="ml-8 w-[62%]">{node(<Lines widths={["60%", "45%"]} strong />, true)}</div>
      <div className="ml-16 flex w-[calc(100%-4rem)] flex-col">
        {[0, 1].map((index) => (
          <div key={index} className="flex items-center">
            <span aria-hidden="true" className="h-0.5 w-5 flex-none bg-border-strong" />
            <div className="mt-2 flex-1">{node(<Lines widths={["55%", "35%"]} />)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** One instruction for everyone on the project, also for who comes later: who has signed. */
function Documents() {
  const signed = [true, true, true, false, true, false];
  return (
    <div className="flex flex-col gap-3">
      <div className={cx(card, "flex items-center gap-3")}>
        <span className="grid size-10 flex-none place-items-center rounded-lg bg-interactive-subtle text-interactive">
          <FileText size={20} strokeWidth={1.75} />
        </span>
        <div className="flex-1">
          <Lines widths={["55%", "80%"]} strong />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {signed.map((done, index) => (
          <div key={index} className={cx(card, "flex items-center gap-2 p-2.5")}>
            <Person />
            <span className="flex-1">
              <span className={cx(soft, "block w-full")} />
            </span>
            <span
              className={cx(
                "grid size-5 flex-none place-items-center rounded-full",
                done ? "bg-interactive text-on-interactive" : "border border-dashed border-border-strong",
              )}
            >
              {done && <Check size={12} strokeWidth={3} />}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Everything of a dossier in one pdf, in the order a check asks for it. */
function Bundle() {
  return (
    <div className="flex items-center justify-center gap-6">
      <div className="relative h-[150px] w-[120px]">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={cx(card, "absolute inset-0 p-3")}
            style={{ transform: `translate(${index * 9}px, ${index * -7}px)`, zIndex: 4 - index }}
          >
            {index === 0 && <Lines widths={["60%", "85%", "70%", "80%", "50%"]} strong />}
          </div>
        ))}
      </div>
      <span aria-hidden="true" className="h-0.5 w-8 border-t-2 border-dashed border-border-strong" />
      <span className="grid size-16 place-items-center rounded-2xl bg-interactive text-on-interactive shadow-md">
        <FileArchive size={30} strokeWidth={1.75} />
      </span>
    </div>
  );
}

const sketches: Record<CoreSketchName, () => ReactNode> = {
  inquiry: Inquiry,
  hire: Hire,
  signing: Signing,
  chain: Chain,
  documents: Documents,
  bundle: Bundle,
};

/** The frame of every sketch: a dashed edge and the label that it is a sketch (A04 8). */
export function SketchFigure({ name, children }: { name: string; children: ReactNode }) {
  const text = useText();
  return (
    <figure data-sketch={name} className="m-0 min-w-0 rounded-xl border border-dashed border-border-default bg-surface-raised p-[18px]">
      <div aria-hidden="true">{children}</div>
      <figcaption className="mt-3.5 text-[12px] text-text-muted">{text("site.example.sketch")}</figcaption>
    </figure>
  );
}

export function CoreSketch({ name }: { name: CoreSketchName }) {
  const Sketch = sketches[name];
  return (
    <SketchFigure name={name}>
      <Sketch />
    </SketchFigure>
  );
}
