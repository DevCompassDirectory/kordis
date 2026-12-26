import type { ReactNode } from "react";
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  StatusChip,
  type ProcessState,
} from "~/core/patterns/status/StatusChip";
import type { PartyRef } from "~/core/patterns/types";
import { focusRing } from "~/core/ui";

export interface DocumentRowProps {
  title: string;
  kind: "agreement" | "standing_agreement" | "safety" | "nda" | "other";
  /** Exactly one status (COMPONENTS 4.9). */
  status: Extract<ProcessState, { kind: "document" } | { kind: "agreement" }>;
  /** Who signed and on whom it waits. With a standing agreement and a confirmation, two. */
  signers?: Array<{ party: PartyRef; signedAt: string | null }>;
  /** A moment with time zone. */
  addedAt: string;
  sizeBytes?: number;
  href?: string;
  action?: ReactNode;
  /** For a test or an example. */
  timeZone?: string;
}

/** A document with its kind, status and signers (COMPONENTS 4.9). The name of the file is not shown. */
export function DocumentRow({
  title,
  kind,
  status,
  signers = [],
  addedAt,
  sizeBytes,
  href,
  action,
  timeZone,
}: DocumentRowProps) {
  const text = useText();
  const meta = [
    text(`status.document.kind.${kind}`),
    text("status.document.addedOn", {
      date: formatMomentDate(addedAt, timeZone),
    }),
    sizeBytes === undefined
      ? null
      : text("status.document.size", { size: megabytes(sizeBytes) }),
  ].filter(Boolean);
  return (
    <div
      data-document={kind}
      className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border-subtle py-3 last:border-b-0"
    >
      <div className="flex min-w-0 flex-1 basis-[240px] flex-col gap-1">
        {href ? (
          <a
            href={href}
            className={`m-0 rounded-sm text-[15px] font-medium text-text-primary underline-offset-2 hover:underline ${focusRing}`}
          >
            {title}
          </a>
        ) : (
          <p className="m-0 text-[15px] font-medium text-text-primary">
            {title}
          </p>
        )}
        <p className="m-0 text-[13px] text-text-secondary tabular-nums">
          {meta.join(" · ")}
        </p>
        {signers.map(({ party, signedAt }) => (
          <p
            key={party.name}
            className="m-0 text-[12px] leading-4 text-text-muted tabular-nums"
          >
            {signedAt
              ? text("common.attribution.signed", {
                  name: party.name,
                  date: formatMomentDate(signedAt, timeZone),
                  time: formatTime(signedAt, timeZone),
                })
              : text("status.document.waitingFor", { name: party.name })}
          </p>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <StatusChip status={status} />
        {action}
      </div>
    </div>
  );
}

/** Bytes to megabytes with one decimal and a comma, at least 0,1. */
export function megabytes(bytes: number): string {
  return Math.max(0.1, Math.round((bytes / (1024 * 1024)) * 10) / 10)
    .toFixed(1)
    .replace(".", ",");
}
