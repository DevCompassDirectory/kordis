import "~/core/i18n/signing";
import { useEffect, useRef, useState } from "react";
import { documentHtml } from "~/core/content/documentMarkdown";
import { Prose } from "~/core/content/Prose";
import { formatMomentDate } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { DetailLayout } from "~/core/patterns";
import { Avatar, Button, Card, InlineNotice, Pill } from "~/core/ui";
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

/** Where the document belongs: the job, or the standing agreement. */
export function useBelongs(doc: SigningDocument): string {
  const text = useText();
  return doc.kind === "agreement"
    ? text("sign.belongs.job", { projectName: doc.projectName ?? "" })
    : text("sign.belongs.standing", { name: doc.agreementName ?? "" });
}

export interface SignNoticeProps {
  doc: SigningDocument;
  onOpenFile: () => void;
  /** Right after signing: whether everyone has signed now, before the page has read the document again. */
  completeNow?: boolean | null;
  /**
   * Document bewaren in the notice itself, as on the page from the mail (D3). In the app it is the handling
   * of the page (PageShell), so the sentence keeps the whole width on a phone.
   */
  withSave?: boolean;
}

/**
 * The state of the whole document, under the head of the page (rule 10): signed, withdrawn, expired, or
 * that he said he will not sign. Nothing while it waits on him.
 */
export function SignNotice({ doc, onOpenFile, completeNow = null, withSave = true }: SignNoticeProps) {
  const text = useText();
  const everyone = doc.signers.length > 0 && doc.signers.every((s) => s.signedAt);
  if (doc.status === "signed" && doc.signedAt)
    return (
      <div data-sign-done="" role="status">
        <InlineNotice
          title={text("sign.done.title")}
          body={[
            text("sign.done.body", { date: formatMomentDate(doc.signedAt) }),
            (completeNow ?? everyone) ? text("sign.done.complete") : text("sign.done.waiting"),
          ].join(" ")}
          action={withSave ? <Button onClick={onOpenFile}>{text("sign.done.save")}</Button> : undefined}
        />
      </div>
    );
  if (doc.status === "withdrawn") return <InlineNotice title={text("sign.withdrawn")} />;
  if (doc.status === "expired") return <InlineNotice title={text("signing.row.expired")} />;
  if (doc.status === "awaiting_signature" && doc.declinedAt) return <InlineNotice title={text("sign.declined", { orgName: doc.orgName })} />;
  return null;
}

export interface SignDocumentProps {
  doc: SigningDocument;
  who: Signee;
  onOpenFile: () => void;
  /** After signing or declining: the page reads the document again. */
  onChanged: () => void;
  /**
   * In the app the page shell owns the title, what it belongs to and the state (SignNotice), so the document
   * leaves out its own head and notice. Opened from the mail (D3) it has them itself.
   */
  inApp?: boolean;
}

/**
 * D3 3 and 4, and the same in the app: who asks, who signs, the text itself, and then the form. Signed, it
 * says when and gives the document to keep. Withdrawn, there is nothing left to sign.
 */
export function SignDocument({ doc, who, onOpenFile, onChanged, inApp = false }: SignDocumentProps) {
  const text = useText();
  const belongs = useBelongs(doc);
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

  const form = doc.status === "awaiting_signature" && (
    <SignForm
      defaultName={doc.signerName}
      email={doc.signerEmail}
      readToEnd={readToEnd}
      onSign={sign}
      onDecline={doc.declinedAt ? undefined : () => setDeclining(true)}
      standing={doc.kind === "standing_agreement"}
    />
  );
  // In the app who signs and the form stand on the right on a laptop, next to the text; on a phone after it
  // (D.8, 3.140). From the mail one narrow column: who signs, the text, then the form (O.34, proef sven/tekenen).
  const aside = (
    <div className="flex flex-col gap-4">
      <SignerList signers={doc.signers} />
      {form}
    </div>
  );

  const title = text("sign.title", { orgName: doc.orgName });
  return (
    <div data-sign={doc.status} className="flex flex-col gap-4">
      {inApp ? (
        <DetailLayout wide aside={aside}>
          <section data-sign-text="">
            <Card
              title={text("sign.text.title")}
              action={
                doc.status !== "signed" ? (
                  <Button variant="ghost" onClick={onOpenFile}>
                    {text("sign.open")}
                  </Button>
                ) : undefined
              }
            >
              {/* A long word, such as the kenmerk of the dossier (64 characters), breaks rather than making the
                  page wider than a phone. */}
              <div data-sign-body="" className="min-w-0 [overflow-wrap:anywhere]">
                <Prose size="app">
                  <div dangerouslySetInnerHTML={{ __html: documentHtml(doc.bodyMd ?? "") }} />
                </Prose>
              </div>
              <div ref={end} aria-hidden="true" />
            </Card>
          </section>
        </DetailLayout>
      ) : (
        <>
          <title>{text("link.meta.title", { page: title })}</title>
          <div data-sign-head="" className="flex items-start gap-3.5">
            <Avatar name={doc.orgName} size="lg" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{title}</h1>
              <p className="m-0 text-[15px] leading-6 text-text-secondary">{belongs}</p>
              <span>
                <Pill tone="brand">{text(kindKey(doc.kind))}</Pill>
              </span>
            </div>
          </div>
          <SignNotice doc={doc} onOpenFile={onOpenFile} completeNow={completeNow} />
          <SignerList signers={doc.signers} />
          <section data-sign-text="">
            <Card
              title={text("sign.text.title")}
              action={
                doc.status !== "signed" ? (
                  <Button variant="ghost" onClick={onOpenFile}>
                    {text("sign.open")}
                  </Button>
                ) : undefined
              }
            >
              {/* A long word, such as the kenmerk of the dossier (64 characters), breaks rather than making the
              page wider than a phone. */}
              <div data-sign-body="" className="min-w-0 [overflow-wrap:anywhere]">
                <Prose size="app">
                  <div dangerouslySetInnerHTML={{ __html: documentHtml(doc.bodyMd ?? "") }} />
                </Prose>
              </div>
              <div ref={end} aria-hidden="true" />
            </Card>
          </section>
          {form}
        </>
      )}
      {declining && <DeclineDialog orgName={doc.orgName} onClose={() => setDeclining(false)} onDecline={decline} />}
    </div>
  );
}
