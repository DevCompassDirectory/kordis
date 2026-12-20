// Applications and questions together, the newest first (T01 3).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchInbox } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { ChoiceGroup, EmptyState, ErrorState, Field, Skeleton } from "~/core/ui";
import { InboxItem } from "./InboxItem";

export function InboxList() {
  const text = useText();
  const [filter, setFilter] = useState<"open" | "all">("open");
  const inbox = useQuery({ queryKey: ["adminInbox", filter], queryFn: () => fetchInbox(filter === "open") });

  return (
    <div className="flex flex-col gap-4">
      <Field label={text("admin.inbox.filter.label")}>
        <ChoiceGroup
          name="inbox-filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: text("admin.inbox.filter.open") },
            { value: "all", label: text("admin.inbox.filter.all") },
          ]}
        />
      </Field>
      {inbox.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void inbox.refetch()} />
      ) : !inbox.data ? (
        <Skeleton shape="card" />
      ) : inbox.data.length === 0 ? (
        filter === "open" ? (
          <EmptyState title={text("admin.inbox.empty.title")} body={text("admin.inbox.empty.body")} />
        ) : (
          <EmptyState title={text("admin.inbox.emptyAll.title")} body={text("admin.inbox.empty.body")} />
        )
      ) : (
        <div className="flex flex-col gap-3">
          {inbox.data.map((item) => (
            <InboxItem key={`${item.kind}-${item.id}`} item={item} onChanged={() => void inbox.refetch()} />
          ))}
        </div>
      )}
    </div>
  );
}
