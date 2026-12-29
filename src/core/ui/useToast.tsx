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
 * A dark strip at the bottom in the middle (O.10, DESIGN 11.6), above the sticky bar when there is one (through
 * --sticky-bar-h). Never green, never a check mark (KORDIS-DESIGN 4.12).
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
      // 24 above the edge, and the height of a sticky bar more when a page has one.
      style={{ bottom: "calc(24px + var(--sticky-bar-h, 0px))" }}
      className="pointer-events-none fixed inset-x-0 z-50 flex flex-col items-center gap-2 px-3"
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
        "pointer-events-auto flex max-w-[min(520px,100%)] animate-toast-in items-center gap-3 rounded-[10px] bg-text-primary px-3.5 py-2.5 text-text-inverse",
        item.kind === "problem" && "pr-2",
      )}
    >
      <p className="m-0 min-w-0 text-[13px] leading-5">{item.text}</p>
      {item.onRetry && (
        <button
          type="button"
          onClick={() => {
            onDismiss();
            item.onRetry?.();
          }}
          className={cx(
            "shrink-0 cursor-pointer rounded-sm text-[13px] leading-5 font-semibold text-text-on-dark-link hover:underline",
            focusRing,
          )}
        >
          {t("common.retry")}
        </button>
      )}
      {/* Only a problem stays until it is closed, so only a problem has a cross (O.10). */}
      {item.kind === "problem" && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("common.close")}
          className={cx(
            "grid size-[22px] shrink-0 cursor-pointer place-items-center rounded-sm opacity-70 hover:opacity-100",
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
      )}
    </div>
  );
}
