import { createContext, type ReactNode, useContext, useEffect, useId, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** A panel with a form of its own, such as Persoon inhuren over Inhuur (J2): wider, and it scrolls. Same as size wide. */
  wide?: boolean;
  /**
   * The width in the middle (O.9, ARCHITECTUUR 3.146): narrow 460, default 500 (also with options), list 540 for a
   * window with a list and fields, wide 820.
   */
  size?: "narrow" | "default" | "list" | "wide";
  /** A ? with an explanation after the title. */
  tip?: ReactNode;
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
 * the browser puts the focus back on what opened it. In the middle on every width, also on a phone (O.10), without
 * a cross: Escape and Annuleren close it. The side panel keeps its cross until SidePanel goes (fase 6).
 * When the content is longer than the screen, only the body scrolls: the footer with its buttons stays in view.
 */
const InModal = createContext(false);

/** Whether this part stands in a Modal: a link to Help then opens in a new tab, so nothing typed is lost. */
export function useInModal(): boolean {
  return useContext(InModal);
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
  size,
  tip,
  placement = "center",
  anchor = "middle",
}: ModalProps) {
  const side = placement === "side";
  const width = size ?? (wide ? "wide" : "default");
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
      // Without a control inside, the window itself takes the focus, so Escape and Tab start there.
      (first ?? dialog.querySelector<HTMLElement>("button") ?? dialog).focus();
    }
    if (!open && dialog.open) {
      dialog.close();
      opener.current?.focus();
    }
  }, [open]);

  return (
    <InModal.Provider value={true}>
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      tabIndex={-1}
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
        "overflow-hidden border border-border-subtle bg-surface-overlay p-0 text-text-primary open:flex open:flex-col",
        side ? "shadow-md" : "shadow-dialog",
        "backdrop:bg-[rgb(23_21_43/0.28)]",
        side
          ? cx(
              "m-0 ml-auto h-dvh max-h-none w-full max-w-none rounded-none border-y-0 border-r-0",
              wide ? "sm:max-w-[720px]" : "sm:max-w-[480px]",
            )
          : cx(
              "rounded-xl",
              // On a phone 12 from the edges; the window is never wider than the screen.
              "w-[calc(100%-24px)] max-h-[calc(100dvh-24px)]",
              anchor === "top"
                ? "m-auto sm:mx-auto sm:mt-[10vh] sm:mb-auto sm:max-h-[85vh]"
                : "m-auto",
              {
                narrow: "max-w-[460px]",
                default: "max-w-[500px]",
                list: "max-w-[540px]",
                wide: "max-w-[820px] sm:max-h-[92vh]",
              }[width],
            ),
      )}
    >
      <div
        data-modal-body=""
        className={cx(
          "relative min-h-0 flex-auto overflow-y-auto",
          side ? "px-6 pt-5 pb-6" : cx("px-5 pt-4", footer ? "pb-1" : "pb-5"),
        )}
      >
        {/* The title 16 in weight 600 (O.10), with a ? after it. */}
        <div className={cx("mb-2 flex items-center gap-1.5", side && "pr-8")}>
          <h2
            id={titleId}
            className="m-0 min-w-0 text-[16px] leading-6 font-semibold"
          >
            {title}
          </h2>
          {tip && (
            <span data-modal-tip="" className="inline-flex flex-none">
              {tip}
            </span>
          )}
        </div>
        {side && (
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
        )}
        <div
          data-modal-content=""
          className="pt-0 text-[14px] leading-[22px] text-text-secondary [&_p+p]:mt-3"
        >
          {children}
        </div>
      </div>
      {footer && (
        <div
          data-modal-content=""
          data-modal-footer=""
          className={cx(
            "flex shrink-0 flex-wrap justify-end gap-2 border-t border-border-subtle",
            side ? "px-6 py-4" : "mt-3 px-5 pt-3.5 pb-4",
          )}
        >
          {footer}
        </div>
      )}
    </dialog>
    </InModal.Provider>
  );
}
