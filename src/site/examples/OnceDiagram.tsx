import { BadgeCheck, ClipboardList, FileSignature, FolderKanban, IdCard, type LucideIcon } from "lucide-react";
import { cx } from "~/core/ui";
import { card, soft } from "./CoreSketch";

/**
 * How Mensen en dossiers hangs together (A03): what is kept once on the left, every job on the right,
 * each with its own dossier. A drawing of the idea, not of a page: shapes and icons, no words, and
 * hidden from a screen reader, since the text next to it says it. The counterpart of the old FitSketch on
 * Planning, so both pages open the same way.
 */
export function OnceDiagram() {
  const once: LucideIcon[] = [IdCard, FileSignature, ClipboardList];
  return (
    <figure data-diagram="once" aria-hidden="true" className="m-0 min-w-0 rounded-xl border border-border-subtle bg-surface-raised p-[18px]">
      <div className="flex items-center gap-4">
        <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border-2 border-interactive bg-interactive-subtle p-4">
          {once.map((Icon, index) => (
            <div key={index} className="flex w-full items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
              <span className="grid size-7 place-items-center rounded-lg bg-interactive text-on-interactive">
                <Icon size={14} strokeWidth={2} />
              </span>
              <span className={cx(soft, "flex-1")} />
            </div>
          ))}
        </div>
        <svg viewBox="0 0 40 200" className="h-[200px] w-8 flex-none text-border-strong" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4">
          {[30, 100, 170].map((y) => (
            <path key={y} d={`M0 100 C 24 100, 16 ${y}, 40 ${y}`} />
          ))}
        </svg>
        <div className="flex flex-1 flex-col gap-2">
          {[0, 1, 2].map((job) => (
            <div key={job} className={cx(card, "flex items-center gap-2.5 py-2.5")}>
              <span className="grid size-7 place-items-center rounded-lg bg-interactive-subtle text-interactive">
                <FolderKanban size={14} strokeWidth={2} />
              </span>
              <span className={cx(soft, "flex-1")} />
              <span className="grid size-6 place-items-center rounded-full bg-interactive-subtle text-interactive">
                <BadgeCheck size={13} strokeWidth={2} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
