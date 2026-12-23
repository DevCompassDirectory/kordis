// Per persoon (E15 3): the people as rows, the lines as columns, and in each cell the answer. So the planner
// sees at a glance who can on more places. Only on a wide screen; on a phone only per project (E15 8).
import { useText } from "~/core/i18n/useText";
import { inquiryAnswerState } from "~/core/status/inquiry";
import type { Detail } from "~/modules/inquiries/inquiries";

export function AnswerGrid({ detail }: { detail: Detail }) {
  const text = useText();
  const cell = (itemId: string, recipientId: string) => {
    const r = detail.responses.find((x) => x.itemId === itemId && x.recipientId === recipientId);
    if (!r) return text("inquiry.grid.none");
    const state = inquiryAnswerState(r);
    if (state === "assigned") return text("inquiry.outcome.assigned");
    if (state === "not_this_time") return text("inquiry.notThisTime");
    if (state === "lapsed") return text("status.answer.lapsed");
    return r.answer === "yes" ? text("inquiry.answer.yes") : r.answer === "partly" ? text("inquiry.grid.partly") : text("inquiry.grid.no");
  };
  return (
    <div data-view="person" className="overflow-x-auto">
      <table className="w-full border-collapse text-[14px] leading-5">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 bg-surface-raised px-3 py-2 text-left font-medium" />
            {detail.items.map((it) => (
              <th key={it.id} scope="col" className="min-w-[120px] px-3 py-2 text-left align-bottom font-medium">
                <span className="block">{it.projectName}</span>
                <span className="block font-normal text-text-secondary">{it.roleName}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {detail.recipients.map((rc) => (
            <tr key={rc.id} className="border-t border-border-subtle">
              <th scope="row" className="sticky left-0 bg-surface-raised px-3 py-2 text-left font-medium">
                {rc.name}
              </th>
              {detail.items.map((it) => (
                <td key={it.id} className="px-3 py-2 text-text-secondary">
                  {rc.skipped.includes(it.id) ? "" : cell(it.id, rc.id)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
