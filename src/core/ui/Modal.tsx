import { type ReactNode, useEffect, useId, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** A panel with a form of its own, such as Persoon inhuren over Inhuur (J2): wider, and it scrolls. */
  wide?: boolean;
  /** Side: a panel from the right, full height, for something longer (KORDIS-DESIGN 11.5). Use SidePanel. */
  placement?: "center" | "side";
  /**
   * Top: from a laptop on, the window stands at a fixed height from the top and grows downwards, so a part that
   * opens inside it does not move what is already there (Afmelden with Iemand voordragen).
   */
  anchor?: "middle" | "top";
}

/**
 * A modal interrupts only for something that cannot be undone (KORDIS-DESIGN 4.9). It is the browser's
 * own dialog: the focus stays inside, Escape closes it and the page behind cannot be used. On closing,
 * the browser puts the focus back on what opened it. On a phone it stands at the bottom, full width.
 * When the content is longer than the screen, only the body scrolls: the footer with its buttons stays in view.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
  placement = "center",
  anchor = "middle",
}: ModalProps) {
  const side = placement === "side";
  const t = useText();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Opening puts the focus inside, on the first control after the title; closing puts it back on what
  // opened it. Browsers do this themselves, but not all in the same way, so the modal does it.
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      dialog.showModal();
      const first = dialog.querySelector<HTMLElement>(
        "[data-modal-content] :is(a[href], button:not([disabled]), input, select, textarea)",
      );
      (first ?? dialog.querySelector<HTMLElement>("button"))?.focus();
    }
    if (!open && dialog.open) {
      dialog.close();
      opener.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Escape closes it through onClose, so the state stays the owner. The key itself is caught too,
      // because not every browser sends cancel; preventing it there stops the browser closing it alone.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        onClose();
      }}
      // A click on the backdrop is a click on the dialog itself, outside its content.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // Open, it is a column: the body scrolls and the footer stays in view, also on a phone where a side
      // panel is as high as the screen. Only `open:` sets the display, so a closed dialog stays hidden.
      className={cx(
        "overflow-hidden border border-border-subtle bg-surface-overlay p-0 text-text-primary shadow-md open:flex open:flex-col",
        "backdrop:bg-[rgb(17_15_36/0.45)]",
        side
          ? cx(
              "m-0 ml-auto h-dvh max-h-none w-full max-w-none rounded-none border-y-0 border-r-0",
              wide ? "min-[560px]:max-w-[720px]" : "min-[560px]:max-w-[480px]",
            )
          : cx(
              "m-0 mt-auto w-full max-w-none rounded-t-xl min-[560px]:rounded-xl",
              anchor === "top"
                ? "min-[560px]:mx-auto min-[560px]:mt-[10vh] min-[560px]:mb-auto min-[560px]:max-h-[85vh]"
                : "min-[560px]:m-auto",
              wide
                ? "max-h-[92vh] min-[560px]:max-w-[820px]"
                : "min-[560px]:max-w-[460px]",
            ),
      )}
    >
      <div
        data-modal-body=""
        className="relative min-h-0 flex-auto overflow-y-auto px-6 pt-5 pb-6"
      >
        {/* A heading under the page title: 15/24 semibold, as a part of a page (redesign rule 5). */}
        <h2
          id={titleId}
          className="m-0 mb-2 pr-8 text-[15px] leading-6 font-semibold"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className={cx(
            "absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-full text-text-muted hover:bg-surface-sunken hover:text-text-primary",
            focusRing,
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        <div
          data-modal-content=""
          className="text-[14px] leading-[22px] text-text-secondary"
        >
          {children}
        </div>
      </div>
      {footer && (
        <div
          data-modal-content=""
          data-modal-footer=""
          className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border-subtle px-6 py-4"
        >
          {footer}
        </div>
      )}
    </dialog>
  );
}
