import "~/core/i18n/messages";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing, Modal } from "~/core/ui";

export type ReaderGroup = "org" | "employees" | "workers" | "suppliers";

export interface ReaderName {
  name: string;
  group: ReaderGroup;
  /** The company of a supplier, shown with his name. */
  orgName?: string | null;
}

export interface ReaderCountProps {
  count: number;
  /** Only for owner, planner and project lead: the function gives them, or not (J4 3). */
  names?: ReaderName[] | null;
  projectName: string;
}

const groups: ReaderGroup[] = ["org", "employees", "workers", "suppliers"];

/**
 * Wie meeleest, in words (COMPONENTS 4.18, J4 3): 23 mensen lezen mee. Whoever gets the names opens them, grouped as
 * in Inhuur; the others see only the number.
 */
export function ReaderCount({ count, names, projectName }: ReaderCountProps) {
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
            <div data-reader-names className="flex flex-col gap-4">
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                {text("chat.readers.how")}
              </p>
              {groups.map((group) => {
                const inGroup = names.filter((n) => n.group === group);
                if (inGroup.length === 0) return null;
                return (
                  <section
                    key={group}
                    data-reader-group={group}
                    className="flex flex-col gap-1"
                  >
                    <h3 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">
                      {text(`chat.readers.group.${group}`)}
                    </h3>
                    <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[14px] leading-5">
                      {inGroup.map((n, index) => (
                        <li key={`${n.name}-${index}`}>
                          {n.orgName
                            ? text("chat.readers.supplier", {
                                name: n.name,
                                orgName: n.orgName,
                              })
                            : n.name}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
              <p className="m-0 text-[13px] leading-5 text-text-muted">
                {text("chat.readers.note")}
              </p>
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
