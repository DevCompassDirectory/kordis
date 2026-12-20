// T8 Beheerders on /beheer/beheerders (step B.9, ARCHITECTUUR 3.54): who may enter the admin, add an
// existing account, or remove one. Every change is in the log.
import { useQuery } from "@tanstack/react-query";
import { fetchAdmins } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Card, ErrorState, Skeleton } from "~/core/ui";
import { AddAdminForm } from "~/modules/admin/components/admins/AddAdminForm";
import { AdminList } from "~/modules/admin/components/admins/AdminList";

export default function AdminAdminsPage() {
  const text = useText();
  const admins = useQuery({ queryKey: ["adminAdmins"], queryFn: fetchAdmins, retry: false });
  const refresh = () => void admins.refetch();
  return (
    <div data-page="admin-admins">
      <PageShell title={text("admin.admins.title")} subtitle={text("admin.admins.intro")} primaryAction={null} width="wide">
        <div className="flex flex-col gap-4">
          <Card>
            <AddAdminForm onAdded={refresh} />
          </Card>
          {admins.isError ? (
            <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
          ) : admins.data ? (
            <AdminList admins={admins.data} onChanged={refresh} />
          ) : (
            <Skeleton shape="text" count={3} />
          )}
        </div>
      </PageShell>
    </div>
  );
}
