import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

/** The shortest password Kordis takes. Equal to the setting in Supabase (ARCHITECTUUR 3.4). */
export const minPasswordLength = 12;

const common = [
  "wachtwoord",
  "password",
  "kordis",
  "welkom",
  "qwerty",
  "azerty",
  "letmein",
  "geheim",
];

/** Short, easy to guess, or strong enough. Only a hint: Supabase decides. */
export function passwordStrength(value: string): "short" | "weak" | "ok" {
  if (value.length < minPasswordLength) return "short";
  const lower = value.toLowerCase();
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((kind) =>
    kind.test(value),
  ).length;
  const distinct = new Set(lower).size;
  if (
    distinct < 6 ||
    common.some((word) => lower.includes(word)) ||
    (kinds < 2 && value.length < 16)
  )
    return "weak";
  return "ok";
}

export interface PasswordFieldProps {
  name: string;
  /** current-password to log in, new-password to choose one: a password manager reads this. */
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  /** Shows under the field whether the new password is long and strong enough. */
  strength?: boolean;
}

/** A password with a button to show it (C1, C6). One field, never two: who can see it, need not type it twice. */
export function PasswordField({
  name,
  autoComplete,
  value,
  onChange,
  strength = false,
}: PasswordFieldProps) {
  const text = useText();
  const field = useField();
  const [shown, setShown] = useState(false);
  // While the field shows an error, the hint keeps quiet: the same words never stand twice.
  const level =
    strength && value.length > 0 && !field?.invalid
      ? passwordStrength(value)
      : null;
  const hintId = field ? `${field.inputId}strength` : undefined;
  const describedBy =
    [field?.describedBy, level && hintId].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        <input
          id={field?.inputId}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          spellCheck={false}
          autoCapitalize="none"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={field?.invalid || undefined}
          aria-describedby={describedBy}
          className={cx(inputClass, "h-10 pr-24 pl-3")}
        />
        <button
          type="button"
          aria-pressed={shown}
          aria-controls={field?.inputId}
          onClick={() => setShown((value) => !value)}
          className={cx(
            "absolute top-1 right-1 h-8 cursor-pointer rounded-sm border-0 bg-transparent px-2 text-[13px] font-medium text-interactive hover:text-interactive-hover",
            focusRing,
          )}
        >
          <span aria-hidden="true">
            {text(shown ? "common.hide" : "common.show")}
          </span>
          <span className="sr-only">
            {text(
              shown
                ? "common.field.password.hide"
                : "common.field.password.show",
            )}
          </span>
        </button>
      </div>
      {strength && (
        <p
          id={hintId}
          aria-live="polite"
          data-strength={level ?? undefined}
          className="m-0 min-h-5 text-[13px] leading-5 text-text-secondary"
        >
          {level && text(`common.field.password.${level}`)}
        </p>
      )}
    </div>
  );
}
