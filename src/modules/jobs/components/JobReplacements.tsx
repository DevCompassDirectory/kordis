// What he proposed when he signed off (F4, ARCHITECTUUR 3.139): the name and where it stands. Never whether the company
// already knows that person: that is the company's network.
import { useQuery } from "@tanstack/react-query";
import { useText } from "~/core/i18n/useText";
import { fetchMyReplacements, type ReplacementState } from "~/modules/jobs/jobs";
import { jobBlock } from "~/modules/jobs/components/block";

const stateKey = {
  open: "job.replacement.open",
  taken: "job.replacement.taken",
  declined: "job.replacement.declined",
  lapsed: "job.replacement.lapsed",
} as const satisfies Record<ReplacementState, string>;

export function JobReplacements({ bookingId, orgName }: { bookingId: string; orgName: string }) {
  const text = useText();
  const proposals = useQuery({ queryKey: ["jobReplacements", bookingId], queryFn: () => fetchMyReplacements(bookingId) });
  const list = proposals.data ?? [];
  if (list.length === 0) return null;
  return (
    <section data-job-block="replacements" className={jobBlock}>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {list.map((r) => (
          <li key={r.id} data-replacement={r.state} className="rounded-lg border border-border-subtle bg-surface-raised px-4 py-3">
            <p className="m-0 text-[15px] leading-6 font-medium">{text("job.replacement.title", { name: r.name })}</p>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text(stateKey[r.state], { name: r.name, orgName })}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
