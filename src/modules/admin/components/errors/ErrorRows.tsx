// Fouten in de app (T6, ARCHITECTUUR 3.52): one error as a row, with the lines of the code when folded
// open. The message and the stack are shown as text, never as a link or HTML.
import type { ClientError, FrequentError } from "~/core/auth/admin";
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Disclosure } from "~/core/ui";

function moment(at: string) {
  return `${formatMomentDate(at)} ${formatTime(at)}`;
}

export function ErrorRow({ error }: { error: ClientError }) {
  const text = useText();
  const facts = [
    error.route ? `${text("admin.errors.page")}: ${error.route}` : null,
    error.release ? `${text("admin.errors.release")}: ${error.release}` : null,
    error.browser,
    error.device ? text(`admin.errors.device.${error.device}`) : null,
  ].filter(Boolean);
  return (
    <li data-error={error.reference} className="flex flex-col gap-2 border-b border-border-subtle py-3 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="m-0 min-w-0 text-[15px] font-medium break-words text-text-primary">{error.message}</p>
        <p className="m-0 shrink-0 font-mono text-[13px] text-text-secondary">{error.reference}</p>
      </div>
      <p className="m-0 text-[13px] text-text-secondary">{[moment(error.occurred_at), ...facts].join(" · ")}</p>
      <Disclosure summary={text("admin.errors.where")}>
        {error.stack ? (
          <pre className="m-0 mt-2 overflow-x-auto rounded-md bg-surface-sunken p-3 text-[12px] leading-5 whitespace-pre-wrap text-text-secondary">{error.stack}</pre>
        ) : (
          <p className="m-0 mt-2 text-[13px] text-text-secondary">{text("admin.errors.noStack")}</p>
        )}
      </Disclosure>
    </li>
  );
}

export function FrequentRow({ error }: { error: FrequentError }) {
  const text = useText();
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border-subtle py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="m-0 text-[15px] font-medium break-words text-text-primary">{error.message}</p>
        <p className="m-0 text-[13px] text-text-secondary">
          {[error.route ? `${text("admin.errors.page")}: ${error.route}` : null, text("admin.errors.last", { moment: moment(error.last) })].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="m-0 shrink-0 text-[15px] font-semibold tabular-nums">{text("admin.errors.count", { count: error.count })}</p>
    </li>
  );
}
