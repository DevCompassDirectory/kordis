import type { ReactNode } from "react";
import { formatDay } from "~/core/i18n/format";
import type { TextKey, TextValues } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { certificateStatus, daysUntil } from "~/core/status/certificateStatus";
import type { ForeignItemState } from "~/core/status/enums";
import { cx } from "~/core/ui";

interface DeadlineRowBase {
  title: string;
  /** Which company asks for this, for which roles. Kordis does not say it is required by law. */
  requiredFor?: { orgName: string; roles: string[] };
  action?: ReactNode;
  /** For a test or an example: the moment that counts as now. */
  now?: Date;
}

export type DeadlineRowProps = DeadlineRowBase &
  (
    | { kind: "certificate" | "insurance"; held: boolean; date: string | null; startsOn?: string }
    | { kind: "foreign_item"; state: ForeignItemState; date: string | null; portalUrl?: string }
    | { kind: "response"; date: string }
  );

type Tone = "muted" | "near" | "alert";

function describe(props: DeadlineRowProps): { key: TextKey; values?: TextValues; tone: Tone } {
  const now = props.now ?? new Date();
  if (props.kind === "response") {
    return { key: "status.deadline.response", values: { date: formatDay(props.date) }, tone: "muted" };
  }
  if (props.kind === "foreign_item") {
    const values = props.date ? { date: formatDay(props.date) } : undefined;
    const tone: Tone = props.state === "overdue" ? "alert" : props.state === "to_submit" ? "near" : "muted";
    return { key: `status.foreign.${props.state}`, values, tone };
  }
  const status = certificateStatus({ held: props.held, validUntil: props.date }, now, props.startsOn);
  switch (status) {
    case "valid":
      return { key: "status.certificate.valid", values: { date: formatDay(props.date!) }, tone: "muted" };
    case "no_expiry":
      return { key: "status.certificate.no_expiry", tone: "muted" };
    case "expired":
      return { key: "status.certificate.expired", values: { date: formatDay(props.date!) }, tone: "alert" };
    case "expiring": {
      const days = daysUntil(props.date!, now);
      return days === 0
        ? { key: "status.certificate.expiringToday", tone: "near" }
        : { key: "status.certificate.expiring", values: { days }, tone: "near" };
    }
    case "missing":
      // Held, but it expires before the first day of the job: it counts as missing, with its date.
      return props.held && props.date
        ? { key: "status.certificate.expiresBeforeJob", values: { date: formatDay(props.date) }, tone: "near" }
        : { key: "status.certificate.missing", tone: "muted" };
  }
}

const tones: Record<Tone, string> = {
  muted: "text-text-muted",
  near: "text-text-secondary",
  alert: "text-alert-fg",
};

/**
 * A line with a date: a certificate, an insurance, an item for abroad, or the time to respond
 * (COMPONENTS 3.4). Valid is neutral, missing is no error, and only an expired date gets the alert colour.
 */
export function DeadlineRow(props: DeadlineRowProps) {
  const text = useText();
  const { key, values, tone } = describe(props);
  return (
    <div data-deadline={props.kind} data-tone={tone} className="flex items-center gap-3 border-b border-border-subtle py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="text-[14px] leading-5 font-medium">{props.title}</div>
        <div className={cx("text-[12px] leading-4 tabular-nums", tones[tone])}>{text(key, values)}</div>
        {props.requiredFor && (
          <div className="text-[12px] leading-4 text-text-muted">
            {text("status.certificate.requiredFor", {
              orgName: props.requiredFor.orgName,
              roles: props.requiredFor.roles.join(", "),
            })}
          </div>
        )}
        {props.kind === "foreign_item" && props.state === "self_check" && props.portalUrl && (
          <a href={props.portalUrl} className="text-[12px] leading-4" rel="noreferrer" target="_blank">
            {text("status.deadline.portal")}
          </a>
        )}
      </div>
      {props.action && <div className="flex-none">{props.action}</div>}
    </div>
  );
}
