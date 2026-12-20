// The admins of Kordis (T8): name, address, since when, whether the code is linked. Removing asks first;
// the database refuses removing yourself and the last admin (ARCHITECTUUR 3.54).
import { useState } from "react";
import { type KordisAdmin, removeAdmin } from "~/core/auth/admin";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, ConfirmDialog, InlineNotice, List, ListRow, useToast } from "~/core/ui";
import { Badge } from "~/modules/admin/components/Badge";

export function AdminList({ admins, onChanged }: { admins: KordisAdmin[]; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [removing, setRemoving] = useState<KordisAdmin | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const label = (admin: KordisAdmin) => admin.name || admin.email;
  return (
    <div className="flex flex-col gap-3">
      {problem && <InlineNotice variant="alert" title={problem} />}
      <List columns={["minmax(0,1fr)", "200px", "auto"]}>
        {admins.map((admin) => (
          <div key={admin.profile_id} data-admin={admin.email} className="contents">
            <ListRow
              primary={
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{label(admin)}</span>
                  {admin.is_self && <Badge>{text("admin.admins.you")}</Badge>}
                </span>
              }
              secondary={[admin.email, `${text("admin.admins.since", { date: formatMomentDate(admin.added_at) })} · ${text(admin.has_code ? "admin.admins.code.yes" : "admin.admins.code.no")}`]}
              trailing={
                admin.is_self ? null : (
                  <Button variant="ghost" size="sm" onClick={() => setRemoving(admin)}>
                    {text("admin.admins.remove")}
                  </Button>
                )
              }
            />
          </div>
        ))}
      </List>
      {removing && (
        <ConfirmDialog
          open
          onClose={() => setRemoving(null)}
          variant="danger"
          title={text("admin.admins.remove.title", { name: label(removing) })}
          body={text("admin.admins.remove.body", { name: label(removing) })}
          confirmVerb={text("admin.admins.remove")}
          onConfirm={async () => {
            const answer = await removeAdmin(removing.profile_id);
            if (answer === "ok") {
              toast.confirm(text("admin.admins.remove.done", { name: label(removing) }));
              setProblem(null);
            } else if (answer === "last" || answer === "self") {
              setProblem(text(`admin.admins.error.${answer}`));
            } else {
              throw new Error("remove_admin");
            }
            setRemoving(null);
            onChanged();
          }}
        />
      )}
    </div>
  );
}
