import { useText } from "~/core/i18n/useText";
import { formatDay } from "~/core/i18n/format";
import type { IntakeSummary as Summary } from "~/modules/dossiers/completion";

/** The four lines of the intake at question 12 and 13 (DOSSIER 5). His own answers, never an answer here. */
export function IntakeSummary({ name, intake }: { name: string; intake: Summary }) {
  const text = useText();
  return (
    <div data-intake-summary className="rounded-md border border-border-subtle bg-surface-sunken p-3 text-[13px] leading-5">
      <p className="m-0 mb-1.5 font-medium">{text("intake.summary.title", { name, date: formatDay(intake.filledOn) })}</p>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-text-secondary">
        {intake.clients.length > 0 && <li>{text("intake.summary.clients", { value: intake.clients.join(", ") })}</li>}
        {intake.share.length > 0 && <li>{text("intake.summary.share", { value: intake.share.join(", ") })}</li>}
        {intake.acquisition.length > 0 && <li>{text("intake.summary.acquisition", { value: intake.acquisition.join(", ") })}</li>}
        {intake.declines.length > 0 && <li>{text("intake.summary.declines", { value: intake.declines.join(", ") })}</li>}
      </ul>
      <p className="m-0 mt-1.5 text-text-muted">{text("intake.summary.own", { name })}</p>
    </div>
  );
}
