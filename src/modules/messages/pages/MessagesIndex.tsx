// /berichten without an open conversation: beside the list, in the middle of the pane, the line to choose one
// (messages.pick). Below 1024 pixels the list stands alone, so there is nothing beside it.
import { MessagesSquare } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { EmptyState } from "~/core/ui";

export default function MessagesIndex() {
  const text = useText();
  return (
    <div
      data-messages-pick=""
      className="hidden flex-1 items-center justify-center lg:flex"
    >
      <EmptyState
        icon={<MessagesSquare className="size-5" strokeWidth={1.75} />}
        title={text("messages.pick")}
      />
    </div>
  );
}
