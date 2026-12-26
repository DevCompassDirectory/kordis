// What a counter changes against the proposal before it (J10 4, Tegenvoorstel): only the points that differ, the old
// and the new side by side, with the words of terms.changes. Labels are the role, the kind of surcharge, Periode or
// Opmerking.
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import {
  type ProposalTerms,
  proposalLines,
} from "~/modules/crew/crewAgreements";

export function ProposalChanges({
  before,
  after,
  roleName,
}: {
  before: ProposalTerms;
  after: ProposalTerms;
  roleName: (id: string) => string;
}) {
  const text = useText();
  const was = proposalLines(before, roleName, text);
  const becomes = proposalLines(after, roleName, text);
  const keys = [...new Set([...was.keys(), ...becomes.keys()])];
  const changed = keys.filter(
    (key) => was.get(key)?.value !== becomes.get(key)?.value,
  );
  const empty = text("terms.changes.empty");
  return (
    <section data-proposal-changes="" className="flex flex-col gap-2">
      <h3 className="m-0 text-[14px] leading-5 font-semibold">
        {text("terms.changes.title")}
      </h3>
      {changed.length === 0 ? (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("terms.changes.none")}
        </p>
      ) : (
        <table className="w-full border-collapse text-left text-[14px] leading-[21px]">
          <thead>
            <tr className="text-[13px] text-text-muted">
              <td className="w-[34%] py-1.5 pr-3" />
              <th scope="col" className="py-1.5 pr-3 font-normal">
                {text("terms.changes.was")}
              </th>
              <th scope="col" className="py-1.5 font-normal">
                {text("terms.changes.becomes")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle border-y border-border-subtle">
            {changed.map((key) => (
              <tr key={key} data-change={key}>
                <th
                  scope="row"
                  className="py-2.5 pr-3 align-top font-normal text-text-muted"
                >
                  {(becomes.get(key) ?? was.get(key))!.label}
                </th>
                <td className="py-2.5 pr-3 align-top text-text-secondary tabular-nums line-through decoration-text-muted/60">
                  {was.get(key)?.value ?? empty}
                </td>
                <td className="py-2.5 align-top font-medium tabular-nums">
                  {becomes.get(key)?.value ?? empty}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
