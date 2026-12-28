// T9 Instellingen on /beheer/instellingen (step B.10, ARCHITECTUUR 3.55): the settings of Kordis in four
// groups. The retention periods show but stay locked: they are promised in the privacy statement.
import { useQuery } from "@tanstack/react-query";
import { fetchSettings } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { Card, ErrorState, Skeleton } from "~/core/ui";
import { SettingRow } from "~/modules/admin/components/settings/SettingRow";
import { settingGroups } from "~/modules/admin/settingGroups";

export default function AdminSettingsPage() {
  const text = useText();
  const settings = useQuery({ queryKey: ["adminSettings"], queryFn: fetchSettings, retry: false });
  const refresh = () => void settings.refetch();
  const byKey = new Map((settings.data ?? []).map((s) => [s.key, s]));
  return (
    <div data-page="admin-settings">
      <PageShell title={text("admin.settings.title")} subtitle={text("admin.settings.intro")} primaryAction={null} width="wide">
        {settings.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
        ) : !settings.data ? (
          <Skeleton shape="text" count={6} />
        ) : (
          <div className="flex flex-col gap-4">
            {settingGroups.map(({ group, keys }) => (
              <Card key={group} title={text(`admin.settings.group.${group}`)}>
                {group === "retention" && <p className="m-0 mb-2 text-[13px] text-text-secondary">{text("admin.settings.retention.note")}</p>}
                {group === "pilot" && <p className="m-0 mb-2 text-[13px] text-text-secondary">{text("admin.settings.pilot.note")}</p>}
                {keys.map(({ key, unit }) => {
                  const setting = byKey.get(key);
                  return setting ? <SettingRow key={`${key}-${setting.updated_at}`} setting={setting} unit={unit} onSaved={refresh} /> : null;
                })}
              </Card>
            ))}
          </div>
        )}
      </PageShell>
    </div>
  );
}
