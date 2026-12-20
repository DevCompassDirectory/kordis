import { type ReactNode, createContext, useContext, useId } from "react";
import { useText } from "~/core/i18n/useText";

export interface FieldProps {
  label: string;
  /** Under the field, never in it. */
  hint?: string;
  /** Says what has to happen, not what went wrong. */
  error?: string;
  /** Shows the word optioneel. */
  optional?: boolean;
  /** Why the value is fixed. The field inside can then not be changed. */
  locked?: string;
  /** A question is a field with a larger label, over the full width (KORDIS-DESIGN 4.6). */
  variant?: "default" | "question";
  /** Over the full width, for a long text such as an article (T5). Default: 420 wide. */
  wide?: boolean;
  /** The field reads its error, hint and lock from its Field. */
  children: ReactNode;
}

export interface FieldContext {
  inputId: string;
  labelId: string;
  describedBy: string | undefined;
  invalid: boolean;
  locked: boolean;
}

const Context = createContext<FieldContext | null>(null);

/** What a field inside a Field needs: its id, what describes it, and whether it is wrong or fixed. */
export function useField(): FieldContext | null {
  return useContext(Context);
}

// KORDIS-DESIGN 4.5. Optional is marked with the word, in brackets: no dash (CLAUDE.md).
export function Field({ label, hint, error, optional = false, locked, variant = "default", wide = false, children }: FieldProps) {
  const t = useText();
  const id = useId();
  const ids = { input: `${id}input`, label: `${id}label`, hint: `${id}hint`, error: `${id}error`, locked: `${id}locked` };
  const describedBy = [error && ids.error, locked && ids.locked, hint && ids.hint].filter(Boolean).join(" ") || undefined;
  const context: FieldContext = {
    inputId: ids.input,
    labelId: ids.label,
    describedBy,
    invalid: Boolean(error),
    locked: Boolean(locked),
  };

  return (
    <div className={variant === "question" || wide ? "flex flex-col gap-1.5" : "flex max-w-[420px] flex-col gap-1.5"}>
      <label
        id={ids.label}
        htmlFor={ids.input}
        className={variant === "question" ? "text-[17px] leading-[26px] font-medium" : "text-[13px] leading-5 font-medium"}
      >
        {label}
        {optional && <span className="font-normal text-text-muted"> ({t("common.optional")})</span>}
      </label>
      <Context.Provider value={context}>{children}</Context.Provider>
      {error && (
        <p id={ids.error} role="alert" className="m-0 text-[12px] leading-4 text-alert-fg">
          {error}
        </p>
      )}
      {locked && (
        <p id={ids.locked} className="m-0 text-[12px] leading-4 text-text-muted">
          {locked}
        </p>
      )}
      {hint && (
        <p id={ids.hint} className="m-0 text-[12px] leading-4 text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
