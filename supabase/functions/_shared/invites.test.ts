import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../src/core/routing/paths.ts";
import { isServiceCall } from "./admin.ts";
import { asErrorCode, linkTokenPattern } from "./linkToken.ts";
import { introPaths } from "./mail/introMails.ts";
import { invitePaths, memberDeclinedMail, memberInviteMail, pilotInviteMail } from "./mail/inviteMails.ts";
import { bearer } from "./session.ts";
import { newToken } from "./token.ts";

describe("de gedeelde code van de uitnodigingen", () => {
  it("kent de sleutel met alle rechten alleen precies", () => {
    expect(isServiceCall("Bearer geheim-123", "geheim-123")).toBe(true);
    expect(isServiceCall("Bearer geheim-12", "geheim-123")).toBe(false);
    expect(isServiceCall("Bearer geheim-1234", "geheim-123")).toBe(false);
    expect(isServiceCall(null, "geheim-123")).toBe(false);
    expect(isServiceCall("Bearer x", "")).toBe(false);
    expect(bearer("bearer abc")).toBe("abc");
  });

  it("geeft een onbekende code als unavailable, nooit als iets anders", () => {
    expect(asErrorCode("token_blocked")).toBe("token_blocked");
    expect(asErrorCode("wrong_account")).toBe("wrong_account");
    expect(asErrorCode("iets anders")).toBe("unavailable");
  });

  it("een nieuw token past in een link", () => {
    expect(linkTokenPattern.test(newToken())).toBe(true);
  });

  it("de paden in de mails zijn die van het register", () => {
    expect(routes.linkInvite.path).toBe(`${invitePaths.invite}:token`);
    expect(routes.settingsTeam.path).toBe(invitePaths.team);
    expect(routes.linkIntro.path).toBe(`${introPaths.intro}:token`);
    expect(routes.networkPerson.path).toBe(`${introPaths.person}:id`);
    expect(routes.client.path).toBe(`${introPaths.client}:id`);
  });

  it("de mails hebben de teksten, de rol als woord en de link met het token", () => {
    const mail = memberInviteMail("https://kordis.nl", "anna@a.nl", "tok", "Mark de Wit", "De Wit Licht", "project_lead");
    expect(mail.subject).toBe("Mark de Wit nodigt je uit bij De Wit Licht");
    expect(mail.text).toContain("als projectleider.");
    expect(mail.text).toContain("https://kordis.nl/uitnodiging/tok");
    expect(pilotInviteMail("https://kordis.nl", "b@b.nl", "tok2").subject).toBe("Welkom bij de pilot van Kordis");
    const declined = memberDeclinedMail("https://kordis.nl", "eigenaar@a.nl", "anna@a.nl");
    expect(declined.subject).toBe("anna@a.nl heeft je uitnodiging niet geaccepteerd");
    expect(declined.text).toContain("https://kordis.nl/instellingen/team");
  });
});
