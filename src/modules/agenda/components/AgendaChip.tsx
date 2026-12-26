// One item of the agenda: a bar in the month, a block in the week (G1 3). A job opens the job (F4); a
// project opens the card with who stands on it (G1 3); held days and blocks only show. No price and no
// state of a dossier (G1 8). Never green or orange: those are for the outcome of a dossier.
import {
  Ban,
  Briefcase,
  CalendarClock,
  Clock,
  type LucideIcon,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { formatDay, formatTime } from "~/core/i18n/format";
import { shiftTimeZone } from "~/core/patterns";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import type { AgendaItem, ItemKind } from "~/modules/agenda/agenda";

/** What an item says, in words: for the bar, its title and a screen reader. */
export function itemText(text: TextFunction, item: AgendaItem): string {
  switch (item.kind) {
    case "job":
      return text("agenda.item.job", {
        projectName: item.projectName ?? "",
        orgName: item.orgName ?? "",
      });
    case "pending":
      return text("agenda.item.pending", {
        projectName: item.projectName ?? "",
      });
    case "held":
      return text("agenda.item.held", {
        orgName: item.orgName ?? "",
        date: formatDay(item.until!),
      });
    case "blocked":
      return text("agenda.item.blocked");
    case "project":
      return text("agenda.item.project", {
        projectName: item.projectName ?? "",
        count: item.people?.length ?? 0,
      });
    case "shift":
      return text("agenda.item.shift.short", {
        start: formatTime(item.shift!.startsAt, shiftTimeZone),
        projectName: item.projectName ?? "",
      });
  }
}

export const itemIcons: Record<ItemKind, LucideIcon> = {
  job: Briefcase,
  pending: Briefcase,
  held: Clock,
  blocked: Ban,
  project: Users,
  shift: CalendarClock,
};

// A job, a project and a shift are a bar with a coloured edge on the left (KORDIS-DESIGN 11.10); what still
// waits is dotted.
const accent =
  "border-transparent border-l-[3px] border-l-interactive bg-interactive-subtle text-interactive";

export const itemStyles: Record<ItemKind, string> = {
  job: accent,
  project: accent,
  shift: accent,
  pending: "border-dashed border-interactive bg-surface text-interactive",
  held: "border-border-default bg-surface-sunken text-text-secondary",
  blocked:
    "border-dashed border-border-strong bg-surface-sunken text-text-secondary",
};

/** The kinds with the coloured edge: they keep it when the bar goes on from the week before. */
const accented = new Set<ItemKind>(["job", "project", "shift"]);

export interface AgendaChipProps {
  item: AgendaItem;
  /** A job opens F4 only for a sole trader: an employee has no page for it. */
  linkJobs: boolean;
  onProject: (item: AgendaItem) => void;
  /** The bar goes on before or after this week: its corner there is square. */
  before?: boolean;
  after?: boolean;
  className?: string;
  /** In the week the label runs over more lines; in the month a bar stays one line. */
  wrap?: boolean;
}

export function AgendaChip({
  item,
  linkJobs,
  onProject,
  before = false,
  after = false,
  className,
  wrap = false,
}: AgendaChipProps) {
  const text = useText();
  const label = itemText(text, item);
  const Icon = itemIcons[item.kind];
  const kind: ItemKind =
    item.kind === "shift" && !item.shift?.confirmed ? "pending" : item.kind;
  const classes = cx(
    cx(
      "flex min-w-0 gap-1.5 border px-2 py-1 text-[12px] leading-4 font-medium no-underline",
      wrap ? "items-start" : "items-center",
    ),
    // Going on from the week before or into the next: that corner is square. The coloured edge stays.
    before
      ? cx("rounded-l-none", !accented.has(kind) && "border-l-0")
      : "rounded-l-md",
    after ? "rounded-r-none border-r-0" : "rounded-r-md",
    itemStyles[kind],
    className,
  );
  const content = (
    <>
      <Icon
        aria-hidden="true"
        className={cx("size-3.5 shrink-0", wrap && "mt-px")}
      />
      <span className={wrap ? "min-w-0 break-words" : "truncate"}>{label}</span>
    </>
  );
  const job = item.kind === "job" || item.kind === "pending";

  if (job && linkJobs && item.id)
    return (
      <Link
        to={href("job", { id: item.id })}
        data-agenda-item={item.kind}
        title={label}
        className={cx(classes, focusRing, "hover:underline")}
      >
        {content}
      </Link>
    );
  if (item.kind === "project" || item.kind === "shift")
    return (
      <button
        type="button"
        data-agenda-item={item.kind}
        data-confirmed={item.shift ? String(item.shift.confirmed) : undefined}
        title={label}
        onClick={() => onProject(item)}
        className={cx(classes, focusRing, "w-full text-left hover:underline")}
      >
        {content}
      </button>
    );
  return (
    <span data-agenda-item={item.kind} title={label} className={classes}>
      {content}
    </span>
  );
}
