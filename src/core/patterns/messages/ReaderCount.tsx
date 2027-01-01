import "~/core/i18n/messages";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Modal } from "~/core/ui";
import { ReaderList, type ReaderName } from "./ReaderList";

export interface ReaderCountProps {
  count: number;
  /** Only for owner, planner and project lead: the function gives them, or not (J4 3). */
  names?: ReaderName[] | null;
  projectName: string;
  /** The reader himself, so his own row says jij. */
  meId?: string | null;
}

/**
 * Wie meeleest, in words (COMPONENTS 4.18, J4 3): 23 mensen lezen mee. Whoever gets the names opens them, grouped as
 * in the tab Chat; the others see only the number. In Berichten and on a job; the tab Chat has them beside the chat.
 */
export function ReaderCount({ count, names, projectName, meId }: ReaderCountProps) {
  const text = useText();
  const [open, setOpen] = useState(false);
  return (
    <div
      data-reader-count={count}
      className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[14px] leading-5 text-text-secondary"
    >
      <span>{text("chat.readers", { count })}</span>
      {names && (
        <>
          {/* A text button in the line itself, so it reads as the way to the names and not as a grey label. */}
          <button
            type="button"
            data-reader-open=""
            onClick={() => setOpen(true)}
            className={cx(
              "cursor-pointer rounded-sm text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover",
              focusRing,
            )}
          >
            {text("chat.readers.open")}
          </button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title={text("chat.readers.title", { projectName })}
            footer={
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {text("common.close")}
              </Button>
            }
          >
            <div className="flex flex-col gap-4">
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("chat.readers.how")}</p>
              <ReaderList names={names} meId={meId} />
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
