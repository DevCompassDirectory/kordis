// The documents of the project wait for his signature once his job is accepted (2.13): after Accepteren, after
// Toewijzen within his days (assign-inquiry), and after Vastleggen in Inplannen (confirm-planning, 3.197).
import type { SendMail } from "./mail/send.ts";
import { signRequestMail } from "./mail/signMails.ts";
import { tokenHash } from "./token.ts";

export interface SignatureDeps {
  send: SendMail;
  pendingSignatures?: (bookingId: string) => Promise<string[]>;
  issueSignature?: (requestId: string, tokenHash: string) => Promise<{ code: string; email?: string; title?: string; orgName?: string }>;
}

/** Sends a link per document that waits for his signature; returns how many mails went. */
export async function requestSignatures(bookingIds: string[], site: string, deps: SignatureDeps, make: () => string): Promise<number> {
  if (!deps.pendingSignatures || !deps.issueSignature) return 0;
  let sent = 0;
  for (const bookingId of bookingIds) {
    const pending = await deps.pendingSignatures(bookingId).catch(() => [] as string[]);
    for (const requestId of pending) {
      const link = make();
      const issued = await deps.issueSignature(requestId, await tokenHash(link)).catch(() => null);
      if (issued?.code !== "ok" || !issued.email) continue;
      const result = await deps.send(signRequestMail(site, issued.email, link, issued.orgName ?? "", issued.title ?? "")).catch(() => ({ sent: false }));
      if (result.sent) sent += 1;
    }
  }
  return sent;
}
