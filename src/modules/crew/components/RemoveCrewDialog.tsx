// Uit de crew halen (J13 5): after a confirmation. If he still stands on a coming shift, the window lists which; he
// stays there until he is replaced in the request. Someone in service stays medewerker, a zzp'er stays in the
// network. For someone with the role crew the owner may also take away his access (H3); a planner reads that the
// owner can. What there was stays readable.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ShiftLine } from "~/core/patterns";
import { Checkbox, ConfirmDialog, useToast } from "~/core/ui";
import { crewSupplyKeys, requestFailure } from "~/modules/crew/crewRequests";
import { fetchCrewMember, removeCrewMember } from "~/modules/crew/crewMembers";

export interface RemoveCrewDialogProps {
  open: boolean;
  crewMemberId: string;
  name: string;
  kind: "employee" | "worker";
  /** The role of someone in service: crew, or employee. */
  memberRole: string | null;
  orgName: string;
  owner: boolean;
  onClose: () => void;
  onRemoved: () => void;
}

export function RemoveCrewDialog({ open, crewMemberId, name, kind, memberRole, orgName, owner, onClose, onRemoved }: RemoveCrewDialogProps) {
  const text = useText();
  const toast = useToast();
  const [access, setAccess] = useState(false);
  const detail = useQuery({ queryKey: crewSupplyKeys.member(crewMemberId), queryFn: () => fetchCrewMember(crewMemberId), enabled: open });
  const day = today();
  const upcoming = (detail.data?.deployments ?? []).filter((d) => d.day >= day && (d.slotState === "member" || d.slotState === "worker"));
  const crewRole = memberRole === "crew";

  async function confirm() {
    const result = await removeCrewMember(crewMemberId, owner && crewRole && access);
    if (!result.ok) {
      toast.problem(text(requestFailure(result.error)));
      throw new Error("not_removed");
    }
    toast.confirm(text("crew.remove.done", { name }));
    setAccess(false);
    onRemoved();
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={() => {
        setAccess(false);
        onClose();
      }}
      title={text("crew.remove.title", { name })}
      variant="danger"
      confirmVerb={text("crew.remove.confirm")}
      onConfirm={confirm}
      body={
        <div data-remove-crew="" className="flex flex-col gap-3">
          <p className="m-0">{text("crew.remove.body", { name })}</p>
          <p className="m-0">{text(kind === "employee" ? "crew.remove.staff" : "crew.remove.worker", { name })}</p>
          {upcoming.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="m-0">{text("crew.remove.upcoming", { name, count: upcoming.length })}</p>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {upcoming.map((d) => (
                  <li key={d.slotId}>
                    <ShiftLine day={d.day} startsAt={d.startsAt} endsAt={d.endsAt} roleName={d.roleName} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {crewRole &&
            (owner ? (
              <div className="flex flex-col gap-1">
                <Checkbox name="remove-access" checked={access} onChange={setAccess}>
                  {text("crew.remove.access", { name, orgName })}
                </Checkbox>
                <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.remove.access.hint", { name, orgName })}</p>
              </div>
            ) : (
              <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.remove.access.other", { name, orgName })}</p>
            ))}
        </div>
      }
    />
  );
}
