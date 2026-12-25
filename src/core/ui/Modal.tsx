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
}

/**
 * A modal interrupts only for something that cannot be undone (KORDIS-DESIGN 4.9). It is the browser's
 * own dialog: the focus stays inside, Escape closes it and the page behind cannot be used. On closing,
 * the browser puts the focus back on what opened it. On a phone it stands at the bottom, full width.
 */
export function Modal({ open, onClose, title, children, footer, wide = false }: ModalProps) {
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
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      const first = dialog.querySelector<HTMLElement>("[data-modal-content] :is(a[href], button:not([disabled]), input, select, textarea)");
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
      className={cx(
        "m-0 mt-auto w-full max-w-none rounded-t-xl border border-border-subtle bg-surface-overlay p-0 text-text-primary shadow-md",
        "backdrop:bg-[rgb(17_22_28/0.45)]",
        "min-[560px]:m-auto min-[560px]:rounded-xl",
        wide ? "max-h-[92vh] overflow-y-auto min-[560px]:max-w-[820px]" : "min-[560px]:max-w-[440px]",
      )}
    >
      <div className="relative p-6">
        <h2 id={titleId} className="m-0 mb-2 pr-8 text-[20px] leading-7 font-semibold tracking-[-0.01em]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className={cx(
            "absolute top-4 right-4 grid size-8 place-items-center rounded-md text-text-muted hover:bg-surface-sunken hover:text-text-primary",
            focusRing,
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        <div data-modal-content="" className="text-[15px] leading-6 text-text-secondary">
          {children}
        </div>
      </div>
      {footer && (
        <div data-modal-content="" className="flex flex-wrap justify-end gap-2 border-t border-border-subtle px-6 py-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}
