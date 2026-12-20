import { describe, expect, it } from "vitest";
import { paths } from "../../../src/core/routing/paths";
import type { Mail } from "../_shared/mail/send.ts";
import { sign } from "../_shared/webhook.ts";
import { confirmPath, type Deps, forgotPath, handle, resetPath } from "./handle.ts";

const SECRET = `v1,whsec_${btoa("een geheim van tweeëndertig tekens!!")}`;
const NOW = new Date("2026-12-20T10:00:00Z");
const ORIGIN = "https://kordis-iota.vercel.app";

function setup(sent = true) {
  const mails: Mail[] = [];
  const deps: Deps = {
    secret: SECRET,
    send: async (mail) => {
      mails.push(mail);
      return { sent };
    },
    origins: [ORIGIN],
    now: () => NOW,
  };
  return { deps, mails };
}

async function call(payload: unknown, { secret = SECRET, at = NOW } = {}) {
  const body = JSON.stringify(payload);
  const timestamp = String(Math.floor(at.getTime() / 1000));
  return new Request("https://example.supabase.co/functions/v1/auth-email", {
    method: "POST",
    headers: { "webhook-id": "msg_1", "webhook-timestamp": timestamp, "webhook-signature": await sign(secret, "msg_1", timestamp, body) },
    body,
  });
}

const recovery = (redirect = `${ORIGIN}/wachtwoord-herstellen`) => ({
  user: { id: "u1", email: "mark@dewit.nl" },
  email_data: { token_hash: "pkce_abcdef0123456789", redirect_to: redirect, email_action_type: "recovery" },
});

describe("auth-email", () => {
  it("uses the paths of the register", () => {
    expect(resetPath).toBe(paths.resetPassword.path);
    expect(forgotPath).toBe(paths.forgotPassword.path);
    expect(confirmPath).toBe(paths.confirmEmail.path);
  });

  it("sends the mail to confirm an address again, with a link to C4", async () => {
    const { deps, mails } = setup();
    const payload = { user: { id: "u1", email: "mark@dewit.nl" }, email_data: { token_hash: "pkce_abcdef0123456789", email_action_type: "signup" } };
    expect((await handle(await call(payload), deps)).status).toBe(200);
    expect(mails[0]).toMatchObject({ kind: "auth.confirm", subject: "Bevestig je e-mailadres" });
    expect(mails[0]!.html).toContain(`${ORIGIN}/e-mail-bevestigen?token_hash=pkce_abcdef0123456789`);
  });

  it("sends our mail with a link to C6 that carries the token_hash", async () => {
    const { deps, mails } = setup();
    const response = await handle(await call(recovery()), deps);
    expect(response.status).toBe(200);
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ kind: "auth.reset", to: "mark@dewit.nl", subject: "Kies een nieuw wachtwoord" });
    expect(mails[0]!.text).toContain("De link is een uur geldig.");
    expect(mails[0]!.html).toContain(`${ORIGIN}/wachtwoord-herstellen?token_hash=pkce_abcdef0123456789`);
  });

  it("never links to an address that is not ours", async () => {
    const { deps, mails } = setup();
    await handle(await call(recovery("https://evil.example/wachtwoord-herstellen")), deps);
    expect(mails[0]!.html).toContain(`${ORIGIN}/wachtwoord-herstellen?token_hash=`);
    expect(mails[0]!.html).not.toContain("evil.example");
  });

  it("refuses a call without the right signature, or an old one", async () => {
    const { deps, mails } = setup();
    expect((await handle(await call(recovery(), { secret: `v1,whsec_${btoa("een ander geheim")}` }), deps)).status).toBe(401);
    expect((await handle(await call(recovery(), { at: new Date(NOW.getTime() - 10 * 60_000) }), deps)).status).toBe(401);
    expect(mails).toHaveLength(0);
  });

  it("tells Supabase when the mail could not go, so it does not say it did", async () => {
    const { deps } = setup(false);
    const response = await handle(await call(recovery()), deps);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: { http_code: 503 } });
  });

  it("sends the notice that the password changed", async () => {
    const { deps, mails } = setup();
    const payload = { user: { id: "u1", email: "mark@dewit.nl" }, email_data: { email_action_type: "password_changed_notification" } };
    expect((await handle(await call(payload), deps)).status).toBe(200);
    expect(mails[0]).toMatchObject({ kind: "auth.passwordChanged", subject: "Je wachtwoord is gewijzigd" });
    expect(mails[0]!.html).toContain(`${ORIGIN}/wachtwoord-vergeten`);
  });

  it("a change of address: the link to the new address, a notice without a link to the old one", async () => {
    const { deps, mails } = setup();
    const payload = {
      user: { id: "u1", email: "mark@dewit.nl", new_email: "mark@nieuw.nl" },
      email_data: { token_hash: "", token_hash_new: "pkce_nieuw0123456789", redirect_to: `${ORIGIN}/instellingen`, email_action_type: "email_change" },
    };
    expect((await handle(await call(payload), deps)).status).toBe(200);
    expect(mails[0]).toMatchObject({ kind: "auth.emailNew", to: "mark@nieuw.nl", subject: "Bevestig je nieuwe e-mailadres" });
    expect(mails[0]!.html).toContain(`${ORIGIN}/e-mail-bevestigen?token_hash=pkce_nieuw0123456789&amp;type=email_change`);
    expect(mails[1]).toMatchObject({ kind: "auth.emailOld", to: "mark@dewit.nl", subject: "Je e-mailadres wordt gewijzigd" });
    expect(mails[1]!.text).toContain("mark@nieuw.nl");
    expect(mails[1]!.text).not.toContain("token_hash");
  });

  it("refuses a kind of mail this step does not send yet", async () => {
    const { deps, mails } = setup();
    const payload = { user: { id: "u1", email: "mark@dewit.nl" }, email_data: { token_hash: "abcdefgh12", email_action_type: "magiclink" } };
    expect((await handle(await call(payload), deps)).status).toBe(400);
    expect(mails).toHaveLength(0);
  });
});
