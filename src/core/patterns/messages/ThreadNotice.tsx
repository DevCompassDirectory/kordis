import "~/core/i18n/messages";
import { InlineNotice } from "~/core/ui";

export interface ThreadNoticeProps {
  /** The fixed lines of this kind of conversation, as texts: practical matters only, no work instructions, nothing to a dossier. */
  rules: string[];
  /** Why nobody can write any more, as a text. Present only when the conversation is closed. */
  closed?: string | null;
}

/**
 * The fixed line above the field (COMPONENTS 4.18). Which rule stands with which conversation is the page's choice
 * (TEKSTEN-APP-MPB 2); a closed conversation says here why it cannot be written in.
 */
export function ThreadNotice({ rules, closed }: ThreadNoticeProps) {
  return (
    <div data-thread-notice className="flex flex-col gap-2">
      {closed && (
        <div data-thread-closed>
          <InlineNotice variant="neutral" title={closed} />
        </div>
      )}
      {rules.map((rule) => (
        <p
          key={rule}
          className="m-0 text-[14px] leading-[22px] text-text-secondary"
        >
          {rule}
        </p>
      ))}
    </div>
  );
}
