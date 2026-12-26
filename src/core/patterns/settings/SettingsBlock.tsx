import type { ReactNode } from "react";
import { cx } from "~/core/ui";

export interface SettingsBlockProps {
  title: string;
  /** What the block is for, in a sentence. */
  description?: string;
  /** The control on the right, such as a Switch or a Button. Under the text on a phone. */
  control?: ReactNode;
  /**
   * The control stays on the right of the title on a phone too, for a small control such as a Switch, so a list
   * of switches does not grow to one tall row each.
   */
  inline?: boolean;
  /** Fields under the text, for a block with a form. */
  children?: ReactNode;
}

/**
 * A block of a settings page (KORDIS-DESIGN 11.9): title and explanation on the left, the control on the right,
 * under the text on a phone. Blocks stand straight in the body of a card, one after the other, without a gap
 * of their own: a line divides them, the first starts on the padding of the card and the last ends on it.
 * A title on its own is centred on its control; with an explanation the control lines up with the title.
 * For a Switch as the control, give it hideLabel: the title already names it.
 */
export function SettingsBlock({
  title,
  description,
  control,
  inline = false,
  children,
}: SettingsBlockProps) {
  return (
    <section
      data-settings-block=""
      className="border-b border-border-subtle py-4 first:pt-0 last:border-b-0 last:pb-0"
    >
      <div
        className={cx(
          "flex gap-3",
          inline ? "flex-row" : "flex-col sm:flex-row",
          description
            ? inline
              ? "items-start"
              : "sm:items-start"
            : inline
              ? "items-center"
              : "sm:items-center",
        )}
      >
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[14px] leading-5 font-semibold">{title}</h3>
          {description && (
            <p className="m-0 mt-0.5 text-[13px] leading-5 text-text-secondary">
              {description}
            </p>
          )}
        </div>
        {control && <div className="flex-none">{control}</div>}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </section>
  );
}
