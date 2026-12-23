import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, useToast } from "~/core/ui";
import { exportDossier } from "~/modules/dossiers/dossier";

/**
 * Exporteren (E8 4, step 2.16): the bundle of a locked dossier as a pdf, for owner and planner, also after
 * the subscription has ended. The function makes the file and gives a link of five minutes; the browser
 * saves it. While it is made, the button says so.
 */
export function ExportButton({ dossierId, go = (url) => window.location.assign(url) }: { dossierId: string; go?: (url: string) => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    const result = await exportDossier(dossierId);
    setBusy(false);
    if (!result.ok) {
      toast.problem(
        result.error.reason === "too_large"
          ? text("dossier.export.error.tooLarge")
          : result.error.code === "rate_limited"
            ? text("common.error.tooMany", { minutes: result.error.minutes ?? 60 })
            : text("common.state.failed.title"),
      );
      return;
    }
    go(result.data.url);
    toast.confirm(text("dossier.export.done"));
  }

  return (
    <Button variant="secondary" loading={busy} onClick={() => void run()}>
      {busy ? text("dossier.export.busy") : text("dossier.export")}
    </Button>
  );
}
