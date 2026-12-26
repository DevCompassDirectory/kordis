// /berichten/:soort/:id (J8): from 1024 pixels the open conversation beside the list; below that its own screen in
// the card, with Alle gesprekken.
import { ArrowLeft } from "lucide-react";
import { Link, useOutletContext, useParams } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { EmptyState, cx, focusRing } from "~/core/ui";
import { ConversationPane } from "~/modules/messages/components/ConversationPane";
import { type ConversationItem, isSoort } from "~/modules/messages/messages";

export default function ConversationPage() {
  const text = useText();
  const { soort, id = "" } = useParams();
  const { items } = useOutletContext<{ items: ConversationItem[] }>();
  if (!isSoort(soort) || !id)
    return <EmptyState title={text("common.error.notFound")} />;
  const item =
    items.find((i) =>
      soort === "project"
        ? i.kind === "project" && i.projectId === id
        : soort === "klus"
          ? i.kind === "job" && i.id === id
          : i.kind !== "project" && i.kind !== "job" && i.id === id,
    ) ?? null;
  return (
    <div className="flex min-w-0 flex-col">
      {/* Below 1024 pixels the way back to the list stands above the band of the conversation, in the card. */}
      <div className="border-b border-border-subtle px-4 py-2.5 lg:hidden">
        <Link
          className={cx(
            "inline-flex items-center gap-1.5 text-[14px] leading-5 text-text-secondary no-underline hover:text-text-primary",
            focusRing,
          )}
          to={href("messages")}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {text("messages.back")}
        </Link>
      </div>
      <ConversationPane
        key={`${soort}-${id}`}
        soort={soort}
        id={id}
        item={item}
      />
    </div>
  );
}
