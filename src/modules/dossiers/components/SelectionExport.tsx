// Exporteren op E7 (step 2.17, E7 4 and 5): the bundles of the locked dossiers in the selection, in one file,
// for owner and planner, also after the subscription has ended (E7 8). Up to 20 the browser gets the file at
// once, as on E8; more and the function makes it in the background, the page says so, and a notification
// and a mail follow. The mail links to /dossiers?export=ready, where ExportReadyNotice fetches it.
import { useState } from "react";
import "~/core/i18n/dossiers";
import type { FunctionError } from "~/core/data/callFunction";
import { useText } from "~/core/i18n/useText";
import { Button, ConfirmDialog, InlineNotice, useToast } from "~/core/ui";
import { exportSelection, fetchLatestExport } from "~/modules/dossiers/overview";

type Go = (url: string) => void;
const assign: Go = (url) => window.location.assign(url);

export interface SelectionExportProps {
  open: boolean;
  onClose: () => void;
  /** The locked dossiers of the selection: only those go along. */
  dossierIds: string[];
  /** The file is made in the background: the page shows dossiers.export.busy. */
  onBusy: () => void;
  go?: Go;
}

export function SelectionExport({ open, onClose, dossierIds, onBusy, go = assign }: SelectionExportProps) {
  const text = useText();
  const toast = useToast();
  const count = dossierIds.length;

  const problem = (error: FunctionError) =>
    toast.problem(
      error.reason === "too_large"
        ? text("dossiers.export.error.tooLarge")
        : error.code === "rate_limited"
          ? text("common.error.tooMany", { minutes: error.minutes ?? 60 })
          : text("common.state.failed.title"),
    );

  async function run() {
    const result = await exportSelection(dossierIds);
    if (!result.ok) {
      problem(result.error);
      return;
    }
    if ("busy" in result.data) {
      onBusy();
      return;
    }
    go(result.data.url);
    toast.confirm(text("dossier.export.done"));
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={text("dossiers.export.title", { count })}
      body={
        <div className="flex flex-col gap-2">
          <p className="m-0">{text("dossiers.export.body")}</p>
          <p className="m-0">{text("dossiers.export.count", { count })}</p>
        </div>
      }
      confirmVerb={text("dossiers.export")}
      onConfirm={run}
    />
  );
}

/** The export the mail announced (?export=ready): fetched with {latest: true}, for a day. */
export function ExportReadyNotice({ orgId, go = assign }: { orgId: string; go?: Go }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);

  async function fetchIt() {
    setBusy(true);
    const result = await fetchLatestExport(orgId);
    setBusy(false);
    if (result.ok) {
      go(result.data.url);
      toast.confirm(text("dossier.export.done"));
    } else if (result.error.reason === "gone") {
      setGone(true);
    } else {
      toast.problem(
        result.error.code === "rate_limited" ? text("common.error.tooMany", { minutes: result.error.minutes ?? 60 }) : text("common.state.failed.title"),
      );
    }
  }

  if (gone) return <InlineNotice title={text("dossiers.export.gone")} />;
  return (
    <InlineNotice
      title={text("dossiers.export.ready")}
      action={
        <Button variant="secondary" loading={busy} onClick={() => void fetchIt()}>
          {text("dossiers.export.fetch")}
        </Button>
      }
    />
  );
}
