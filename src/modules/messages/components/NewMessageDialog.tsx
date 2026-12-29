// Nieuw bericht (J8 4): choose with whom, from who has an active relation with you, or a colleague
// (conversation_contacts). Is there a conversation already, it opens. A project or a job is not chosen here.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, cx, ErrorState, Field, focusRing, Modal, Skeleton, TextInput } from "~/core/ui";
import {
  type Contact,
  type Contacts,
  fetchContacts,
  messagesKeys,
} from "~/modules/messages/messages";
import { useStartConversation } from "~/modules/messages/useStart";

type Group = { key: string; title: TextKey; contacts: Contact[] };

/** The groups that hold someone, in the order of the dialog (TEKSTEN-APP-MPB 2). */
export function contactGroups(c: Contacts): Group[] {
  return [
    {
      key: "network",
      title: "messages.new.group.network" as const,
      contacts: c.people,
    },
    {
      key: "suppliers",
      title: "messages.new.group.suppliers" as const,
      contacts: c.companies.filter((x) => x.relation !== "client"),
    },
    {
      key: "clients",
      title: "messages.new.group.clients" as const,
      contacts: [
        ...c.clients,
        ...c.companies.filter((x) => x.relation === "client"),
      ],
    },
    {
      key: "colleagues",
      title: "messages.new.group.colleagues" as const,
      contacts: c.colleagues,
    },
  ].filter((g) => g.contacts.length > 0);
}

export function NewMessageDialog({
  orgId,
  onClose,
}: {
  orgId: string;
  onClose: () => void;
}) {
  const text = useText();
  const contacts = useQuery({
    queryKey: messagesKeys.contacts(orgId),
    queryFn: () => fetchContacts(orgId),
  });
  const [search, setSearch] = useState("");
  const { start, busy } = useStartConversation();
  const q = search.trim().toLowerCase();
  const groups = contacts.data ? contactGroups(contacts.data) : [];
  const shown = groups
    .map((g) => ({
      ...g,
      contacts: g.contacts.filter(
        (c) => !q || c.name.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.contacts.length > 0);

  return (
    <Modal
      open
      onClose={onClose}
      title={text("messages.new.title")}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {text("common.cancel")}
        </Button>
      }
    >
      {/* The box keeps its height and its place while the contacts load: the search field stands there from the
          start, and the skeleton and the groups take the same room under it. */}
      <div data-new-message="" className="flex min-h-[384px] flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("messages.new.note")}
        </p>
        {contacts.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            onRetry={() => void contacts.refetch()}
          />
        ) : contacts.isSuccess && groups.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("messages.new.empty")}
          </p>
        ) : (
          <>
            <Field label={text("messages.new.search")}>
              <TextInput
                name="new-message-search"
                value={search}
                onChange={setSearch}
              />
            </Field>
            <div
              data-new-message-list=""
              className="flex min-h-[222px] flex-col gap-4"
            >
              {contacts.isPending ? (
                <div aria-hidden="true" className="flex flex-col gap-2">
                  <Skeleton shape="row" count={4} />
                </div>
              ) : (
                <>
                  {shown.length === 0 && (
                    <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                      {text("messages.new.noResult")}
                    </p>
                  )}
                  {/* Each contact is a row over the full width, with the avatar and the name. The heading of a
                      group and the names start on the same line, 8 pixels inside the hover of the row. */}
                  <div
                    role="group"
                    aria-label={text("messages.new.to")}
                    className="-mx-2 flex flex-col gap-3"
                  >
                    {shown.map((g) => (
                      <section
                        key={g.key}
                        data-contact-group={g.key}
                        className="flex flex-col gap-0.5"
                      >
                        <h3 className="m-0 px-2 text-[13px] leading-5 font-medium text-text-secondary">
                          {text(g.title)}
                        </h3>
                        <ul className="m-0 flex list-none flex-col p-0">
                          {g.contacts.map((c) => (
                            <li
                              key={`${c.kind}-${c.withId}-${c.relation ?? ""}`}
                            >
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void start({
                                    kind: c.kind,
                                    withId: c.withId,
                                    name: c.name,
                                    conversationId: c.conversationId,
                                  }).then((ok) => {
                                    if (ok) onClose();
                                  })
                                }
                                className={cx(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left text-[14px] leading-5 font-medium text-text-primary hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-45",
                                  focusRing,
                                )}
                              >
                                <Avatar name={c.name} size="md" />
                                <span className="min-w-0 truncate">
                                  {c.name}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
