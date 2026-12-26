import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";

type ToastKind = "confirm" | "problem";

interface ToastItem {
  id: number;
  kind: ToastKind;
  text: string;
  onRetry?: () => void;
}

export interface Toast {
  /** Quiet: a line afterwards that something worked. It goes by itself. */
  confirm: (text: string) => void;
  /** Something that can be undone did not work. It stays until it is closed. */
  problem: (text: string, options?: { onRetry?: () => void }) => void;
}

const ToastContext = createContext<Toast | null>(null);

/** How long a confirmation stays, and how many stand at once (ARCHITECTUUR 3.35). */
export const toastDuration = 4000;
const maxToasts = 3;

/**
 * The one place for messages afterwards (COMPONENTS 2, 6.2). A screen reader reads them out calmly.
 * Bottom right, on a phone at the bottom. Never green, never a check mark (KORDIS-DESIGN 4.12).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(0);

  const dismiss = useCallback(
    (id: number) => setItems((list) => list.filter((item) => item.id !== id)),
    [],
  );
  const add = useCallback((item: Omit<ToastItem, "id">) => {
    next.current += 1;
    const id = next.current;
    setItems((list) => [...list, { ...item, id }].slice(-maxToasts));
  }, []);

  const toast = useMemo<Toast>(
    () => ({
      confirm: (text) => add({ kind: "confirm", text }),
      problem: (text, options) =>
        add({ kind: "problem", text, onRetry: options?.onRetry }),
    }),
    [add],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastRegion items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

/** The toast of the provider. Outside a provider it is a mistake in the page. */
export function useToast(): Toast {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast needs a ToastProvider (AppFrame)");
  return toast;
}

function ToastRegion({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  const t = useText();
  return (
    <section
      aria-label={t("common.notifications")}
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-stretch gap-2 p-4 min-[560px]:inset-x-auto min-[560px]:right-0 min-[560px]:w-[380px]"
    >
      {items.map((item) => (
        <ToastCard
          key={item.id}
          item={item}
          onDismiss={() => onDismiss(item.id)}
        />
      ))}
    </section>
  );
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: () => void;
}) {
  const t = useText();
  const [paused, setPaused] = useState(false);

  // A confirmation goes by itself, but waits while the pointer or the focus is on it.
  useEffect(() => {
    if (item.kind !== "confirm" || paused) return;
    const timer = setTimeout(onDismiss, toastDuration);
    return () => clearTimeout(timer);
  }, [item.kind, paused, onDismiss]);

  return (
    <div
      data-toast={item.kind}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cx(
        "pointer-events-auto flex items-start gap-3 rounded-md border border-t-[3px] bg-surface-overlay px-4 py-3 shadow-md",
        // DESIGN 11.6: a purple edge on top, never green and never a check mark; red for a problem.
        item.kind === "problem"
          ? "border-alert-br border-t-alert-fg"
          : "border-border-subtle border-t-interactive",
      )}
    >
      <p className="m-0 min-w-0 flex-1 text-[13px] leading-5">{item.text}</p>
      {item.onRetry && (
        <button
          type="button"
          onClick={() => {
            onDismiss();
            item.onRetry?.();
          }}
          className={cx(
            "shrink-0 rounded-sm text-[14px] leading-[22px] font-medium text-interactive hover:text-interactive-hover",
            focusRing,
          )}
        >
          {t("common.retry")}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t("common.close")}
        className={cx(
          "grid size-[22px] shrink-0 place-items-center rounded-sm text-text-muted hover:text-text-primary",
          focusRing,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}
