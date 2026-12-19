import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  ClipboardList,
  Crown,
  Eye,
  FolderKanban,
  HardHat,
  IdCard,
  Lock,
  type LucideIcon,
  Network,
  User,
  Users,
} from "lucide-react";
import { cx } from "~/core/ui";
import { SketchFigure, card, soft } from "./CoreSketch";

// The pictures of the pages per audience (A11 to A13) that are not a page of the app. Two kinds:
// a sketch of a screen that is not drawn yet, in the dashed frame with its label (SketchFigure), and
// a drawing of an idea, as OnceDiagram, without a label. Neither has words: the text next to it
// says what it means, so a screen reader skips them. Brand colour and neutrals only.

const diagram = "m-0 min-w-0 rounded-xl border border-border-subtle bg-surface-raised p-[18px]";

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={cx("relative h-5 w-9 flex-none rounded-full", on ? "bg-interactive" : "bg-border-default")}>
      <span className={cx("absolute top-0.5 size-4 rounded-full bg-surface", on ? "right-0.5" : "left-0.5")} />
    </span>
  );
}

/** A12, Je paspoort is van jou: per client a switch for sharing, some on and some off. */
export function ShareSketch() {
  const clients = [true, false, true];
  return (
    <SketchFigure name="share">
      <div className="flex flex-col gap-2">
        <div className={cx(card, "flex items-center gap-3")}>
          <span className="grid size-9 place-items-center rounded-lg bg-interactive text-on-interactive">
            <IdCard size={18} strokeWidth={1.75} />
          </span>
          <span className="flex flex-1 flex-col gap-1.5">
            <span className="h-2 w-2/5 rounded-full bg-border-default" />
            <span className={cx(soft, "w-3/5")} />
          </span>
        </div>
        {clients.map((on, index) => (
          <div key={index} className={cx(card, "ml-6 flex items-center gap-3 py-2.5")}>
            <span className="grid size-7 place-items-center rounded-lg bg-interactive-subtle text-interactive">
              <Building2 size={14} strokeWidth={2} />
            </span>
            <span className={cx(soft, "flex-1")} />
            <Toggle on={on} />
          </div>
        ))}
      </div>
    </SketchFigure>
  );
}

/** A13, Wat de ander ziet: some lines with an eye, the rest behind a lock. */
export function VisibleSketch() {
  const rows: boolean[] = [true, true, true, true, false, false, false];
  return (
    <SketchFigure name="visible">
      <div className="flex flex-col gap-2">
        {rows.map((visible, index) => (
          <div key={index} className={cx(card, "flex items-center gap-3 py-2", !visible && "border-dashed opacity-60")}>
            <span className={cx("grid size-7 place-items-center rounded-lg", visible ? "bg-interactive-subtle text-interactive" : "bg-border-subtle text-text-muted")}>
              {visible ? <Eye size={14} strokeWidth={2} /> : <Lock size={14} strokeWidth={2} />}
            </span>
            <span className={cx(soft, "flex-1")} style={{ maxWidth: `${70 - index * 5}%` }} />
          </div>
        ))}
      </div>
    </SketchFigure>
  );
}

/**
 * A11, Wat het je scheelt: twelve people in a role, as twelve times thirteen questions against once
 * eleven and twice per person. Only the two numbers, which the text says in words.
 */
export function SavingsDiagram() {
  const before = 12 * 13;
  const after = 11 + 12 * 2;
  return (
    <figure data-diagram="savings" aria-hidden="true" className={diagram}>
      <div className="flex flex-col gap-5">
        {[
          { value: before, tone: "bg-border-strong" },
          { value: after, tone: "bg-interactive" },
        ].map(({ value, tone }) => (
          <div key={value} className="flex items-center gap-4">
            <span className="h-9 flex-1">
              <span className={cx("block h-full rounded-lg", tone)} style={{ width: `${(value / before) * 100}%` }} />
            </span>
            <span className="w-14 text-right text-[28px] leading-none font-[650] tracking-[-0.02em] tabular-nums">{value}</span>
          </div>
        ))}
        <div className="grid grid-cols-12 gap-1.5 pt-1">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} className="grid aspect-square place-items-center rounded-full bg-interactive-subtle text-interactive">
              <User size={12} strokeWidth={2} />
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

/** A11, Wat je collega's zien: the owner and the planner every project, a project lead only his own. */
export function RolesDiagram() {
  const roles: Array<{ icon: LucideIcon; own: boolean[] }> = [
    { icon: Crown, own: [true, true, true] },
    { icon: CalendarCheck, own: [true, true, true] },
    { icon: HardHat, own: [true, false, false] },
  ];
  return (
    <figure data-diagram="roles" aria-hidden="true" className={diagram}>
      <div className="flex flex-col gap-3">
        {roles.map(({ icon: Icon, own }, index) => (
          <div key={index} className="flex items-center gap-3">
            <span className="grid size-10 flex-none place-items-center rounded-[10px] bg-interactive text-on-interactive">
              <Icon size={18} strokeWidth={1.75} />
            </span>
            <div className="grid flex-1 grid-cols-3 gap-2">
              {own.map((sees, project) => (
                <span
                  key={project}
                  className={cx(
                    "flex h-10 items-center justify-center rounded-lg border",
                    sees ? "border-interactive/40 bg-interactive-subtle text-interactive" : "border-dashed border-border-default text-text-muted",
                  )}
                >
                  {sees ? <FolderKanban size={15} strokeWidth={2} /> : <Lock size={14} strokeWidth={2} />}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** A13, the opening: the company hires you, you hire your people, and every link has its own dossier. */
export function LayersDiagram() {
  const layers: Array<{ icon: LucideIcon; people: number; you?: boolean }> = [
    { icon: Building2, people: 1 },
    { icon: User, people: 1, you: true },
    { icon: Users, people: 3 },
  ];
  return (
    <figure data-diagram="layers" aria-hidden="true" className={diagram}>
      <div className="flex flex-col items-stretch">
        {layers.map(({ icon: Icon, people, you }, index) => (
          <div key={index} className="flex flex-col items-center">
            {index > 0 && <span className="h-6 w-0.5 bg-border-strong" />}
            <div className={cx("flex w-full justify-center gap-2.5", people > 1 && "px-2")}>
              {Array.from({ length: people }, (_, person) => (
                <div
                  key={person}
                  className={cx(
                    "flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border px-3 py-2.5",
                    you ? "max-w-[260px] border-2 border-interactive bg-interactive-subtle" : "max-w-[260px] border-border-subtle bg-surface",
                  )}
                >
                  <span className={cx("grid size-8 flex-none place-items-center rounded-lg", you ? "bg-interactive text-on-interactive" : "bg-interactive-subtle text-interactive")}>
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span className={cx(soft, "flex-1")} />
                  {index > 0 && <BadgeCheck size={16} strokeWidth={2} className="flex-none text-interactive" />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** A13, Wat je erbij krijgt: one account and one menu, with projects, roles, dossiers and a network. */
export function OneAccountDiagram() {
  const items: Array<{ icon: LucideIcon; added: boolean }> = [
    { icon: IdCard, added: false },
    { icon: ClipboardList, added: false },
    { icon: FolderKanban, added: true },
    { icon: Users, added: true },
    { icon: BadgeCheck, added: true },
    { icon: Network, added: true },
  ];
  return (
    <figure data-diagram="account" aria-hidden="true" className={diagram}>
      <div className="flex gap-4">
        <div className="flex w-14 flex-none flex-col items-center gap-2 rounded-lg bg-surface-sunken py-3">
          {items.map(({ icon: Icon, added }, index) => (
            <span
              key={index}
              className={cx("grid size-9 place-items-center rounded-lg", added ? "bg-interactive text-on-interactive" : "bg-border-subtle text-text-muted")}
            >
              <Icon size={16} strokeWidth={1.75} />
            </span>
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-2 py-1">
          {[60, 85, 45, 75, 55].map((width, index) => (
            <div key={index} className={cx(card, "flex items-center gap-2.5 py-2")}>
              <span className="size-6 flex-none rounded-md bg-interactive-subtle" />
              <span className={soft} style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
