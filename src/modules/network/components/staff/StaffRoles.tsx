// The roles of a medewerker in his panel (J6 4): owner and planner choose from Onze rollen (H8). A role that is not
// there yet is made in Onze rollen. What is chosen holds at once.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { RoleLabels, RolePicker } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, InlineNotice, useToast } from "~/core/ui";
import { saveStaffRoles, type StaffMember } from "~/modules/network/staff";

export function StaffRoles({ member, orgId }: { member: StaffMember; orgId: string }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const current = member.roles.map((r) => r.id);
  const [value, setValue] = useState<string[]>(current);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const roles = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId), enabled: editing });

  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      await saveStaffRoles(orgId, member.id, current, value);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["staffMember", member.id] }),
        queryClient.invalidateQueries({ queryKey: ["staff", orgId] }),
      ]);
      toast.confirm(text("staff.panel.roles.saved", { name: member.name }));
      setEditing(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-staff-roles="" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 className="m-0 text-[15px] font-semibold">{text("staff.panel.roles")}</h3>
        {!editing && member.active && (
          <Button
            variant="ghost"
            onClick={() => {
              setValue(current);
              setEditing(true);
            }}
          >
            {text("staff.panel.roles.edit")}
          </Button>
        )}
      </div>
      {!editing ? (
        member.roles.length === 0 ? (
          <p className="m-0 text-[14px] text-text-secondary">{text("staff.panel.roles.none")}</p>
        ) : (
          <RoleLabels roles={member.roles.map((r) => r.name)} />
        )
      ) : (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("staff.panel.roles.hint")}</p>
          <RolePicker roles={(roles.data ?? []).map((r) => ({ id: r.id, name: r.name }))} value={value} onChange={setValue} />
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("staff.panel.roles.own")} <Link to={href("settingsRoles")}>{text("staff.panel.roles.own.link")}</Link>
          </p>
          {failed && <InlineNotice variant="alert" title={text("common.error.generic")} />}
          <div className="flex gap-3">
            <Button variant="primary" loading={busy} onClick={() => void save()}>
              {text("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
