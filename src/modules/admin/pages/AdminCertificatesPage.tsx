// T3 Soorten certificaten on /beheer/certificaten (step B.5, FLOWS BH-4, ARCHITECTUUR 3.58): the own
// names typed with Anders on top, then the list. The only list Kordis keeps itself.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchCertificateTypesAdmin, fetchCustomCertificateNames } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { ErrorState, Skeleton, useToast } from "~/core/ui";
import { CustomNames } from "~/modules/admin/components/certificates/CustomNames";
import { LinkDialog } from "~/modules/admin/components/certificates/LinkDialog";
import { NewTypeDialog } from "~/modules/admin/components/certificates/NewTypeDialog";
import { TypeList } from "~/modules/admin/components/certificates/TypeList";

type Dialog = { kind: "link"; name: string } | { kind: "add"; name: string | null } | null;

export default function AdminCertificatesPage() {
  const text = useText();
  const toast = useToast();
  const [dialog, setDialog] = useState<Dialog>(null);
  const types = useQuery({ queryKey: ["adminCertificateTypes"], queryFn: fetchCertificateTypesAdmin, retry: false });
  const names = useQuery({ queryKey: ["adminCustomNames"], queryFn: fetchCustomCertificateNames, retry: false });
  const refresh = () => {
    void types.refetch();
    void names.refetch();
  };
  const failed = types.isError || names.isError;
  return (
    <div data-page="admin-certificates">
      <PageShell
        title={text("admin.certificates.title")}
        subtitle={text("admin.certificates.intro")}
        primaryAction={types.data ? { label: text("admin.certificates.add.title"), onClick: () => setDialog({ kind: "add", name: null }) } : null}
        width="wide"
      >
        {failed ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
        ) : !types.data || !names.data ? (
          <Skeleton shape="text" count={6} />
        ) : (
          <div className="flex flex-col gap-4">
            <CustomNames names={names.data} onLink={(name) => setDialog({ kind: "link", name })} onAdd={(name) => setDialog({ kind: "add", name })} />
            <TypeList types={types.data} />
          </div>
        )}
      </PageShell>
      {dialog?.kind === "link" && types.data && (
        <LinkDialog
          name={dialog.name}
          types={types.data}
          onClose={() => setDialog(null)}
          onDone={(typeName) => {
            toast.confirm(text("admin.certificates.link.done", { name: dialog.name, type: typeName }));
            setDialog(null);
            refresh();
          }}
        />
      )}
      {dialog?.kind === "add" && (
        <NewTypeDialog
          fromName={dialog.name}
          onClose={() => setDialog(null)}
          onDone={(name) => {
            toast.confirm(text("admin.certificates.add.done", { name }));
            setDialog(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
