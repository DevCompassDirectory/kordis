// The chat of a project in another page (J4): the tab Chat of the project (E4) and the block on a job (F4). On F4 it
// loads on its own: when it fails, the rest of the job works (COMPONENTS 4.18). Before his first accepted shift the
// zzp'er reads chat.notYet, and nothing loads.
import "~/core/i18n/messages";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { BlockBoundary } from "~/core/ui";
import { ConversationPane } from "~/modules/messages/components/ConversationPane";

export function ProjectChat({
  projectId,
  variant = "project",
  practical,
}: {
  projectId: string;
  variant?: "project" | "job";
  /** In the tab Chat: the card Praktisch beside the chat. */
  practical?: ReactNode;
}) {
  const text = useText();
  return (
    <BlockBoundary title={text("common.state.failed.title")}>
      <ConversationPane soort="project" id={projectId} variant={variant} practical={practical} />
    </BlockBoundary>
  );
}

/** The block on F4: after the messages of the job, never on a crew job (the page leaves it out). */
export function JobChat({ projectId, readable }: { projectId: string; readable: boolean }) {
  const text = useText();
  if (!readable) {
    return (
      <section data-job-block="chat" className="flex flex-col gap-2">
        {/* The size of the other titles on F4, in their card (D.8). */}
        <h2 className="m-0 text-[14px] leading-5 font-semibold">{text("chat.heading")}</h2>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("chat.notYet")}</p>
      </section>
    );
  }
  return (
    <div data-job-block="chat">
      <ProjectChat projectId={projectId} variant="job" />
    </div>
  );
}
