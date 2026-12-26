import {
  Award,
  CalendarClock,
  Globe,
  type LucideIcon,
  Umbrella,
} from "lucide-react";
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
  /** A quiet line under the date, such as who issued it or the insurer. It stays in the column of the text. */
  detail?: ReactNode;
  action?: ReactNode;
  /** For a test or an example: the moment that counts as now. */
  now?: Date;
}

export type DeadlineRowProps = DeadlineRowBase &
  (
    | {
        kind: "certificate" | "insurance";
        held: boolean;
        date: string | null;
        startsOn?: string;
      }
    | {
        kind: "foreign_item";
        state: ForeignItemState;
        date: string | null;
        portalUrl?: string;
      }
    | { kind: "response"; date: string }
  );

type Tone = "muted" | "near" | "alert";

function describe(props: DeadlineRowProps): {
  key: TextKey;
  values?: TextValues;
  tone: Tone;
} {
  const now = props.now ?? new Date();
  if (props.kind === "response") {
    return {
      key: "status.deadline.response",
      values: { date: formatDay(props.date) },
      tone: "muted",
    };
  }
  if (props.kind === "foreign_item") {
    const values = props.date ? { date: formatDay(props.date) } : undefined;
    const tone: Tone =
      props.state === "overdue"
        ? "alert"
        : props.state === "to_submit"
          ? "near"
          : "muted";
    return { key: `status.foreign.${props.state}`, values, tone };
  }
  const status = certificateStatus(
    { held: props.held, validUntil: props.date },
    now,
    props.startsOn,
  );
  switch (status) {
    case "valid":
      return {
        key: "status.certificate.valid",
        values: { date: formatDay(props.date!) },
        tone: "muted",
      };
    case "no_expiry":
      return { key: "status.certificate.no_expiry", tone: "muted" };
    case "expired":
      return {
        key: "status.certificate.expired",
        values: { date: formatDay(props.date!) },
        tone: "alert",
      };
    case "expiring": {
      const days = daysUntil(props.date!, now);
      return days === 0
        ? { key: "status.certificate.expiringToday", tone: "near" }
        : {
            key: "status.certificate.expiring",
            values: { days },
            tone: "near",
          };
    }
    case "missing":
      // Held, but it expires before the first day of the job: it counts as missing, with its date.
      return props.held && props.date
        ? {
            key: "status.certificate.expiresBeforeJob",
            values: { date: formatDay(props.date) },
            tone: "near",
          }
        : { key: "status.certificate.missing", tone: "muted" };
  }
}

const tones: Record<Tone, string> = {
  muted: "text-text-muted",
  near: "text-text-secondary",
  alert: "text-alert-fg",
};

const icons: Record<DeadlineRowProps["kind"], LucideIcon> = {
  certificate: Award,
  insurance: Umbrella,
  foreign_item: Globe,
  response: CalendarClock,
};

// The square before the line says what kind it is and how near the date is. Near is the brand
// colour, expired the alert colour, missing an empty square with a dashed edge: never green or orange.
const tiles: Record<Tone | "missing", string> = {
  muted: "bg-surface-sunken text-text-secondary",
  near: "bg-interactive-subtle text-interactive",
  alert: "border border-alert-br bg-surface text-alert-fg",
  missing: "border border-dashed border-border-strong text-text-muted",
};

/**
 * A line with a date: a certificate, an insurance, an item for abroad, or the time to respond
 * (COMPONENTS 3.4). Valid is neutral, missing is no error, and only an expired date gets the alert colour.
 */
export function DeadlineRow(props: DeadlineRowProps) {
  const text = useText();
  const { key, values, tone } = describe(props);
  const Icon = icons[props.kind];
  const tile = key === "status.certificate.missing" ? "missing" : tone;
  return (
    <div
      data-deadline={props.kind}
      data-tone={tone}
      className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-border-subtle py-3.5 last:border-b-0"
    >
      <span
        aria-hidden="true"
        data-tile={tile}
        className={cx(
          "grid size-9 flex-none place-items-center rounded-lg",
          tiles[tile],
        )}
      >
        <Icon className="size-[18px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] leading-5 font-medium">{props.title}</div>
        <div
          className={cx("text-[13px] leading-[18px] tabular-nums", tones[tone])}
        >
          {text(key, values)}
        </div>
        {props.detail && (
          <div
            data-deadline-detail=""
            className="text-[12px] leading-[18px] text-text-muted tabular-nums [overflow-wrap:anywhere]"
          >
            {props.detail}
          </div>
        )}
        {props.requiredFor && (
          <div className="mt-0.5 text-[12px] leading-4 text-text-muted">
            {text("status.certificate.requiredFor", {
              orgName: props.requiredFor.orgName,
              roles: props.requiredFor.roles.join(", "),
            })}
          </div>
        )}
        {props.kind === "foreign_item" &&
          props.state === "self_check" &&
          props.portalUrl && (
            <a
              href={props.portalUrl}
              className="mt-1 inline-block text-[12px] leading-4"
              rel="noreferrer"
              target="_blank"
            >
              {text("status.deadline.portal")}
            </a>
          )}
      </div>
      {/* On a phone the action goes under the text, lined up with it (the square of 36 pixels and the gap),
          so it never squeezes the title and the date to a few words per line. */}
      {props.action && (
        <div
          data-deadline-action=""
          className="flex-none max-sm:basis-full max-sm:pl-[50px]"
        >
          {props.action}
        </div>
      )}
    </div>
  );
}
