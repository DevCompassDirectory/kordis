// The route around our own admin (group T, ARCHITECTUUR 3.46 and 3.47). Without a session, or without
// the flag for Kordis itself, it shows exactly the page of an address that does not exist (I1): nobody
// learns that there is an admin. An admin first links an app or types its code; the database checks the
// flag and the code again in every function of the admin.
import "~/core/i18n/admin";
import "~/core/i18n/app";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { BadgeCheck, Bug, ChartLine, Flag, House, Inbox, Mail, Newspaper, SlidersHorizontal, UserCog } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { fetchAdminStep } from "~/core/auth/admin";
import { useSession } from "~/core/auth/session";
import { createQueryClient } from "~/core/data/queryClient";
import { useText } from "~/core/i18n/useText";
import { AdminFrame } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { notFound } from "~/core/routing/notFound";
import { Skeleton, ToastProvider } from "~/core/ui";
import { adminNavigation, MfaEnroll, MfaVerify } from "~/modules/admin";

const icons = { overview: <Inbox />, visits: <ChartLine />, posts: <Newspaper />, errors: <Bug />, newsletter: <Mail />, admins: <UserCog />, settings: <SlidersHorizontal />, certificates: <BadgeCheck />, reports: <Flag /> };

function Loading() {
  return (
    <div data-frame="admin-loading" aria-busy="true" className="flex min-h-dvh bg-surface-sunken">
      <div className="w-[52px] flex-none border-r border-border-subtle bg-surface sm:w-[240px]" />
      <div className="mx-auto w-full max-w-[720px] px-4 pt-8 sm:px-8">
        <Skeleton shape="text" count={3} />
      </div>
    </div>
  );
}

function OnlyForAdmin({ children }: { children: ReactNode }) {
  const session = useSession();
  const text = useText();
  const { pathname } = useLocation();
  const signedIn = session.status === "signed_in";
  const step = useQuery({ queryKey: ["adminStep"], queryFn: fetchAdminStep, enabled: signedIn, retry: false });
  const passed = () => void step.refetch();

  if (session.status === "loading" || (signedIn && step.isPending)) return <Loading />;
  // Not signed in, not an admin, or the question failed: the page of an unknown address.
  if (!signedIn || !step.data || step.data === "none") notFound();
  if (step.data === "enroll") return <MfaEnroll onDone={passed} />;
  if (step.data === "verify") return <MfaVerify onDone={passed} />;

  return (
    <AdminFrame
      home={href("admin")}
      navLabel={text("admin.nav.label")}
      items={adminNavigation.map((nav) => {
        const path = href(nav.route);
        return { label: text(nav.labelKey), icon: icons[nav.icon], href: path, active: pathname === path };
      })}
      footer={[{ label: text("admin.toApp"), icon: <House />, href: href("start") }]}
    >
      {children}
    </AdminFrame>
  );
}

export default function AdminLayout() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OnlyForAdmin>
          <Outlet />
        </OnlyForAdmin>
      </ToastProvider>
    </QueryClientProvider>
  );
}
