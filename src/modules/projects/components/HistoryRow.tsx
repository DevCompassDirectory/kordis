// One line of the history (E4.4 3): the time, who did it, and what happened in one sentence. The day stands once,
// above its lines. What one person did to more people or shifts in a few minutes is one line, with the names and
// the count (0144). A change of the project or of a shift folds open, with the arrow at the right, to Was and Nu per
// field. The line links to the
// step it is about, under the sentence; nothing on it can be changed (E4.4 4).
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router";
import {
  addDays,
  dayOfWeek,
  formatDay,
  formatList,
  formatMoney,
  formatShortDay,
  formatTime,
  weekdayName,
} from "~/core/i18n/format";
import "~/core/i18n/projects";
import { shiftTimeZone } from "~/core/patterns";
import type { TextKey } from "~/core/i18n/resources";
import { type TextFunction, useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Avatar, cx, focusRing } from "~/core/ui";
import {
  countedKinds,
  type HistoryChange,
  type HistoryField,
  type HistoryRow as Row,
} from "~/modules/projects/history";
import { countryKey, isWorkCountry } from "~/modules/projects/projects";

const fieldKey = (field: HistoryField): TextKey =>
  field === "budget" || field === "lead" || field === "shift"
    ? `history.field.${field}`
    : `project.${field}`;

type ShiftValue = Extract<HistoryChange, { field: "shift" }>["was"];

function shiftValue(text: TextFunction, value: ShiftValue): string {
  if (!value?.day) return "";
  return text("history.shift.time", {
    day: formatShortDay(value.day),
    name: value.name ?? "",
    from: value.from ? formatTime(value.from, shiftTimeZone) : "",
    to: value.to ? formatTime(value.to, shiftTimeZone) : "",
  });
}

/** The value of a field as the project shows it: a period as its two days, a country by its name, money in euros. */
function changeValue(text: TextFunction, change: HistoryChange, side: "was" | "becomes"): string {
  switch (change.field) {
    case "period": {
      const value = change[side];
      return value ? text("common.period", { from: formatDay(value.from), to: formatDay(value.to) }) : "";
    }
    case "budget": {
      const value = change[side];
      return value === null ? "" : formatMoney(value, { whole: true });
    }
    case "shift":
      return shiftValue(text, change[side]);
    case "lead":
      return formatList(change[side] ?? []);
    case "country": {
      const value = change[side];
      if (value === null) return "";
      return isWorkCountry(value) ? text(countryKey(value)) : value;
    }
    default:
      return change[side] ?? "";
  }
}

/**
 * The shifts of a line in words: Opbouw op vr, za en zo, Afbouw op zo. Within one week a day is its weekday; over
 * more weeks it is the short date, so no two days read the same.
 */
function shiftItems(text: TextFunction, items: Row["items"]): string {
  const days = items.flatMap((item) => (item.day ? [item.day] : [])).sort();
  const oneWeek = days.length > 0 && addDays(days[0]!, 6) >= days.at(-1)!;
  const dayWord = (day: string) => (oneWeek ? weekdayName(dayOfWeek(day), "short") : formatShortDay(day));
  const byName = new Map<string, string[]>();
  for (const item of [...items].sort((a, b) => (a.day ?? "").localeCompare(b.day ?? ""))) {
    if (!item.day) continue;
    const name = item.name ?? "";
    const list = byName.get(name) ?? [];
    if (!list.includes(item.day)) list.push(item.day);
    byName.set(name, list);
  }
  return [...byName.entries()]
    .map(([name, list]) => {
      const when = formatList(list.map(dayWord));
      return name ? text("history.shift.item", { name, day: when }) : when;
    })
    .join(", ");
}

export function historySentence(text: TextFunction, row: Row): string {
  const someone = text("history.someone");
  const name = row.name ?? someone;
  const values = {
    actor: row.actor ?? someone,
    name,
    names: row.names.length > 1 ? formatList(row.names) : name,
    role: row.role ?? "",
    certificate: row.certificate ?? "",
    document: row.document ?? "",
    reason: row.reason ?? "",
    items: shiftItems(text, row.items),
    yes: row.yes ?? 0,
    // As in the proef: wijzigde het project: begroting en projectleider.
    fields: formatList(row.fields.map((field) => text(fieldKey(field)).toLocaleLowerCase("nl"))),
  };
  if (row.kind === "ask.answered" && (row.yes ?? 0) === 0)
    return text("history.event.ask.answered.none", values);
  if (countedKinds.includes(row.kind))
    return text(`history.event.${row.kind}` as TextKey, { ...values, count: row.count ?? 1 });
  return text(`history.event.${row.kind}` as TextKey, values);
}

const wayClass = cx(
  "rounded-sm text-[13px] leading-5 font-medium text-interactive no-underline hover:text-interactive-hover",
  focusRing,
);

/** The one way on from a line: the step it is about, or the dossier. */
function wayOf(row: Row, projectId: string): { to: string; label: TextKey } | null {
  switch (row.way) {
    case "opzet":
      return { to: href("projectRoles", { id: projectId }), label: "history.open.opzet" };
    case "uitvragen":
      return { to: href("projectAsk", { id: projectId }), label: "history.open.uitvragen" };
    case "inplannen":
      return { to: href("projectTeam", { id: projectId }), label: "history.open.inplannen" };
    case "dossier":
      return row.dossierId ? { to: href("dossier", { id: row.dossierId }), label: "history.open.dossier" } : null;
    default:
      return null;
  }
}

/** The sentence with its subject, the one who acted or the one it is about, in bold at the start, as in the proef. */
function Sentence({ text, row }: { text: TextFunction; row: Row }) {
  const sentence = historySentence(text, row);
  const subject = [row.actor, row.name].find((who): who is string => !!who && sentence.startsWith(who));
  if (!subject) return <>{sentence}</>;
  return (
    <>
      <strong className="font-semibold">{subject}</strong>
      {sentence.slice(subject.length)}
    </>
  );
}

export function HistoryRow({ row, projectId }: { row: Row; projectId: string }) {
  const text = useText();
  const way = wayOf(row, projectId);
  const [open, setOpen] = useState(false);
  const changesId = useId();
  const hasChanges = row.changes.length > 0;
  const sentence = historySentence(text, row);
  const who = [row.actor, row.name].find((w): w is string => !!w && sentence.startsWith(w)) ?? null;
  return (
    <li
      data-history={row.id}
      data-kind={row.kind}
      className="grid grid-cols-[3rem_auto_minmax(0,1fr)_auto] items-start gap-x-3 border-b border-border-subtle px-4 py-3 last:border-b-0"
    >
      <p className="m-0 text-[13px] leading-[22px] text-text-muted tabular-nums">
        <time dateTime={row.at}>{formatTime(row.at)}</time>
      </p>
      {who ? <Avatar name={who} size="sm" /> : <span className="w-[22px]" aria-hidden="true" />}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 text-[14px] leading-[22px]">
          <Sentence text={text} row={row} />
        </p>
        {way && (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link className={wayClass} to={way.to}>
              {text(way.label)}
            </Link>
          </div>
        )}
      </div>
      {hasChanges ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? changesId : undefined}
          aria-label={text("history.changes")}
          onClick={() => setOpen((v) => !v)}
          className={cx("grid size-7 place-items-center rounded-sm text-text-muted hover:text-text-primary", focusRing)}
        >
          <ChevronDown aria-hidden="true" className={cx("size-4 transition-transform duration-[120ms]", open && "rotate-180")} />
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
      {hasChanges && open && (
        <dl id={changesId} data-history-changes="" className="col-span-full m-0 mt-2 flex flex-col gap-2 text-[13px] leading-5 sm:col-start-3">
          {row.changes.map((c, i) => {
            const label = text(fieldKey(c.field));
            const was = changeValue(text, c, "was") || text("project.leads.none");
            const now = changeValue(text, c, "becomes") || text("project.leads.none");
            return (
              <div
                key={`${c.field}-${i}`}
                data-change={c.field}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-md bg-surface-sunken px-3 py-2"
              >
                <dt className="text-text-muted">{text("history.was")}</dt>
                <dd className="m-0 text-text-muted line-through">
                  {label} {was}
                </dd>
                <dt className="text-text-muted">{text("history.becomes")}</dt>
                <dd className="m-0 text-text-primary">
                  {label} {now}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </li>
  );
}
