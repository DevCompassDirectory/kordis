// J8 Berichten (step P.14, ARCHITECTUUR 3.110): every conversation of the company you work for in one place: the chats
// of your projects, the messages of your jobs, and your conversations with a person or a company. From 1024 pixels
// the open conversation stands beside the list; below that the list first, and the conversation as its own screen in
// the card. Nieuw bericht opens the conversation there is, or starts one. Nothing here reaches a dossier.
import "~/core/i18n/messages";
import "~/core/i18n/notifications";
import { useState } from "react";
import { Outlet, useParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilteredEmpty } from "~/core/patterns";
import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  InlineNotice,
  Select,
  Skeleton,
  TextInput,
  cx,
} from "~/core/ui";
import {
  ConversationList,
  type ListFilter,
  listFilters,
  matchesFilter,
  matchesSearch,
} from "~/modules/messages/components/ConversationList";
import { NewMessageDialog } from "~/modules/messages/components/NewMessageDialog";
import {
  useConversations,
  useMessagesCount,
} from "~/modules/messages/useMessages";

export default function MessagesPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const { soort } = useParams();
  const open = Boolean(soort);
  const list = useConversations(orgId);
  const { otherOrgs } = useMessagesCount(orgId);
  const [filter, setFilter] = useState<ListFilter>("all");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const items = list.data ?? [];
  const shown = items.filter(
    (i) => matchesFilter(i, filter) && matchesSearch(i, search),
  );
  const filtered = filter !== "all" || search.trim() !== "";
  const none = list.isSuccess && items.length === 0;
  // Without any conversation there is nothing to choose: the card is one pane with the explanation.
  const single = none && !open;
  const create = () => setCreating(true);

  // Nieuw bericht is the handling of the page. On a phone an open conversation is its own screen, with the field at
  // the bottom: then there is no bar with Nieuw bericht over it. From 640 pixels it stays at the top right, so
  // nothing moves when a conversation opens. The two panes start only at 1024 pixels: with the rail open, a narrower
  // card leaves the conversation too little room for its text.
  const primary =
    orgId && !open ? { label: text("messages.new"), onClick: create } : null;
  const aside =
    orgId && open ? (
      <span className="max-sm:hidden">
        <Button variant="primary" onClick={create}>
          {text("messages.new")}
        </Button>
      </span>
    ) : undefined;

  let listBody;
  if (list.isError) {
    listBody = (
      <div className="p-4">
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void list.refetch()}
        />
      </div>
    );
  } else if (list.isPending) {
    listBody = (
      <div aria-hidden="true" className="flex flex-col gap-2 p-4">
        <Skeleton shape="row" count={3} />
      </div>
    );
  } else if (none) {
    listBody = (
      <EmptyState
        title={text("messages.empty.title")}
        body={text("messages.empty.body")}
      />
    );
  } else if (shown.length === 0 && filtered) {
    listBody = (
      <FilteredEmpty
        onReset={() => {
          setFilter("all");
          setSearch("");
        }}
      />
    );
  } else {
    listBody = <ConversationList items={shown} />;
  }

  return (
    <div data-page="messages">
      <PageShell
        title={text("messages.title")}
        primaryAction={primary}
        titleAside={aside}
        width="wide"
        notice={
          otherOrgs.length > 0 ? (
            <div className="flex flex-col gap-2">
              {otherOrgs.map((o) => (
                <div key={o.orgId} data-other-org="">
                  <InlineNotice
                    variant="neutral"
                    title={text("messages.otherOrg", { orgName: o.orgName })}
                  />
                </div>
              ))}
            </div>
          ) : undefined
        }
      >
        {/* One card in two panes, as the inbox of DESIGN 11.3: the list left, the conversation right. The bands at
            the top of both panes are as high, so their lines run on. Below 1024 pixels first the list, then the
            conversation in its place. */}
        <div
          data-messages=""
          className={cx(
            "grid rounded-lg border border-border-subtle bg-surface-raised shadow-sm",
            !single &&
              "lg:min-h-[480px] lg:grid-cols-[minmax(260px,340px)_minmax(0,1fr)]",
          )}
        >
          <div
            className={cx(
              "flex min-w-0 flex-col overflow-hidden rounded-[7px]",
              !single &&
                "lg:rounded-r-none lg:border-r lg:border-border-subtle",
              open && "max-lg:hidden",
            )}
          >
            <div className="flex min-h-14 items-center gap-3 border-b border-border-subtle px-4 py-2">
              <h2 className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold">
                {text("messages.list")}
                {list.isSuccess && items.length > 0 && (
                  <>
                    {" "}
                    <span className="ml-1 font-normal text-text-muted tabular-nums">
                      {shown.length}
                    </span>
                  </>
                )}
              </h2>
              {!none && (
                <div className="w-[140px] flex-none">
                  <Select<ListFilter>
                    name="messages-filter"
                    size="sm"
                    label={text("messages.filter")}
                    value={filter}
                    onChange={setFilter}
                    options={listFilters.map((f) => ({
                      value: f,
                      label: text(`messages.filter.${f}`),
                    }))}
                  />
                </div>
              )}
            </div>
            {!none && (
              <div className="border-b border-border-subtle px-4 py-3">
                <Field label={text("messages.search")}>
                  <TextInput
                    name="messages-search"
                    value={search}
                    onChange={setSearch}
                  />
                </Field>
              </div>
            )}
            {listBody}
          </div>
          {!single && (
            <div
              className={cx("flex min-w-0 flex-col", !open && "max-lg:hidden")}
            >
              <Outlet context={{ items }} />
            </div>
          )}
        </div>
      </PageShell>
      {creating && orgId && (
        <NewMessageDialog orgId={orgId} onClose={() => setCreating(false)} />
      )}
    </div>
  );
}
