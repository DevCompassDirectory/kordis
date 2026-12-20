// /beheer (T1, ARCHITECTUUR 3.46). Until B.2 builds the applications, the questions and the customers,
// it says what comes here. Only reached through AdminLayout.
import { Inbox } from "lucide-react";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Card, EmptyState } from "~/core/ui";

export default function AdminHomePage() {
  const text = useText();
  return (
    <div data-page="admin-home">
      <PageShell title={text("admin.title")} primaryAction={null}>
        <Card>
          <EmptyState icon={<Inbox />} title={text("admin.empty.title")} body={text("admin.empty.body")} />
        </Card>
      </PageShell>
    </div>
  );
}
