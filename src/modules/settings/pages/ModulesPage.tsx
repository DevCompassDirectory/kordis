// H4 Instellingen, Modules en abonnement (ARCHITECTUUR 3.45), in the form of the pilot: no paying, no
// invoices and no cancelling yet. For the owner only (the route wraps RequireRole). The parts stand by their state:
// what is on under Wat je hebt, what is off under Wat je kunt aanzetten (modulesParts).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { fetchPlan, type Plan } from "~/core/auth/hiring";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { SettingsBlock } from "~/core/patterns";
import { Card, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { CrewBlock } from "~/modules/settings/components/modules/CrewBlock";
import { HireBlock } from "~/modules/settings/components/modules/HireBlock";
import {
  type ModulesPart,
  modulesParts,
} from "~/modules/settings/components/modules/parts";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function ModulesPage() {
  const text = useText();
  const party = useActiveParty();
  const queryClient = useQueryClient();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const plan = useQuery({
    queryKey: ["plan", orgId],
    queryFn: () => fetchPlan(orgId!),
    enabled: orgId !== null,
  });
  const [askingHire, setAskingHire] = useState(false);
  // Crew leveren moves to the other card once it is turned off; the page keeps that it was, for the line under it.
  const [crewTurnedOff, setCrewTurnedOff] = useState(false);
  const changed = () => {
    void plan.refetch();
    void queryClient.invalidateQueries({ queryKey: ["memberships"] });
  };

  /** One part as a block of its card. */
  function block(part: ModulesPart, data: Plan, org: string): ReactNode {
    if (part === "hire")
      return (
        <HireBlock
          key={part}
          orgId={org}
          plan={data}
          onChanged={changed}
          asking={askingHire}
          onAsking={setAskingHire}
        />
      );
    if (part === "crew")
      return (
        <CrewBlock
          key={part}
          orgId={org}
          plan={data}
          onChanged={changed}
          turnedOff={crewTurnedOff}
          onTurnedOff={setCrewTurnedOff}
          // A sole trader without Zelf mensen inhuren gets the button that opens its confirmation (H4 10).
          onEnableHiring={
            data.kind === "sole_trader" ? () => setAskingHire(true) : undefined
          }
        />
      );
    return data.core ? (
      <SettingsBlock key={part} title={text("settings.modules.core")}>
        {data.core.source === "pilot" && data.core.validUntil && (
          <InlineNotice
            title={text("settings.modules.pilot.title")}
            body={text("settings.modules.pilot.body", {
              date: formatDay(data.core.validUntil),
            })}
          />
        )}
      </SettingsBlock>
    ) : (
      <SettingsBlock
        key={part}
        title={text("settings.modules.ended.title")}
        description={text("settings.modules.ended.body")}
      />
    );
  }

  const data = plan.data;
  const parts = data ? modulesParts(data) : null;

  return (
    <div data-page="settings-modules">
      <SettingsShell title={text("settings.modules.title")}>
        {plan.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void plan.refetch()}
          />
        ) : !data || !parts || !orgId ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
          </div>
        ) : (
          <>
            {data.kind === "sole_trader" && (
              <Card title={text("settings.modules.worker.free.title")} as="h2">
                <p className="m-0 max-w-[64ch] text-[14px] leading-[22px]">
                  {text("settings.modules.worker.free.body")}
                </p>
              </Card>
            )}
            {parts.have.length > 0 && (
              <Card title={text("settings.modules.have")} as="h2">
                <div data-modules="have">
                  {parts.have.map((part) => block(part, data, orgId))}
                </div>
              </Card>
            )}
            {parts.more.length > 0 && (
              <Card title={text("settings.modules.more")} as="h2">
                <div data-modules="more">
                  {parts.more.map((part) => block(part, data, orgId))}
                </div>
              </Card>
            )}
          </>
        )}
      </SettingsShell>
    </div>
  );
}
