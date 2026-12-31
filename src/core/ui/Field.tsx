import { type ReactNode, createContext, useContext, useId } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "./focus";

export interface FieldProps {
  label: string;
  /** Under the field, never in it. */
  hint?: string;
  /** Says what has to happen, not what went wrong. */
  error?: string;
  /** Shows the word optioneel. */
  optional?: boolean;
  /** A ? with an explanation after the label (O.7), such as a HelpTip. It stands outside the label. */
  tip?: ReactNode;
  /** Why the value is fixed. The field inside can then not be changed. */
  locked?: string;
  /** A question is a field with a larger label, over the full width (KORDIS-DESIGN 4.6). */
  variant?: "default" | "question";
  /**
   * No longer does anything: a Field always fills its cell, and the form chooses the columns
   * (`grid gap-4 sm:grid-cols-2`). Kept so the places that pass it keep working.
   * @deprecated
   */
  wide?: boolean;
  /**
   * A button on the same line as the field, such as Kopieer or Nieuwe rol. Give it size md, so it is as
   * high as the field (36). The hint and the error stand under the whole row.
   */
  action?: ReactNode;
  /**
   * The label is there for a screen reader only, because the name of the field already stands as the
   * title of its group right above it (rule 11: a label never repeats the title of its group).
   */
  hideLabel?: boolean;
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
export function Field({
  label,
  hint,
  error,
  optional = false,
  tip,
  locked,
  variant = "default",
  action,
  hideLabel = false,
  children,
}: FieldProps) {
  const t = useText();
  const id = useId();
  const ids = {
    input: `${id}input`,
    label: `${id}label`,
    hint: `${id}hint`,
    error: `${id}error`,
    locked: `${id}locked`,
  };
  const describedBy =
    [error && ids.error, locked && ids.locked, hint && ids.hint]
      .filter(Boolean)
      .join(" ") || undefined;
  const context: FieldContext = {
    inputId: ids.input,
    labelId: ids.label,
    describedBy,
    invalid: Boolean(error),
    locked: Boolean(locked),
  };

  const control = (
    <Context.Provider value={context}>{children}</Context.Provider>
  );

  // The Field fills its cell: no fixed width, so the right edges of the fields in a form line up.
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {/* A hidden label takes no room, also not the gap under it. */}
      <div className={cx("flex min-w-0 items-center gap-1.5", hideLabel && !tip && "absolute")}>
        <label
          id={ids.label}
          htmlFor={ids.input}
          className={cx(
            variant === "question"
              ? "text-[15px] leading-6 font-semibold"
              : "text-[13px] leading-5 font-medium",
            hideLabel && "sr-only",
          )}
        >
          {label}
          {optional && (
            <span className="font-normal text-text-muted">
              {" "}
              ({t("common.optional")})
            </span>
          )}
        </label>
        {tip && <span className="flex flex-none items-center">{tip}</span>}
      </div>
      {action ? (
        <div data-field-row="" className="flex items-start gap-2">
          <div className="min-w-0 flex-1">{control}</div>
          <div className="flex flex-none items-center">{action}</div>
        </div>
      ) : (
        control
      )}
      {error && (
        <p
          id={ids.error}
          role="alert"
          className="m-0 text-[12px] leading-4 text-alert-fg"
        >
          {error}
        </p>
      )}
      {locked && (
        <p
          id={ids.locked}
          className="m-0 text-[12px] leading-4 text-text-muted"
        >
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
