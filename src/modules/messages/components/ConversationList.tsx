// The conversations (J8 3 point 3): the one with the last message on top. Per conversation the name, the first line of
// the last message, when, and how many unread. The open one is marked.
import { NavLink } from "react-router";
import { formatMomentDate, formatTime, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { type ConversationItem, itemHref } from "~/modules/messages/messages";

export type ListFilter =
  "all" | "projects" | "jobs" | "people" | "orgs" | "unread";
export const listFilters: ListFilter[] = [
  "all",
  "projects",
  "jobs",
  "people",
  "orgs",
  "unread",
];

export function matchesFilter(
  item: ConversationItem,
  filter: ListFilter,
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "projects":
      return item.kind === "project";
    case "jobs":
      return item.kind === "job";
    case "people":
      return item.kind === "connection" || item.kind === "colleague";
    case "orgs":
      return item.kind === "supplier";
    case "unread":
      return item.unread > 0;
  }
}

export function matchesSearch(item: ConversationItem, search: string): boolean {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return [item.name, item.projectName].some((v) =>
    v?.toLowerCase().includes(q),
  );
}

const kindKey: Record<ConversationItem["kind"], TextKey> = {
  project: "messages.kind.project",
  job: "messages.kind.job",
  connection: "messages.kind.person",
  colleague: "messages.kind.person",
  supplier: "messages.kind.org",
};

export function itemTitle(
  item: ConversationItem,
  text: ReturnType<typeof useText>,
): string {
  if (item.kind === "project")
    return text("chat.name", { projectName: item.projectName ?? item.name });
  if (item.kind === "job")
    return text("messages.item.job", {
      name: item.name,
      projectName: item.projectName ?? "",
    });
  return item.name;
}

/**
 * The rows run from edge to edge of their pane, as the rows of the Startpunt: no frame of their own inside the card.
 * Per row the name and when, the last line with the unread, and what kind of conversation it is.
 */
export function ConversationList({ items }: { items: ConversationItem[] }) {
  const text = useText();
  const day = today();
  return (
    <ul
      data-conversation-list=""
      className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0"
    >
      {items.map((item) => {
        const when = item.lastAt
          ? today(new Date(item.lastAt)) === day
            ? formatTime(item.lastAt)
            : formatMomentDate(item.lastAt)
          : null;
        const last = item.lastBody
          ? item.lastMine
            ? text("messages.item.you", { text: item.lastBody })
            : item.lastBody
          : null;
        const unread = item.unread > 0;
        return (
          <li
            key={`${item.kind}-${item.id}`}
            data-item={item.kind}
            data-unread={unread ? item.unread : undefined}
          >
            <NavLink
              to={itemHref(item)}
              className={({ isActive }) =>
                cx(
                  "flex flex-col gap-0.5 px-4 py-3 text-text-primary no-underline hover:bg-surface-sunken",
                  isActive && "bg-surface-sunken",
                  focusRing,
                  "focus-visible:-outline-offset-2",
                )
              }
            >
              <span className="flex items-baseline justify-between gap-3">
                <span
                  className={cx(
                    "min-w-0 truncate text-[14px] leading-5",
                    unread ? "font-semibold" : "font-medium",
                  )}
                >
                  {itemTitle(item, text)}
                </span>
                {when && (
                  <span className="flex-none text-[12px] leading-[18px] text-text-muted tabular-nums">
                    {when}
                  </span>
                )}
              </span>
              {(last || unread) && (
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-[13px] leading-5 text-text-secondary">
                    {last}
                  </span>
                  {unread && (
                    <span className="flex-none text-[12px] leading-[18px] font-medium text-text-primary tabular-nums">
                      {text("messages.item.unread", { count: item.unread })}
                    </span>
                  )}
                </span>
              )}
              <span className="text-[12px] leading-[18px] text-text-muted">
                {text(kindKey[item.kind])}
                {item.muted && (
                  <>
                    {" · "}
                    <span>{text("messages.item.muted")}</span>
                  </>
                )}
              </span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}
