// H4 Instellingen, Modules en abonnement (ARCHITECTUUR 3.45), in the form of the pilot: no paying, no
// invoices and no cancelling yet. For the owner only (the route wraps RequireRole). Crew leveren (H4 10) sits under
// Wat je hebt for a company and under Zelf mensen inhuren for a sole trader.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { fetchPlan } from "~/core/auth/hiring";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { CrewBlock } from "~/modules/settings/components/modules/CrewBlock";
import { HireBlock } from "~/modules/settings/components/modules/HireBlock";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function ModulesPage() {
  const text = useText();
  const party = useActiveParty();
  const queryClient = useQueryClient();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const plan = useQuery({ queryKey: ["plan", orgId], queryFn: () => fetchPlan(orgId!), enabled: orgId !== null });
  const [askingHire, setAskingHire] = useState(false);
  const changed = () => {
    void plan.refetch();
    void queryClient.invalidateQueries({ queryKey: ["memberships"] });
  };

  return (
    <div data-page="settings-modules">
      <SettingsShell title={text("settings.modules.title")}>
        {plan.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void plan.refetch()} />
        ) : !plan.data || !orgId ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
          </div>
        ) : (
          <>
            {plan.data.kind === "sole_trader" && (
              <SettingsSection title={text("settings.modules.worker.free.title")}>
                <p className="m-0 max-w-[60ch] text-[15px] leading-6">{text("settings.modules.worker.free.body")}</p>
              </SettingsSection>
            )}
            {plan.data.kind === "sole_trader" && (
              <SettingsSection title={text("settings.modules.hire.title")}>
                <HireBlock orgId={orgId} plan={plan.data} onChanged={changed} asking={askingHire} onAsking={setAskingHire} />
                <div className="mt-6 border-t border-border-subtle pt-6">
                  <CrewBlock orgId={orgId} plan={plan.data} onChanged={changed} onEnableHiring={() => setAskingHire(true)} />
                </div>
              </SettingsSection>
            )}
            {(plan.data.kind === "company" || plan.data.core) && (
              <SettingsSection title={text("settings.modules.have")}>
                {plan.data.core ? (
                  <>
                    <p className="m-0 text-[15px] leading-6 font-medium">{text("settings.modules.core")}</p>
                    {plan.data.core.source === "pilot" && plan.data.core.validUntil && (
                      <InlineNotice
                        title={text("settings.modules.pilot.title")}
                        body={text("settings.modules.pilot.body", { date: formatDay(plan.data.core.validUntil) })}
                      />
                    )}
                  </>
                ) : (
                  <InlineNotice title={text("settings.modules.ended.title")} body={text("settings.modules.ended.body")} />
                )}
                {plan.data.kind === "company" && (
                  <div className="mt-6 border-t border-border-subtle pt-6">
                    <CrewBlock orgId={orgId} plan={plan.data} onChanged={changed} />
                  </div>
                )}
              </SettingsSection>
            )}
          </>
        )}
      </SettingsShell>
    </div>
  );
}
