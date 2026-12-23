// Controledata on T2 (DOSSIER 11.1, BH-3): when we last checked each part. The date goes up with a migration,
// not here. Nakijken is a plain label, never a colour.
import { useQuery } from "@tanstack/react-query";
import { fetchCheckDates } from "~/core/auth/admin";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { countryLabel } from "~/core/patterns";
import { ErrorState, Skeleton } from "~/core/ui";
import { Badge } from "~/modules/admin/components/Badge";
import { type CheckPart, checkParts, isDue, quarterly } from "./checkDates";

export function CheckDatesTable({ today }: { today: string }) {
  const text = useText();
  const dates = useQuery({ queryKey: ["adminCheckDates"], queryFn: fetchCheckDates });
  if (dates.isError) {
    return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void dates.refetch()} />;
  }
  if (!dates.data) return <Skeleton shape="card" />;

  const name = (part: CheckPart) =>
    part.part === "country"
      ? text("admin.reports.dates.country", { country: countryLabel(text, part.country ?? "") })
      : text(`admin.reports.dates.${part.part}`);

  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-[14px] text-text-secondary">{text("admin.reports.dates.intro")}</p>
      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr className="border-b border-border-subtle text-left text-[12px] text-text-muted">
            <th className="py-2 pr-4 font-medium">{text("admin.reports.dates.part")}</th>
            <th className="py-2 pr-4 font-medium">{text("admin.reports.dates.version")}</th>
            <th className="py-2 pr-4 font-medium">{text("admin.reports.dates.checked")}</th>
            <th className="py-2 font-medium">{text("admin.reports.dates.how")}</th>
          </tr>
        </thead>
        <tbody>
          {checkParts(dates.data).map((part) => (
            <tr key={part.key} data-part={part.key} className="border-b border-border-subtle align-top">
              <td className="py-2 pr-4">{name(part)}</td>
              {part.date ? (
                <>
                  <td className="py-2 pr-4">{part.date.version}</td>
                  <td className="py-2 pr-4">
                    <span className="flex flex-wrap items-center gap-2">
                      {formatDay(part.date.checked)}
                      {isDue(part, today) && <Badge>{text("admin.reports.dates.due")}</Badge>}
                    </span>
                  </td>
                </>
              ) : (
                <td className="py-2 pr-4 text-text-muted" colSpan={2}>
                  {text("admin.reports.dates.none")}
                </td>
              )}
              <td className="py-2">{quarterly(part) ? text("admin.reports.dates.quarterly") : text("admin.reports.dates.indexation")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
