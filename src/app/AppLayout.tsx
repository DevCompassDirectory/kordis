// The route around every page of the app (groups E to H, ARCHITECTUUR 3.40): the data, the messages,
// the bar without a connection, the session, the company you work for, and Klopt dit niet meer? (B.6).
import "~/core/i18n/app";
import { QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { switchParty, useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import { createQueryClient } from "~/core/data/queryClient";
import { useText } from "~/core/i18n/useText";
import { AppFrame } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { ErrorState, OfflineBar, Skeleton, ToastProvider } from "~/core/ui";
import { AppRail } from "~/app/AppRail";
import { fetchSigningWaiting } from "~/app/counts";
import { RequireSession } from "~/app/guards/RequireSession";
import { startOf } from "~/app/navigation";
import { PartyContext, type PartyContextValue } from "~/app/party";
import { ReportProvider } from "~/app/ReportDialog";
import { Signals } from "~/app/Signals";
import { useNotificationCount } from "~/modules/notifications";

function Loading() {
  return (
    <div data-frame="app-loading" aria-busy="true" className="flex min-h-dvh bg-surface-sunken">
      <div className="w-[52px] flex-none border-r border-border-subtle bg-surface sm:w-[240px]" />
      <div className="mx-auto w-full max-w-[720px] px-4 pt-8 sm:px-8">
        <Skeleton shape="text" count={3} />
      </div>
    </div>
  );
}

function WithParty({ children }: { children: ReactNode }) {
  const state = useActiveParty();
  const session = useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const text = useText();
  const [collapsed, setCollapsed] = useState(false);
  const parties = state.status === "ready" ? state.parties : null;
  const orgId = state.status === "ready" ? state.party.orgId : null;
  const signatures = useQuery({ queryKey: ["signingWaiting", orgId], queryFn: () => fetchSigningWaiting(orgId!), enabled: orgId !== null });
  const notifications = useNotificationCount(orgId);
  const switchTo = useCallback(
    (orgId: string) => {
      const target = parties?.find((p) => p.orgId === orgId);
      if (!target) return;
      switchParty(queryClient, orgId);
      void navigate(href(startOf(target)));
    },
    [parties, queryClient, navigate],
  );
  const value = useMemo<PartyContextValue | null>(
    () => (state.status === "ready" ? { party: state.party, parties: state.parties, switchTo } : null),
    [state, switchTo],
  );

  if (state.status === "loading") return <Loading />;
  if (state.status === "failed") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-sunken p-6">
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={state.retry} />
      </div>
    );
  }
  // Signed in without any company: that cannot happen after registering. I3, with a reference.
  if (!value) throw new Error("no_active_party");
  return (
    <PartyContext.Provider value={value}>
      <Signals
        profileId={session.status === "signed_in" ? session.userId : null}
        orgId={value.party.orgId}
        role={value.party.role}
      />
      <AppFrame
        banner={<OfflineBar />}
        rail={
          <AppRail
            party={value.party}
            parties={value.parties}
            onSwitch={switchTo}
            collapsed={collapsed}
            onToggle={() => setCollapsed((c) => !c)}
            counts={{ signatures: signatures.data ?? 0, notifications: notifications.data?.unread ?? 0 }}
          />
        }
      >
        {children}
      </AppFrame>
    </PartyContext.Provider>
  );
}

export default function AppLayout() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RequireSession loading={<Loading />}>
          <WithParty>
            <ReportProvider>
              <Outlet />
            </ReportProvider>
          </WithParty>
        </RequireSession>
      </ToastProvider>
    </QueryClientProvider>
  );
}
