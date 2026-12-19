import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar } from "~/core/ui";
import type { PartyRef } from "~/core/patterns/types";

export type AttributionVerb =
  | "assessed"
  | "locked"
  | "signed"
  | "answered"
  | "confirmed"
  | "proposed"
  | "decided"
  | "uploaded"
  | "withdrawn"
  | "cancelled";

export interface AttributionProps {
  verb: AttributionVerb;
  /** Always a person. There is no variant for the system and no fallback to Kordis (COMPONENTS 4.2). */
  by: PartyRef;
  /** A moment with time zone. Date and time are shown in the time zone of the user. */
  at: string;
  ip?: string;
  /** For a test or an example. Without it, the time zone of the browser. */
  timeZone?: string;
}

export function Attribution({ verb, by, at, ip, timeZone }: AttributionProps) {
  const text = useText();
  const line = text(`common.attribution.${verb}`, {
    name: by.name,
    date: formatMomentDate(at, timeZone),
    time: formatTime(at, timeZone),
  });
  return (
    <p className="m-0 flex items-center gap-2 text-[12px] leading-4 text-text-muted tabular-nums">
      <Avatar name={by.name} src={by.avatarUrl} size="sm" />
      <span>
        {line}
        {ip && <> {text("common.attribution.ip", { ip })}</>}
      </span>
    </p>
  );
}
