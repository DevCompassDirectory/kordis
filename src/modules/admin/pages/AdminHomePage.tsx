// T1 Aanmeldingen, vragen en klanten on /beheer (T01, ARCHITECTUUR 3.47). Only reached through
// AdminLayout, after the code from the app.
import { useState } from "react";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { tabPanelProps, Tabs } from "~/core/ui";
import { Customers } from "~/modules/admin/components/Customers";
import { InboxList } from "~/modules/admin/components/InboxList";

export default function AdminHomePage() {
  const text = useText();
  const [tab, setTab] = useState<"inbox" | "customers">("inbox");
  return (
    <div data-page="admin-home">
      <PageShell
        title={text("admin.title")}
        primaryAction={null}
        tabs={
          <Tabs
            tabs={[
              { key: "inbox", label: text("admin.tabs.inbox") },
              { key: "customers", label: text("admin.tabs.customers") },
            ]}
            active={tab}
            onChange={(key) => setTab(key as "inbox" | "customers")}
          />
        }
      >
        <div {...tabPanelProps(tab)}>{tab === "inbox" ? <InboxList /> : <Customers />}</div>
      </PageShell>
    </div>
  );
}
