import "~/core/i18n/signing";
import { useEffect, useRef, useState } from "react";
import { documentHtml } from "~/core/content/documentMarkdown";
import { Prose } from "~/core/content/Prose";
import { formatMomentDate } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice } from "~/core/ui";
import { DeclineDialog } from "~/modules/signing/components/DeclineDialog";
import { SignerList } from "~/modules/signing/components/SignerList";
import { SignForm } from "~/modules/signing/components/SignForm";
import { declineDocument, kindKey, type Signee, signDocument, type SigningDocument } from "~/modules/signing/signing";

/** What the function says, as one sentence of what to do. */
const failure: Record<string, TextKey> = {
  conflict: "sign.error.changed",
  token_used: "sign.error.used",
  token_revoked: "sign.withdrawn",
};

export interface SignDocumentProps {
  doc: SigningDocument;
  who: Signee;
  onOpenFile: () => void;
  /** After signing or declining: the page reads the document again. */
  onChanged: () => void;
}

/**
 * D3 3 and 4, and the same in the app: who asks, the text itself, who signs, and then the form. Signed, it
 * says when and gives the document to keep. Withdrawn, there is nothing left to sign.
 */
export function SignDocument({ doc, who, onOpenFile, onChanged }: SignDocumentProps) {
  const text = useText();
  const end = useRef<HTMLDivElement>(null);
  const [readToEnd, setReadToEnd] = useState(typeof IntersectionObserver === "undefined");
  const [declining, setDeclining] = useState(false);
  const [completeNow, setCompleteNow] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !end.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setReadToEnd(true);
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, []);

  async function sign(name: string): Promise<string | null> {
    const result = await signDocument(who, name, doc.fileHash);
    if (!result.ok) return text(failure[result.error.code] ?? "common.error.generic");
    setCompleteNow(result.data.complete);
    onChanged();
    return null;
  }

  async function decline(reason: string): Promise<boolean> {
    const result = await declineDocument(who, reason);
    if (!result.ok) return false;
    setDeclining(false);
    onChanged();
    return true;
  }

  const belongs = doc.kind === "agreement" ? text("sign.belongs.job", { projectName: doc.projectName ?? "" }) : text("sign.belongs.standing", { name: doc.agreementName ?? "" });
  const everyone = doc.signers.length > 0 && doc.signers.every((s) => s.signedAt);

  return (
    <div data-sign={doc.status} className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="m-0 text-[13px] leading-5 font-semibold tracking-[0.02em] text-text-secondary uppercase">{text(kindKey(doc.kind))}</p>
        <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{text("sign.title", { orgName: doc.orgName })}</h1>
        <p className="m-0 text-[16px] leading-[26px] text-text-secondary">{belongs}</p>
      </header>

      {doc.status === "signed" && doc.signedAt && (
        <div data-sign-done role="status" className="flex flex-col items-start gap-3">
          <InlineNotice
            title={text("sign.done.title")}
            body={[text("sign.done.body", { date: formatMomentDate(doc.signedAt) }), completeNow ?? everyone ? text("sign.done.complete") : text("sign.done.waiting")].join(" ")}
          />
          <Button onClick={onOpenFile}>{text("sign.done.save")}</Button>
        </div>
      )}
      {doc.status === "withdrawn" && <InlineNotice title={text("sign.withdrawn")} />}
      {doc.status === "expired" && <InlineNotice title={text("signing.row.expired")} />}
      {doc.status === "awaiting_signature" && doc.declinedAt && <InlineNotice title={text("sign.declined", { orgName: doc.orgName })} />}

      <section data-sign-text className="flex flex-col gap-3 rounded-md border border-border-subtle bg-surface-raised p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[17px] leading-6 font-semibold">{text("sign.text.title")}</h2>
          {doc.status !== "signed" && (
            <Button variant="ghost" onClick={onOpenFile}>
              {text("sign.open")}
            </Button>
          )}
        </div>
        <Prose>
          <div dangerouslySetInnerHTML={{ __html: documentHtml(doc.bodyMd ?? "") }} />
        </Prose>
        <div ref={end} aria-hidden="true" />
      </section>

      <SignerList signers={doc.signers} />

      {doc.status === "awaiting_signature" && (
        <>
          <SignForm defaultName={doc.signerName} email={doc.signerEmail} readToEnd={readToEnd} onSign={sign} />
          {!doc.declinedAt && (
            <div>
              <Button variant="ghost" onClick={() => setDeclining(true)}>
                {text("sign.decline")}
              </Button>
            </div>
          )}
        </>
      )}
      {declining && <DeclineDialog orgName={doc.orgName} onClose={() => setDeclining(false)} onDecline={decline} />}
    </div>
  );
}
