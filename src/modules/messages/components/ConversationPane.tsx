// The open conversation (J8 3 point 4, J4 3): a head with the name, the link to where it belongs and Stil zetten, who
// reads along, the rule, the messages and the field. Closed: readable, with the line why, and no field. The same pane
// is the tab Chat of a project (J4) and the block on a job (F4); there it has the heading of the chat instead.
// In the project it is a card as on the Startpunt; in Berichten the pane of the inbox is the card, so it has the band
// of a card without a card of its own. The field stands under a line, as the footer of the conversation.
import "~/core/i18n/messages";
import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import { useText } from "~/core/i18n/useText";
import { MessageThread, ReaderCount, ReaderList, ThreadNotice } from "~/core/patterns";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InfoTip,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type ConversationItem,
  messagesKeys,
  setMuted,
  type Soort,
} from "~/modules/messages/messages";
import {
  placeOf,
  usePersonPlace,
  useThread,
} from "~/modules/messages/useThread";

export interface ConversationPaneProps {
  soort: Soort;
  /** The project for soort project, the booking for klus, else the conversation. */
  id: string;
  /** The line of Berichten, when it is there: the name of a job and the way to a person. */
  item?: ConversationItem | null;
  /** In Berichten the head has the name and the way to the place; in the project and on a job the heading of the chat. */
  variant?: "messages" | "project" | "job";
  /** The tab Chat of a project: the card Praktisch, which the project knows (O.55). */
  practical?: ReactNode;
}

/**
 * From 640 pixels the field of the thread stands as a footer under a line over the full width of the card. On a phone
 * MessageThread makes it the bar at the bottom itself, with the same line.
 */
const fieldAsFooter =
  "sm:[&_[data-thread-field]]:-mx-4 sm:[&_[data-thread-field]]:border-t sm:[&_[data-thread-field]]:px-4 sm:[&_[data-thread-field]]:pt-4";

export function ConversationPane({
  soort,
  id,
  item,
  variant = "messages",
  practical,
}: ConversationPaneProps) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const thread = useThread(soort, id, orgId, text, item);
  const model = thread.model;
  const person = usePersonPlace(
    model,
    item,
    orgId,
    text,
    party.status === "ready" ? party.party.role : null,
  );
  const [muting, setMuting] = useState(false);
  const session = useSession();
  const meId = session.status === "signed_in" ? session.userId : null;
  const inPane = variant === "messages";

  if (thread.isError) {
    const failed = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={thread.retry}
      />
    );
    return inPane ? <div className="p-4">{failed}</div> : failed;
  }
  if (thread.missing) {
    // On his job he does not (or no longer) read the chat: the line of F4, not an error.
    if (variant === "job") {
      return (
        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-[14px] leading-5 font-semibold">
            {text("chat.heading")}
          </h2>
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("chat.notYet")}
          </p>
        </section>
      );
    }
    return <EmptyState title={text("common.error.notFound")} />;
  }
  if (!model) {
    return (
      <div
        aria-hidden="true"
        className={inPane ? "flex flex-col gap-3 p-4" : "flex flex-col gap-3"}
      >
        <Skeleton shape="text" />
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  }
  const space = model.space;
  const place = inPane ? (placeOf(model, text) ?? person) : null;

  async function toggleMute() {
    if (!model) return;
    setMuting(true);
    try {
      const done = await setMuted(model.target, !model.muted);
      if (!done) return toast.problem(text("common.error.generic"));
      toast.confirm(
        text(model.muted ? `${space}.unmute.done` : `${space}.mute.done`),
      );
      await queryClient.invalidateQueries({ queryKey: messagesKeys.all });
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setMuting(false);
    }
  }

  const muteLabel = text(model.muted ? `${space}.unmute` : `${space}.mute`);
  const body: ReactNode = (
    <>
      {model.muted && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text(`${space}.muted`)}
        </p>
      )}
      {model.readers && (
        <ReaderCount
          count={model.readers.count}
          names={model.readers.names}
          projectName={model.readers.projectName}
          meId={meId}
        />
      )}
      <MessageThread
        key={model.key}
        space={space}
        messages={model.messages}
        lastReadAt={model.lastReadAt}
        fieldLabel={model.fieldLabel}
        empty={model.empty}
        notice={<ThreadNotice rules={model.rules} closed={model.closed} />}
        onSend={model.closed && model.kind !== "job" ? undefined : thread.send}
      />
    </>
  );
  const data = {
    "data-conversation": model.kind,
    "data-closed": model.closed ? "" : undefined,
  };

  // The tab Chat of a project (J4, O.55): the conversation on the left as a chat app, on the right Praktisch and who
  // reads along. On a phone Praktisch stands above the chat and who reads along under it.
  if (variant === "project") {
    const names = model.readers?.names ?? null;
    return (
      <div
        {...data}
        className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[auto_1fr] lg:items-start lg:[grid-template-areas:'chat_practical''chat_readers']"
      >
        <div className="min-w-0 max-lg:order-2 lg:[grid-area:chat]">
          <Card
            title={model.title}
            as="h2"
            region
            tip={<InfoTip text={text("chat.help")} label={text("chat.help.label")} />}
            action={
              <>
                {model.readers && (
                  <span data-reader-count={model.readers.count} className="text-[13px] leading-5 whitespace-nowrap text-text-muted tabular-nums">
                    {text("chat.readers.short", { count: model.readers.count })}
                  </span>
                )}
                <Button variant="ghost" size="sm" loading={muting} onClick={() => void toggleMute()}>
                  {muteLabel}
                </Button>
              </>
            }
          >
            <MessageThread
              key={model.key}
              layout="chat"
              space={space}
              messages={model.messages}
              lastReadAt={model.lastReadAt}
              fieldLabel={model.fieldLabel}
              empty={model.empty}
              notice={
                <div className="flex flex-col gap-2">
                  <ThreadNotice rules={[text("chat.rule")]} closed={model.closed} boxed />
                  {model.muted && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(`${space}.muted`)}</p>}
                </div>
              }
              onSend={model.closed ? undefined : thread.send}
            />
          </Card>
        </div>
        {practical && <div className="min-w-0 max-lg:order-1 lg:[grid-area:practical]">{practical}</div>}
        {names && (
          <div className="min-w-0 max-lg:order-3 lg:[grid-area:readers]">
            <Card
              title={text("chat.readers.open")}
              as="h2"
              region
              tip={<InfoTip text={text("chat.readers.how")} label={text("chat.readers.help.label")} />}
            >
              <ReaderList names={names} meId={meId} />
            </Card>
          </div>
        )}
      </div>
    );
  }

  if (variant === "messages") {
    return (
      <section
        {...data}
        aria-label={model.title}
        className="flex min-w-0 flex-col"
      >
        {/* The band of a card, as high as the band above the list, so the two lines run on across the panes. */}
        <header className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-subtle px-4 py-2">
          <div className="flex min-w-0 grow flex-col">
            <h2 className="m-0 text-[14px] leading-5 font-semibold [overflow-wrap:anywhere]">
              {model.title}
            </h2>
            {place && (
              <Link
                className="w-fit text-[13px] leading-[18px] font-medium"
                to={place.href}
              >
                {place.label}
              </Link>
            )}
          </div>
          <Button
            variant="secondary"
            loading={muting}
            onClick={() => void toggleMute()}
          >
            {muteLabel}
          </Button>
        </header>
        <div className={`flex flex-col gap-4 p-4 ${fieldAsFooter}`}>{body}</div>
      </section>
    );
  }

  // On a job (F4) the chat is a block among the other blocks of the job, with their heading.
  return (
    <section {...data} aria-label={model.title} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="m-0 text-[14px] leading-5 font-semibold">
          {text("chat.heading")}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          loading={muting}
          onClick={() => void toggleMute()}
        >
          {muteLabel}
        </Button>
      </div>
      {body}
    </section>
  );
}
