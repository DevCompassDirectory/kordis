// The document to sign in the app, /ondertekenen/document/:id (G2 4, ARCHITECTUUR 3.73): the same as D3,
// with the session. Whoever asked sees who signed, the reason of whoever will not, and Herinner.
import "~/core/i18n/signing";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { SignDocument } from "~/modules/signing/components/SignDocument";
import { SignerList } from "~/modules/signing/components/SignerList";
import { fetchSigningDocument, openSigningFile, remindSignature, type SigningDocument } from "~/modules/signing/signing";

export default function SignAppPage() {
  const text = useText();
  const { id = "" } = useParams();
  const doc = useQuery({ queryKey: ["signingDocument", id], queryFn: () => fetchSigningDocument(id) });
  const back = { label: text("signing.title"), href: href("signing") };

  if (doc.isError || (doc.isSuccess && !doc.data)) {
    return (
      <PageShell title={text("signing.title")} back={back} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void doc.refetch()} />
      </PageShell>
    );
  }
  if (doc.isPending) {
    return (
      <PageShell title={text("signing.title")} back={back} primaryAction={null}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      </PageShell>
    );
  }
  const d = doc.data!;
  const open = () => void openSigningFile(d.filePath ?? "").catch(() => null);
  return (
    <PageShell title={d.title} back={back} primaryAction={null}>
      {d.mine ? <SignDocument doc={d} who={{ requestId: d.requestId }} onOpenFile={open} onChanged={() => void doc.refetch()} /> : <Requested doc={d} onOpenFile={open} />}
    </PageShell>
  );
}

/** Whoever asked: who signed, whether the other will not, and a reminder at most once a day. */
function Requested({ doc, onOpenFile }: { doc: SigningDocument; onOpenFile: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [reminded, setReminded] = useState(false);

  async function remind() {
    setBusy(true);
    const result = await remindSignature(doc.requestId);
    setBusy(false);
    if (result.ok) {
      setReminded(true);
      toast.confirm(text("sign.reminded", { name: doc.signerName }));
    } else toast.problem(result.error.code === "conflict" ? text("sign.remind.recent") : text("common.error.generic"));
  }

  return (
    <div data-sign-requested={doc.status} className="flex flex-col gap-6">
      <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("signing.row.asked", { date: formatMomentDate(doc.askedAt), until: formatMomentDate(doc.expiresAt) })}</p>
      {doc.status === "withdrawn" && <InlineNotice title={text("sign.withdrawn")} />}
      {doc.status === "expired" && <InlineNotice title={text("signing.row.expired")} />}
      {doc.declinedAt && doc.status === "awaiting_signature" && (
        <InlineNotice title={text("sign.view.declined", { name: doc.signerName })} body={doc.declineReason ? text("sign.view.reason", { reason: doc.declineReason }) : undefined} />
      )}
      <SignerList signers={doc.signers} />
      <div className="flex flex-wrap gap-3">
        {doc.canRemind && !reminded && (
          <Button loading={busy} onClick={() => void remind()}>
            {text("sign.remind")}
          </Button>
        )}
        <Button variant="ghost" onClick={onOpenFile}>
          {text("sign.open")}
        </Button>
      </div>
    </div>
  );
}
