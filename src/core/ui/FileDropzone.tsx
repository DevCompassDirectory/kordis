import { useId, useRef, useState } from "react";
import { cx, focusRing } from "./focus";

export interface FileDropzoneProps {
  /** The words come from the pattern that uses this: a primitive knows nothing of Kordis. */
  chooseLabel: string;
  dropLabel: string;
  formatsLabel: string;
  /** MIME types, as the buckets allow them (0006_storage_buckets.sql). */
  accept: string[];
  maxBytes: number;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  onSelect: (file: File) => void;
  onReject: (reason: "type" | "size") => void;
}

/**
 * Choose a file, take a photo, or drop one (COMPONENTS 2, ARCHITECTUUR 3.56). The type and the size are
 * checked here as well as in the bucket. The name of the file is never shown.
 */
export function FileDropzone({
  chooseLabel,
  dropLabel,
  formatsLabel,
  accept,
  maxBytes,
  disabled,
  invalid,
  describedBy,
  onSelect,
  onReject,
}: FileDropzoneProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function take(file: File | undefined) {
    if (!file) return;
    if (!accept.includes(file.type)) return onReject("type");
    if (file.size > maxBytes) return onReject("size");
    onSelect(file);
  }

  return (
    <div
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (!disabled) take(event.dataTransfer.files[0]);
      }}
      className={cx(
        "flex flex-col items-center gap-1 rounded-md border border-dashed px-4 py-6 text-center",
        "transition-colors duration-[120ms] ease-out",
        over
          ? "border-border-strong bg-surface-sunken"
          : "border-border-default bg-surface",
        invalid && "border-alert-br",
        disabled && "opacity-60",
      )}
    >
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept.join(",")}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className="sr-only"
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        className={cx(
          "cursor-pointer rounded-sm text-[14px] font-medium text-text-primary underline underline-offset-2",
          focusRing,
          disabled && "cursor-not-allowed",
        )}
      >
        {chooseLabel}
      </label>
      <span className="text-[14px] text-text-secondary">{dropLabel}</span>
      <span className="text-[13px] text-text-muted">{formatsLabel}</span>
    </div>
  );
}
