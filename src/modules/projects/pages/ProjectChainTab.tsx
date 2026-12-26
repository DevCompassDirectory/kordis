// E4.5 Keten (step 2.15, DOSSIER 7, FLOWS KE-5, ARCHITECTUUR 3.77), a part of Dossiers since 25-12 (3.101): only
// when someone brings people along. Who works on the project through someone
// else: per person who brings people along his own job and his people, as a tree. The company sees of every
// link the name, the roles, the days, the price, a number of missing certificates and yes or no for a locked
// dossier; never an outcome. It can send a message to the main contractor and changes nothing.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { formatMoney } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Card, ErrorState, Skeleton } from "~/core/ui";
import {
  fetchProjectChain,
  hasChain,
  type Referral,
} from "~/modules/projects/chain";
import { ChainTree } from "~/modules/projects/components/ChainTree";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export const chainKey = (projectId: string) => ["projectChain", projectId];

function feeText(text: ReturnType<typeof useText>, r: Referral) {
  if (r.feeCents === null || r.feeUnit === null) return text("chain.rate.none");
  if (r.feeUnit === "percent")
    return text("chain.fee.percent", { value: String(r.feeCents / 100) });
  return text(`chain.fee.${r.feeUnit}`, { amount: formatMoney(r.feeCents) });
}

export default function ProjectChainTab() {
  const text = useText();
  const { project } = useProjectOutlet();
  const chain = useQuery({
    queryKey: chainKey(project.id),
    queryFn: () => fetchProjectChain(project.id),
  });
  const [messaging, setMessaging] = useState<{
    id: string;
    personName: string;
  } | null>(null);

  if (chain.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void chain.refetch()}
      />
    );
  }
  if (chain.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="card" />
      </div>
    );
  }
  const data = chain.data;
  if (!data || !hasChain(data)) return null;

  return (
    <div data-tab="chain" className="flex flex-col gap-4">
      {/* One intro: what the chain is, and under it what you see of it. A reading width, the cards the full width. */}
      <div className="flex max-w-[720px] flex-col gap-1">
        <p className="m-0 text-[14px] leading-[22px]">{text("chain.lead.1")}</p>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("chain.lead.2")}
        </p>
      </div>
      {data.roots.map((root) => (
        <ChainTree
          key={root.bookingId}
          root={root}
          projectId={project.id}
          onMessage={() =>
            setMessaging({ id: root.bookingId, personName: root.name })
          }
        />
      ))}
      {data.referrals.length > 0 && (
        <div data-chain-referrals="">
          <Card
            title={text("chain.referral.title")}
            count={data.referrals.length}
            region
            flush
          >
            <ul className="m-0 list-none divide-y divide-border-subtle p-0">
              {data.referrals.map((r) => (
                <li
                  key={r.bookingId}
                  className="px-4 py-3 text-[14px] leading-[22px]"
                >
                  {text("chain.referral.body", {
                    orgName: r.referrerName ?? "",
                    name: r.name,
                    amount: feeText(text, r),
                    payer:
                      r.feePayer === "worker"
                        ? r.name
                        : text("chain.payer.org"),
                  })}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
      {messaging && (
        <MessagesDialog
          person={messaging}
          onClose={() => setMessaging(null)}
          onSent={() => setMessaging(null)}
        />
      )}
    </div>
  );
}
