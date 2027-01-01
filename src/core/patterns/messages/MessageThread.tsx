import "~/core/i18n/messages";
import "~/core/i18n/notifications";
import {
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { addDays, formatDay, formatTime, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, Field, Textarea, cx } from "~/core/ui";

/** The most a message holds, as booking_messages and conversation_messages (DATABASE 9.2). */
export const messageMaxLength = 4000;

export interface ThreadMessage {
  id: string;
  body: string;
  sentAt: string;
  own: boolean;
  /** The name from the card. */
  name: string;
  /** Owner, planner or project lead in the chat of a project: only when the function gives it (J4 3). */
  role?: "owner" | "planner" | "project_lead" | null;
  /** The company he wrote for, when it is another company than the reader's (messages.from.org). */
  orgName?: string | null;
}

export interface MessageThreadProps {
  /** Whose texts: the chat of a project (J4) or Berichten (J8). */
  space: "chat" | "messages";
  messages: ThreadMessage[];
  /** Up to where the reader had read when he opened it: the line Nieuwe berichten stands after it. */
  lastReadAt: string | null;
  /** The label of the field: chat.field.label, or messages.field.label with the other. */
  fieldLabel: string;
  /** The line when there are no messages yet. */
  empty?: string;
  /** ThreadNotice: the rule, and why it is closed. Stands at the top, above the messages (J4 3.1). */
  notice?: ReactNode;
  /**
   * Missing when the conversation is closed: then there is no field (COMPONENTS 4.18). True when it is sent; a text
   * when it failed, which the field shows while what he typed stays.
   */
  onSend?: (body: string) => Promise<true | string>;
  /**
   * chat: the messages in a box of their own that scrolls, and the field as one bar under it with the emoji and the
   * button, as a chat app (the tab Chat of a project, 27-12). stack: the messages and the field one under the other.
   */
  layout?: "stack" | "chat";
}

/** A short choice of emoji for the work on an event. They are characters of the message, not texts of the app. */
const emoji = [
  "👍",
  "👌",
  "🙏",
  "😊",
  "😂",
  "👋",
  "✅",
  "❌",
  "⏰",
  "📍",
  "🚚",
  "🅿️",
  "☕",
  "🍕",
  "🔧",
  "⚡",
  "🎤",
  "🎉",
  "🌧️",
  "☀️",
];

const dayOf = (moment: string) => today(new Date(moment));

/** Per day, the oldest first: the newest stands at the bottom (J4 3). */
export function groupPerDay<M extends { sentAt: string }>(
  messages: M[],
): Array<{ day: string; messages: M[] }> {
  const groups: Array<{ day: string; messages: M[] }> = [];
  for (const message of messages) {
    const day = dayOf(message.sentAt);
    const last = groups.at(-1);
    if (last && last.day === day) last.messages.push(message);
    else groups.push({ day, messages: [message] });
  }
  return groups;
}

/** Within this many minutes a message of the same sender stands under the one before, without his name again. */
const followMinutes = 5;

/** The message follows the one before it: the same sender, the same day, within a few minutes (J4 3, the proef). */
export function follows(before: ThreadMessage | undefined, message: ThreadMessage): boolean {
  if (!before) return false;
  if (before.own !== message.own || before.name !== message.name || (before.orgName ?? null) !== (message.orgName ?? null)) return false;
  const gap = new Date(message.sentAt).getTime() - new Date(before.sentAt).getTime();
  return gap >= 0 && gap <= followMinutes * 60_000;
}

/** The first message of someone else after lastReadAt: there the line Nieuwe berichten begins. */
export function firstUnread(
  messages: ThreadMessage[],
  lastReadAt: string | null,
): string | null {
  const read = lastReadAt ? new Date(lastReadAt).getTime() : null;
  const first = messages.find(
    (m) => !m.own && (read === null || new Date(m.sentAt).getTime() > read),
  );
  return first?.id ?? null;
}

/**
 * The messages of a conversation and the field (COMPONENTS 4.18). A message is never changed or removed: there is no
 * prop for it. Without onSend there is no field. When sending fails, the text stays.
 */
export function MessageThread({
  space,
  messages,
  lastReadAt,
  fieldLabel,
  empty,
  notice,
  onSend,
  layout = "stack",
}: MessageThreadProps) {
  const chat = layout === "chat";
  const [picking, setPicking] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const text = useText();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [spoken, setSpoken] = useState("");
  // The line stays where it was when he opened the conversation, also after it is marked as read.
  const [unreadFrom] = useState(() => firstUnread(messages, lastReadAt));
  // In the chat of a project the line says how many are new: 2 nieuw (J4 3).
  const [unreadCount] = useState(() => {
    const from = messages.findIndex((m) => m.id === unreadFrom);
    return from < 0 ? 0 : messages.slice(from).filter((m) => !m.own).length;
  });
  const unreadText = space === "chat" ? text("chat.unread.count", { count: unreadCount }) : text(`${space}.unread`);
  const end = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLLIElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const seen = useRef<Set<string> | null>(null);
  const groups = groupPerDay(messages);
  const todayDay = today();

  // In the chat the box scrolls itself, so the page does not jump: the newest at the bottom, or the line.
  const toEnd = () => {
    if (chat && box.current) box.current.scrollTop = box.current.scrollHeight;
    else end.current?.scrollIntoView?.({ block: "nearest" });
  };
  useEffect(() => {
    if (chat && box.current && line.current)
      box.current.scrollTop =
        line.current.offsetTop - box.current.offsetTop - 16;
    else if (chat) toEnd();
    else (line.current ?? end.current)?.scrollIntoView?.({ block: "nearest" });
    // Only when the conversation opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A new message of someone else while he looks: it stands there at once, and a screen reader says it (chat.arrived).
  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(messages.map((m) => m.id));
      return;
    }
    const arrived = messages.filter((m) => !seen.current!.has(m.id));
    for (const m of arrived) seen.current.add(m.id);
    const other = arrived.filter((m) => !m.own).at(-1);
    if (other) {
      setSpoken(text(`${space}.arrived`, { name: other.name }));
    }
    if (arrived.length > 0) {
      if (chat && box.current) box.current.scrollTop = box.current.scrollHeight;
      else if (other) end.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [messages, space, text, chat]);

  const dayLabel = (day: string) => {
    if (day === todayDay) {
      const word = text("common.today");
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    if (day === addDays(todayDay, -1)) return text("notifications.yesterday");
    return formatDay(day);
  };

  const author = (m: ThreadMessage) => {
    if (m.role)
      return text("chat.message.byRole", {
        name: m.name,
        role: text(`common.role.${m.role}`),
      });
    if (m.orgName)
      return text("messages.from.org", { name: m.name, orgName: m.orgName });
    return m.name;
  };

  async function send() {
    if (!onSend) return;
    const trimmed = body.trim();
    if (!trimmed) return setError(text(`${space}.error.empty`));
    if (trimmed.length > messageMaxLength)
      return setError(text(`${space}.error.long`));
    setError(null);
    setBusy(true);
    try {
      const outcome = await onSend(trimmed);
      if (outcome === true) {
        setBody("");
        setSpoken(text(`${space}.sent`));
      } else setError(outcome);
    } catch {
      setError(text(`${space}.error.failed`));
    } finally {
      setBusy(false);
    }
  }

  const left = messageMaxLength - body.trim().length;
  const hint =
    left < 400
      ? `${text(`${space}.field.hint`)} ${text(`${space}.field.left`, { count: Math.max(0, left) })}`
      : text(`${space}.field.hint`);

  // The hint stands beside the button, not in the Field, so the field still has to be described by it. Field sets
  // aria-describedby to its error; after each render the hint is added to it.
  useEffect(() => {
    const area = field.current?.querySelector("textarea");
    if (!area) return;
    const ids = (area.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter((id) => id && id !== hintId);
    area.setAttribute("aria-describedby", [...ids, hintId].join(" "));
  });

  const list = (
    <>
      {messages.length === 0 && empty ? (
        <p
          data-thread-empty
          className={cx(
            "m-0 text-[14px] leading-[22px] text-text-secondary",
            chat && "m-auto max-w-[360px] text-center",
          )}
        >
          {empty}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {unreadFrom && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  chat && box.current
                    ? (box.current.scrollTop = box.current.scrollHeight)
                    : end.current?.scrollIntoView?.({ block: "end" })
                }
              >
                {text(`${space}.latest`)}
              </Button>
            </div>
          )}
          {groups.map((group) => (
            <section
              key={group.day}
              data-thread-day={group.day}
              aria-label={dayLabel(group.day)}
              className="flex flex-col gap-2"
            >
              <h3 className="m-0 self-center text-[12px] leading-4 font-medium text-text-muted">
                {dayLabel(group.day)}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {group.messages.map((m, index) => (
                  <MessageItem
                    key={m.id}
                    message={m}
                    author={author(m)}
                    chat={chat}
                    follows={m.id !== unreadFrom && follows(group.messages[index - 1], m)}
                    unreadLine={m.id === unreadFrom ? unreadText : null}
                    lineRef={m.id === unreadFrom ? line : undefined}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {/* The point to scroll to. It takes back the gap of the thread, so the field stands 16 pixels under the
        messages and not 32. */}
      <div ref={end} data-thread-end="" aria-hidden="true" className="-mt-4" />
    </>
  );

  return (
    <div data-thread={space} className="flex flex-col gap-4">
      {notice}
      {chat ? (
        <div
          ref={box}
          data-thread-box=""
          className={cx(
            "-mx-4 flex h-[min(60vh,560px)] flex-col gap-4 overflow-y-auto bg-surface-sunken/50 px-4 py-4",
            !notice && "-mt-4",
          )}
        >
          {list}
        </div>
      ) : (
        list
      )}
      <p aria-live="polite" className="sr-only">
        {spoken}
      </p>
      {onSend && (
        // On a phone the field stays at the bottom, above the keyboard (J4 8): a bar over the full width with a line
        // above it, as StickyActionBar. From 640 pixels it simply stands under the messages.
        <div
          ref={field}
          data-thread-field
          className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-2 border-t border-border-subtle bg-surface-raised px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:pb-0"
        >
          {chat ? (
            <>
              <Field label={fieldLabel} error={error ?? undefined} hideLabel>
                <div className="flex items-end gap-2">
                  <div className="relative flex-none">
                    <button
                      type="button"
                      data-emoji-open=""
                      aria-label={text(`${space}.emoji`)}
                      aria-expanded={picking}
                      onClick={() => setPicking((open) => !open)}
                      className="grid size-11 cursor-pointer place-items-center rounded-md text-[20px] leading-none hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      <span aria-hidden="true">🙂</span>
                    </button>
                    {picking && (
                      <div
                        data-emoji-picker=""
                        onKeyDown={(event) => {
                          if (event.key === "Escape") setPicking(false);
                        }}
                        className="absolute bottom-full left-0 z-20 mb-2 grid w-[248px] grid-cols-5 gap-1 rounded-lg border border-border-subtle bg-surface-overlay p-2 shadow-md"
                      >
                        {emoji.map((e) => (
                          <button
                            key={e}
                            type="button"
                            aria-label={e}
                            className="grid size-10 cursor-pointer place-items-center rounded-md text-[20px] hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-focus-ring"
                            onClick={() => {
                              setBody((current) => current + e);
                              setPicking(false);
                              field.current?.querySelector("textarea")?.focus();
                            }}
                          >
                            {e}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div
                    className="min-w-0 flex-1"
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        void send();
                      }
                    }}
                  >
                    <Textarea
                      name={`${space}-message`}
                      value={body}
                      onChange={setBody}
                      compact
                    />
                  </div>
                  <div className="flex-none">
                    <Button
                      variant="primary"
                      loading={busy}
                      onClick={() => void send()}
                    >
                      {text(`${space}.send`)}
                    </Button>
                  </div>
                </div>
              </Field>
              <p
                id={hintId}
                data-thread-hint
                className="m-0 text-[12px] leading-[18px] text-text-muted"
              >
                {hint}
              </p>
            </>
          ) : (
            <>
              <Field label={fieldLabel} error={error ?? undefined}>
                <Textarea
                  name={`${space}-message`}
                  value={body}
                  onChange={setBody}
                  rows={3}
                />
              </Field>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p
                  id={hintId}
                  data-thread-hint
                  className="m-0 min-w-0 flex-[1_1_16rem] text-[12px] leading-[18px] text-text-muted"
                >
                  {hint}
                </p>
                <div className="ml-auto flex-none">
                  <Button
                    variant="primary"
                    loading={busy}
                    onClick={() => void send()}
                  >
                    {text(`${space}.send`)}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function MessageItem({
  message,
  author,
  unreadLine,
  lineRef,
  chat,
  follows: cont = false,
}: {
  message: ThreadMessage;
  author: string;
  follows?: boolean;
  unreadLine: string | null;
  lineRef?: Ref<HTMLLIElement>;
  chat: boolean;
}) {
  return (
    <>
      {unreadLine && (
        <li
          ref={lineRef}
          data-unread-line
          className="flex items-center gap-3 text-[12px] leading-4 font-medium text-interactive"
        >
          <span className="h-px flex-1 bg-interactive" aria-hidden="true" />
          {unreadLine}
          <span className="h-px flex-1 bg-interactive" aria-hidden="true" />
        </li>
      )}
      {chat ? (
        <li
          data-message={message.own ? "mine" : "theirs"}
          data-follows={cont ? "" : undefined}
          className={cx(
            "flex max-w-[80%] items-end gap-2",
            message.own ? "self-end" : "self-start",
            cont && "-mt-1.5",
          )}
        >
          {/* A message that follows keeps the room of the picture, so the bubbles stand in one line. */}
          {!message.own && (
            <span className={cx("flex-none", cont && "invisible")} aria-hidden={cont || undefined}>
              <Avatar name={message.name} size="md" />
            </span>
          )}
          <div
            className={cx(
              "flex min-w-0 flex-col gap-0.5 px-3.5 py-2",
              message.own
                ? "rounded-[16px] rounded-br-[4px] bg-interactive text-on-interactive"
                : "rounded-[16px] rounded-bl-[4px] border border-border-subtle bg-surface-raised",
            )}
          >
            {!message.own && (
              <span className={cx("text-[12px] leading-[18px] font-semibold text-text-secondary", cont && "sr-only")}>
                {author}
              </span>
            )}
            <p className="m-0 text-[14px] leading-[22px] break-words whitespace-pre-line">
              {message.body}
            </p>
            <time
              dateTime={message.sentAt}
              className={cx(
                "self-end text-[11px] leading-4 tabular-nums",
                message.own ? "text-on-interactive/80" : "text-text-muted",
              )}
            >
              {formatTime(message.sentAt)}
            </time>
          </div>
        </li>
      ) : (
        <li
          data-message={message.own ? "mine" : "theirs"}
          className={cx(
            "flex max-w-[85%] flex-col gap-0.5 rounded-[10px] p-3",
            message.own
              ? "self-end bg-surface-sunken"
              : "self-start border border-border-subtle",
          )}
        >
          <span className="text-[12px] leading-[18px] text-text-muted">
            {author} ·{" "}
            <time dateTime={message.sentAt}>{formatTime(message.sentAt)}</time>
          </span>
          <p className="m-0 text-[14px] leading-[22px] break-words whitespace-pre-line">
            {message.body}
          </p>
        </li>
      )}
    </>
  );
}
