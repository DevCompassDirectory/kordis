// The document to sign in the app, /ondertekenen/document/:id (G2 4, ARCHITECTUUR 3.73): the same as D3,
// with the session. Whoever asked sees who signed, the reason of whoever will not, and Herinner. The page
// shell owns the head: the title of the document, who asks and what it belongs to, and the state under it.
import "~/core/i18n/signing";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Button,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  SignDocument,
  SignNotice,
  useBelongs,
} from "~/modules/signing/components/SignDocument";
import { SignerList } from "~/modules/signing/components/SignerList";
import {
  fetchSigningDocument,
  openSigningFile,
  remindSignature,
  type SigningDocument,
} from "~/modules/signing/signing";

export default function SignAppPage() {
  const text = useText();
  const { id = "" } = useParams();
  const doc = useQuery({
    queryKey: ["signingDocument", id],
    queryFn: () => fetchSigningDocument(id),
  });
  const back = { label: text("signing.title"), href: href("signing") };

  if (doc.isError || (doc.isSuccess && !doc.data)) {
    return (
      <PageShell title={text("signing.title")} back={back} primaryAction={null}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void doc.refetch()}
        />
      </PageShell>
    );
  }
  if (doc.isPending) {
    return (
      <PageShell title={null} back={back} primaryAction={null}>
        <div aria-hidden="true" className="flex flex-col gap-4">
          <Skeleton shape="card" count={2} />
        </div>
      </PageShell>
    );
  }
  const d = doc.data!;
  const open = () => void openSigningFile(d.filePath ?? "").catch(() => null);
  return d.mine ? (
    <Mine
      doc={d}
      back={back}
      onOpenFile={open}
      onChanged={() => void doc.refetch()}
    />
  ) : (
    <Requested doc={d} back={back} onOpenFile={open} />
  );
}

interface PartProps {
  doc: SigningDocument;
  back: { label: string; href: string };
  onOpenFile: () => void;
}

/** His own request: who asks and what it belongs to under the title, the state, and the document. */
function Mine({
  doc,
  back,
  onOpenFile,
  onChanged,
}: PartProps & { onChanged: () => void }) {
  const text = useText();
  const belongs = useBelongs(doc);
  // Signed, keeping the document is the next step: the handling of the page, not a button in the notice.
  const signed = doc.status === "signed" && doc.signedAt !== null;
  return (
    <PageShell
      title={doc.title}
      subtitle={`${doc.orgName} · ${belongs}`}
      back={back}
      primaryAction={
        signed ? { label: text("sign.done.save"), onClick: onOpenFile } : null
      }
      notice={<SignNotice doc={doc} onOpenFile={onOpenFile} withSave={false} />}
      width="wide"
    >
      <SignDocument
        doc={doc}
        who={{ requestId: doc.requestId }}
        onOpenFile={onOpenFile}
        onChanged={onChanged}
        inApp
      />
    </PageShell>
  );
}

/** Whoever asked: who signed, whether the other will not, and a reminder at most once a day. */
function Requested({ doc, back, onOpenFile }: PartProps) {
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
    } else
      toast.problem(
        result.error.code === "conflict"
          ? text("sign.remind.recent")
          : text("common.error.generic"),
      );
  }

  const notice =
    doc.status === "withdrawn" ? (
      <InlineNotice title={text("sign.withdrawn")} />
    ) : doc.status === "expired" ? (
      <InlineNotice title={text("signing.row.expired")} />
    ) : doc.declinedAt && doc.status === "awaiting_signature" ? (
      <InlineNotice
        title={text("sign.view.declined", { name: doc.signerName })}
        body={
          doc.declineReason
            ? text("sign.view.reason", { reason: doc.declineReason })
            : undefined
        }
      />
    ) : undefined;

  const canRemind = Boolean(doc.canRemind) && !reminded;
  // Herinner stands on the line of whoever this request waits on. Without that line, it is the handling of the page.
  const onLine = doc.signers.some(
    (s) => s.requestId === doc.requestId && !s.signedAt,
  );

  return (
    <PageShell
      title={doc.title}
      subtitle={text("signing.row.asked", {
        date: formatMomentDate(doc.askedAt),
        until: formatMomentDate(doc.expiresAt),
      })}
      back={back}
      primaryAction={
        canRemind && !onLine
          ? {
              label: text("sign.remind"),
              onClick: () => void remind(),
              loading: busy,
            }
          : null
      }
      secondaryAction={{ label: text("sign.open"), onClick: onOpenFile }}
      notice={notice}
    >
      <div data-sign-requested={doc.status} className="flex flex-col gap-4">
        <SignerList
          signers={doc.signers}
          actionFor={(s) =>
            s.requestId === doc.requestId && !s.signedAt && canRemind ? (
              <Button size="sm" loading={busy} onClick={() => void remind()}>
                {text("sign.remind")}
              </Button>
            ) : null
          }
        />
      </div>
    </PageShell>
  );
}
