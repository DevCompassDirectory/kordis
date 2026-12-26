import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { type ConversationMailRow, conversationMail, messagePaths } from "./messageMails.ts";
import { mailGroup } from "./send.ts";

const ORIGIN = "https://kordis.nl";
const row: ConversationMailRow = {
  notification_id: "n-1", profile_id: "p-1", to_email: "e@test.nl", template: "message.new", name: "Sven de Vries",
  org_name: "Podium BV", project_name: null, soort: "persoon", link_id: "c-1", mail_group: "messages",
};

describe("the mails of Berichten", () => {
  it("keeps the path equal to the register", () => {
    const register = routes as unknown as Record<string, { path: string } | undefined>;
    expect(register.conversation?.path).toBe(`${messagePaths.conversation}:soort/:id`);
  });

  it("puts the three mails in the group Berichten", () => {
    expect(mailGroup("chat.new")).toBe("messages");
    expect(mailGroup("message.new")).toBe("messages");
    expect(mailGroup("message.toOrg")).toBe("messages");
  });

  it("chat.new names the project and opens the chat", () => {
    const mail = conversationMail(ORIGIN, { ...row, template: "chat.new", name: "Zomerfestival", project_name: "Zomerfestival", soort: "project", link_id: "pr-1" });
    expect(mail?.subject).toBe("Nieuwe berichten in de chat van Zomerfestival");
    expect(mail?.text).toContain(`${ORIGIN}/berichten/project/pr-1`);
    expect(mail?.text).toContain("Chat lezen");
  });

  it("message.new names the other side", () => {
    const mail = conversationMail(ORIGIN, row);
    expect(mail?.subject).toBe("Een bericht van Sven de Vries");
    expect(mail?.text).toContain(`${ORIGIN}/berichten/persoon/c-1`);
    expect(mail?.group).toBe("messages");
  });

  it("message.toOrg names the business the reader reads for", () => {
    const mail = conversationMail(ORIGIN, { ...row, template: "message.toOrg", name: "Licht en Zo", soort: "bedrijf" });
    expect(mail?.subject).toBe("Een bericht van Licht en Zo voor Podium BV");
    expect(mail?.text).toContain("De eigenaar en de planners van Podium BV lezen het.");
    expect(mail?.text).toContain(`${ORIGIN}/berichten/bedrijf/c-1`);
  });

  it("knows no other template", () => {
    expect(conversationMail(ORIGIN, { ...row, template: "job.message" as ConversationMailRow["template"] })).toBeNull();
  });
});
