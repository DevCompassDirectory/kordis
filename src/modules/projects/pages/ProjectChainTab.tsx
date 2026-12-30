// E4.5 Keten (step 2.15, DOSSIER 7, FLOWS KE-5, ARCHITECTUUR 3.77), a part of Dossiers since 25-12 (3.101): only
// when someone brings people along. Who works on the project through someone
// else: per person who brings people along his own job and his people, as a tree. The company sees of every
// link the name, the roles, the days, a number of missing certificates and yes or no for a locked dossier, and
// the price of its own job; never an outcome and never the price of a link below it (ARCHITECTUUR 3.161). It can send a message to the main contractor and changes nothing.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { ErrorState, Skeleton } from "~/core/ui";
import { fetchProjectChain, hasChain } from "~/modules/projects/chain";
import { ChainTree } from "~/modules/projects/components/ChainTree";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export const chainKey = (projectId: string) => ["projectChain", projectId];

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
