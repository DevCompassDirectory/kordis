import { ChevronDown, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

export interface PropertiesBlock {
  key: string;
  title: string;
  /** Label and value. A long value wraps; it never runs out of the column. */
  rows: Array<{ label: string; value: ReactNode }>;
  /** Shows Wijzigen. Only when the role may change it. */
  onEdit?: () => void;
  defaultOpen?: boolean;
  /** A handling of its own under the rows, before Wijzigen. */
  footer?: ReactNode;
}

export interface PropertiesPanelProps {
  blocks: PropertiesBlock[];
  /**
   * fixed (the default): every label column is 96 pixels, so the values of all blocks start on one line, as on
   * Opzet. auto: as wide as the longest label of the block, at most 96 pixels, for short labels such as E-mail
   * and Telefoon, so a long value gets the room. A single word longer than that is never cut off.
   */
  labelWidth?: "fixed" | "auto";
}

const labelColumns = {
  fixed: "grid-cols-[minmax(0,96px)_minmax(0,1fr)]",
  auto: "grid-cols-[fit-content(96px)_minmax(0,1fr)]",
};

/**
 * The column of properties on a detail page (KORDIS-DESIGN 11.4): blocks that fold away, each with Wijzigen
 * when you may. Folding is the browser's own details element, so it works with the keyboard.
 */
export function PropertiesPanel({
  blocks,
  labelWidth = "fixed",
}: PropertiesPanelProps) {
  const text = useText();
  return (
    <div data-properties="" className="flex flex-col gap-3">
      {blocks.map((block) => (
        <details
          key={block.key}
          open={block.defaultOpen ?? true}
          className="group rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
        >
          <summary
            className={cx(
              "flex cursor-pointer list-none items-center gap-2 rounded-lg px-3.5 py-2.5 text-[13px] leading-5 font-semibold [&::-webkit-details-marker]:hidden",
              focusRing,
            )}
          >
            <ChevronDown
              aria-hidden="true"
              className="size-3.5 flex-none text-text-muted transition-transform group-[:not([open])]:-rotate-90"
            />
            <span className="min-w-0 flex-1 truncate">{block.title}</span>
          </summary>
          <div className="border-t border-border-subtle px-3.5 py-3">
            <dl
              data-label-width={labelWidth}
              className={cx(
                "m-0 grid gap-x-2.5 gap-y-2 text-[13px] leading-5",
                labelColumns[labelWidth],
              )}
            >
              {block.rows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-text-muted">{row.label}</dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            {block.footer && <div className="mt-3">{block.footer}</div>}
            {block.onEdit && (
              <button
                type="button"
                onClick={block.onEdit}
                className={cx(
                  "mt-3 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-interactive hover:text-interactive-hover",
                  focusRing,
                )}
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                {text("common.edit")}
                <span className="sr-only">: {block.title}</span>
              </button>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
