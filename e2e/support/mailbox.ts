// The mailbox of the test: a mail to the test domain is not sent but put in test_mails (migration 0060,
// supabase/functions/_shared/mail/send.ts). This waits for one and takes the link out of it.
import { admin, assertTestAddress } from "./admin.ts";

export interface TestMail {
  kind: string;
  subject: string;
  text: string;
  created_at: string;
}

/** Waits for the newest mail of a kind to an address since a moment. */
export async function waitForMail(to: string, kind: string, since: Date, timeoutMs = 60_000): Promise<TestMail> {
  const address = assertTestAddress(to);
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const { data, error } = await admin()
      .from("test_mails")
      .select("kind, subject, text, created_at")
      .eq("to_email", address)
      .eq("kind", kind)
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(`test_mails: ${error.message}`);
    if (data && data[0]) return data[0] as TestMail;
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
  throw new Error(`No mail ${kind} to ${address} within ${timeoutMs / 1000} s`);
}

/**
 * The first link in the mail whose path starts with `path`, made relative so the browser opens it on the
 * app of the test, whatever origin the function used.
 */
export function linkIn(mail: TestMail, path: string): string {
  for (const match of mail.text.matchAll(/https?:\/\/[^\s<>"')]+/g)) {
    const url = new URL(match[0]);
    if (url.pathname.startsWith(path)) return url.pathname + url.search + url.hash;
  }
  throw new Error(`No link to ${path} in mail ${mail.kind}`);
}
