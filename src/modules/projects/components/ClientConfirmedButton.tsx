// Opdrachtgever heeft bevestigd (O.42): an option becomes Voorlopig. One handling, on Opzet and in Rond maken. Only for
// owner and planner, and only while the project is an option; otherwise it is not there.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Button, useToast } from "~/core/ui";
import { type Project, setClientConfirmed } from "~/modules/projects/projects";
import { projectKey } from "~/modules/projects/useProject";

export const canConfirmClient = (project: Project) => project.viewer === "manager" && !project.archivedAt && !project.clientConfirmedAt;

export function ClientConfirmedButton({ project, primary = false }: { project: Project; primary?: boolean }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  if (!canConfirmClient(project)) return null;

  async function confirm() {
    setBusy(true);
    try {
      if (!(await setClientConfirmed(project.id, true))) throw new Error("refused");
      await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.confirm(text("project.stand.confirm.done"));
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant={primary ? "primary" : "secondary"} block loading={busy} onClick={() => void confirm()}>
      {text("project.stand.confirm")}
    </Button>
  );
}
