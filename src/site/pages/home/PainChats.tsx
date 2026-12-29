import { type CSSProperties, type ReactNode, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useReducedMotion } from "~/site/motion";
import { type ChatMessage, pains } from "./fixtures";
import { useSeq } from "~/site/blocks/play";

const bubble = "max-w-[92%] rounded-[14px] px-3 py-2 text-[14.5px] leading-[1.4] sm:max-w-[84%]";

/** A chat on a warm field that plays message by message when it comes into view (f-chat, f-seq). */
function Chat({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seq = useSeq(ref);
  const reduced = useReducedMotion();
  return (
    <div
      ref={ref}
      data-seq={seq}
      data-moves={reduced ? undefined : ""}
      aria-hidden="true"
      className="relative flex min-w-0 flex-col gap-2 rounded-[22px] bg-surface-tint-warm p-[clamp(18px,4vw,36px)] ring-1 ring-inset ring-border-subtle min-[861px]:min-h-[340px]"
    >
      <div className="mb-1 flex items-baseline justify-between gap-3 border-b border-border-default pb-2.5">
        <b className="text-[14.5px] font-semibold">{title}</b>
        <small className="text-[12.5px] text-text-muted">{meta}</small>
      </div>
      {children}
    </div>
  );
}

function Message({ message, index }: { message: ChatMessage; index: number }) {
  const mine = message.from === "";
  return (
    <p
      style={{ "--i": index } as CSSProperties}
      className={cx(
        bubble,
        "m-0 shadow-[0_1px_0_rgba(23,21,43,.05)]",
        mine ? "self-end rounded-br-[4px] bg-interactive-subtle" : "self-start rounded-bl-[4px] bg-surface",
      )}
    >
      {!mine && <b className="block text-[12px] font-semibold text-interactive">{message.from}</b>}
      {message.body}
    </p>
  );
}

/** Je vraagt het tien keer: the group chat, and the note on which the answers are kept. */
export function AskChat() {
  const text = useText();
  const chat = pains.ask;
  return (
    <Chat title={chat.title} meta={text("site.home.pains.ask.members", { count: chat.members })}>
      {chat.messages.map((message, index) => (
        <Message key={index} message={message} index={index} />
      ))}
      <span
        data-memo=""
        style={{ "--i": chat.messages.length } as CSSProperties}
        className="mt-1.5 self-end rounded-[4px] bg-[#f6efd5] px-3.5 py-3 text-[13.5px] leading-[1.5] text-[#4f4a33] shadow-[0_10px_18px_-10px_rgba(23,21,43,.35)] min-[861px]:absolute min-[861px]:right-[clamp(10px,3vw,28px)] min-[861px]:bottom-[clamp(-18px,-1.5vw,-10px)] min-[861px]:mt-0"
      >
        {chat.memo.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
    </Chat>
  );
}

/** Twee klussen op een dag: two companies ask for the same day, and both get a yes. */
export function DoubleChat() {
  const text = useText();
  const chat = pains.double;
  const last = chat.messages.length;
  return (
    <Chat title={chat.title} meta={text("site.home.pains.double.from")}>
      {chat.messages.map((message, index) => (
        <Message key={index} message={message} index={index} />
      ))}
      <div
        style={{ "--i": last } as CSSProperties}
        className="relative mt-2.5 grid grid-cols-[72px_1fr] items-center gap-x-2.5 gap-y-1.5 rounded-[14px] bg-surface p-3.5 ring-1 ring-inset ring-border-default"
      >
        <span className="row-span-2 text-[13px] font-semibold">{chat.day}</span>
        {chat.jobs.map((job, index) => (
          <i
            key={job}
            data-clash-job={index === 0 ? "a" : "b"}
            style={{ "--i": last } as CSSProperties}
            className="rounded-lg bg-interactive-subtle px-2.5 py-[7px] text-[13px] font-semibold text-interactive not-italic ring-[1.5px] ring-inset ring-text-primary"
          >
            {job}
          </i>
        ))}
        <span data-clash-label="" style={{ "--i": last } as CSSProperties} className="absolute -top-[11px] right-3 rounded-md bg-text-primary px-2 py-[3px] text-[12px] font-semibold text-text-inverse">
          {text("site.example.state.double")}
        </span>
      </div>
    </Chat>
  );
}

/** Iemand is ziek: the message at six in the morning, and the list you call down. */
export function SickChat() {
  const text = useText();
  const chat = pains.sick;
  const result = { none: "site.home.pains.sick.none", voicemail: "site.home.pains.sick.voicemail", calling: "site.home.pains.sick.calling" } as const;
  return (
    <Chat title={chat.title} meta={chat.at}>
      <Message message={chat.message} index={0} />
      <ul style={{ "--i": 1 } as CSSProperties} className="m-0 mt-1.5 flex list-none flex-col gap-1.5 p-0">
        {chat.calls.map((call, index) => (
          <li
            key={call.name}
            data-call={call.result === "calling" ? "ringing" : "missed"}
            style={{ "--c": index } as CSSProperties}
            className="flex justify-between gap-2.5 rounded-[10px] bg-surface px-3 py-[9px] text-[14px] font-semibold ring-1 ring-inset ring-border-default"
          >
            <span>{call.name}</span>
            <em className={cx("text-[13px] font-medium not-italic", call.result === "calling" ? "text-text-primary" : "text-text-muted")}>{text(result[call.result])}</em>
          </li>
        ))}
      </ul>
    </Chat>
  );
}
