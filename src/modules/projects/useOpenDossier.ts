// Jij: afronden and Jij: vastleggen on the tab Mensen (E4.1, E9 2, E8 2): the dossier of this job opens, started
// when there is none, on E9 to complete or on E8 to look and lock. When a role still has open questions, to
// that role first (E11), with the reason; Opslaan there comes back here (0140).
import { useCallback } from "react";
import { useNavigate } from "react-router";
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { useToast } from "~/core/ui";
import { openDossier } from "~/modules/dossiers";

/** On the role page: the job whose Afronden sent you there, so Opslaan goes back to it. */
export const returnParam = "afronden";

export function useOpenDossier() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  return useCallback(
    async (bookingId: string, page: "complete" | "dossier" = "complete") => {
      const result = await openDossier(bookingId);
      if (result.code === "ok") {
        void navigate(
          href(page === "complete" ? "dossierComplete" : "dossier", {
            id: result.dossierId,
          }),
        );
      } else if (result.code === "role_open") {
        toast.problem(
          text("complete.blocked.role", {
            role: result.roleName,
            count: result.count,
          }),
        );
        void navigate(
          `${href("projectRole", { id: result.projectId, roleId: result.roleId })}?${returnParam}=${bookingId}`,
        );
      } else {
        toast.problem(text("common.state.failed.title"));
      }
    },
    [navigate, text, toast],
  );
}
