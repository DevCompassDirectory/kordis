import "~/core/i18n/messages";
import { InlineNotice } from "~/core/ui";

export interface ThreadNoticeProps {
  /** The fixed lines of this kind of conversation, as texts: practical matters only, no work instructions, nothing to a dossier. */
  rules: string[];
  /** Why nobody can write any more, as a text. Present only when the conversation is closed. */
  closed?: string | null;
  /** The rule as a quiet grey band, as above the chat of a project (J4, the proef). */
  boxed?: boolean;
}

/**
 * The fixed line above the field (COMPONENTS 4.18). Which rule stands with which conversation is the page's choice
 * (TEKSTEN-APP-MPB 2); a closed conversation says here why it cannot be written in.
 */
export function ThreadNotice({ rules, closed, boxed = false }: ThreadNoticeProps) {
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
          className={
            boxed
              ? "m-0 rounded-md bg-surface-sunken px-3 py-2 text-[12.5px] leading-[19px] text-text-secondary"
              : "m-0 text-[14px] leading-[22px] text-text-secondary"
          }
        >
          {rule}
        </p>
      ))}
    </div>
  );
}
