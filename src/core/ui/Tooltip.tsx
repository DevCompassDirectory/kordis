import {
  type ReactElement,
  type ReactNode,
  cloneElement,
  useId,
  useState,
} from "react";
import { cx } from "./focus";

export interface TooltipProps {
  /** What the tooltip says. Never the only place of something someone needs to act. */
  content: ReactNode;
  /** One element that can take focus, such as a button or a link. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
}

/**
 * A dark tooltip that explains a number or a bar (KORDIS-DESIGN 11.6). It opens on hover and on focus,
 * Escape closes it, and it does not move anything around it.
 */
export function Tooltip({ content, children, side = "top" }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        hidden={!open}
        className={cx(
          "pointer-events-none absolute left-1/2 z-40 w-max max-w-[240px] -translate-x-1/2 rounded-md px-2.5 py-2 text-[12px] leading-[18px] shadow-md",
          "bg-text-primary text-surface",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {content}
      </span>
    </span>
  );
}
