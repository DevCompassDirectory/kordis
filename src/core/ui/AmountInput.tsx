import { useState } from "react";
import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface AmountInputProps {
  name: string;
  /** Money in cents (CLAUDE.md: geld in centen). */
  value: number | null;
  onChange: (cents: number | null) => void;
  /** Words after the amount, such as per uur. */
  suffix?: string;
}

/**
 * An amount in euros, typed with a comma or a point, handed on in cents (COMPONENTS 2, ARCHITECTUUR 3.56).
 * There is never an example amount in or under the field (TEKSTEN-APP-M1 rule 3).
 */
export function AmountInput({
  name,
  value,
  onChange,
  suffix,
}: AmountInputProps) {
  const field = useField();
  const [typed, setTyped] = useState(formatCents(value));
  const [seen, setSeen] = useState(value);
  // A new value from outside replaces what was typed, unless it is what was typed (React: adjusting state while rendering).
  if (value !== seen) {
    setSeen(value);
    if (parseCents(typed) !== value) setTyped(formatCents(value));
  }
  return (
    <div className="relative flex items-center">
      <span
        className="pointer-events-none absolute left-3 text-[14px] text-text-secondary"
        aria-hidden="true"
      >
        €
      </span>
      <input
        id={field?.inputId}
        name={name}
        type="text"
        inputMode="decimal"
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          const next = parseCents(event.target.value);
          setSeen(next);
          onChange(next);
        }}
        onBlur={() => {
          const cents = parseCents(typed);
          if (cents !== null) setTyped(formatCents(cents));
        }}
        readOnly={field?.locked}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cx(
          inputClass,
          "h-10 pl-7 pr-3 tabular-nums",
          suffix && "pr-24",
        )}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 text-[14px] text-text-secondary">
          {suffix}
        </span>
      )}
    </div>
  );
}

/** "12", "12,5", "12.50" or "1.250,00" to cents; anything else is null. */
export function parseCents(text: string): number | null {
  let clean = text.trim().replace(/\s|€/g, "");
  if (clean === "") return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean))
    clean = clean.replace(/\./g, "");
  clean = clean.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [euros, part = ""] = clean.split(".");
  return Number(euros) * 100 + Number(part.padEnd(2, "0"));
}

/** Cents to "12,50", without the sign and without thousands. */
export function formatCents(cents: number | null): string {
  if (cents === null) return "";
  return `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")}`;
}
