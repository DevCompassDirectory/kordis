// A replacement proposed by someone he took along (F4, KE-5, ARCHITECTUUR 3.139). He hires that person, so he decides:
// Uitnodigen opens the page where he takes someone along, with the person and the shifts filled in; Dit keer niet
// tells the one who proposed. The person and the shifts go in the state of the navigation, never in the address.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, useToast } from "~/core/ui";
import { type ChainReplacement, decideChainReplacement, fetchChainReplacements } from "~/modules/jobs/jobs";
import { jobBlock } from "~/modules/jobs/components/block";

export function JobChainReplacements({ bookingId }: { bookingId: string }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const key = ["jobChainReplacements", bookingId];
  const proposals = useQuery({ queryKey: key, queryFn: () => fetchChainReplacements(bookingId) });
  const [busy, setBusy] = useState<string | null>(null);
  const list = proposals.data ?? [];
  if (list.length === 0) return null;

  async function decide(r: ChainReplacement, decision: "take" | "decline") {
    setBusy(r.id);
    const result = await decideChainReplacement(r.id, decision);
    setBusy(null);
    void queryClient.invalidateQueries({ queryKey: key });
    if (!result.ok) {
      const reason = result.error.code === "conflict" ? result.error.reason : null;
      return toast.problem(
        text(reason === "lapsed" ? "job.chainReplacement.lapsed" : reason === "decided" ? "job.chainReplacement.decided" : "common.error.generic"),
      );
    }
    if (decision === "decline") return toast.confirm(text("job.chainReplacement.declined", { name: r.proposerName }));
    void navigate(href("jobCrewHire", { id: bookingId }), {
      state: { replacement: { connectionId: r.connectionId, email: r.email, name: r.name, shiftIds: r.shiftIds } },
    });
  }

  return (
    <section data-job-block="chain-replacements" className={jobBlock}>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {list.map((r) => (
          <li key={r.id} data-chain-replacement={r.id} className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-raised px-4 py-3">
            <div className="flex flex-col">
              <p className="m-0 text-[15px] leading-6 font-medium">
                {text("job.chainReplacement.title", { name: r.proposerName, replacement: r.name })}
              </p>
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                {text("job.chainReplacement.body", { count: r.shiftIds.length, replacement: r.name })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" loading={busy === r.id} onClick={() => void decide(r, "take")}>
                {text("job.chainReplacement.invite")}
              </Button>
              <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => void decide(r, "decline")}>
                {text("job.chainReplacement.decline")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
