// The patterns of Berichten (COMPONENTS 4.18, step P.14): per day with the newest at the bottom, a line at the first
// unread message, a role only when given, no field without onSend, and the text stays when sending fails.
import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { addDays, today } from "~/core/i18n/format";
import { renderUi } from "~/test/render";
import {
  MessageThread,
  type ThreadMessage,
  firstUnread,
  follows,
  groupPerDay,
} from "./MessageThread";
import { ReaderCount } from "./ReaderCount";
import { ReaderList, type ReaderName } from "./ReaderList";
import { ThreadNotice } from "./ThreadNotice";

const at = (day: string, time: string) =>
  new Date(`${day}T${time}:00+01:00`).toISOString();
const day = today();
const yesterday = addDays(day, -1);
const message = (
  id: string,
  sentAt: string,
  extra: Partial<ThreadMessage> = {},
): ThreadMessage => ({
  id,
  body: `Bericht ${id}`,
  sentAt,
  own: false,
  name: "Petra Jansen",
  ...extra,
});

describe("MessageThread", () => {
  it("groups per day, the oldest first, with Gisteren and Vandaag", () => {
    renderUi(
      <MessageThread
        space="chat"
        messages={[
          message("m1", at("2027-03-01", "09:00")),
          message("m2", at(yesterday, "10:00")),
          message("m3", at(day, "11:00")),
        ]}
        lastReadAt={null}
        fieldLabel="Bericht aan iedereen in de chat"
      />,
    );
    const days = document.querySelectorAll("[data-thread-day]");
    expect(days).toHaveLength(3);
    expect(days[1]!.textContent).toContain("Gisteren");
    expect(days[2]!.textContent).toContain("Vandaag");
    // The newest at the bottom.
    expect(
      [...document.querySelectorAll("[data-message]")].map((m) =>
        m.textContent?.includes("Bericht m3"),
      ),
    ).toEqual([false, false, true]);
  });

  it("draws the line N nieuw at the first message of someone else after lastReadAt", () => {
    const messages = [
      message("m1", at(day, "09:00")),
      message("m2", at(day, "10:00"), { own: true }),
      message("m3", at(day, "11:00")),
    ];
    renderUi(
      <MessageThread
        space="chat"
        messages={messages}
        lastReadAt={at(day, "10:30")}
        fieldLabel="Veld"
      />,
    );
    const line = document.querySelector("[data-unread-line]")!;
    expect(line.textContent).toBe("1 nieuw");
    expect(line.nextElementSibling?.textContent).toContain("Bericht m3");
    expect(firstUnread(messages, null)).toBe("m1");
    expect(firstUnread(messages, at(day, "12:00"))).toBeNull();
    expect(groupPerDay(messages)).toHaveLength(1);
  });

  it("stands two quick messages of one sender together under one name, in the chat", () => {
    const messages = [
      message("m1", at(day, "09:00"), { name: "Sven" }),
      message("m2", at(day, "09:02"), { name: "Sven" }),
      message("m3", at(day, "09:30"), { name: "Sven" }),
    ];
    expect(follows(messages[0], messages[1]!)).toBe(true);
    expect(follows(messages[1], messages[2]!)).toBe(false);
    expect(follows(messages[0], { ...messages[1]!, own: true })).toBe(false);
    renderUi(<MessageThread space="chat" layout="chat" messages={messages} lastReadAt={at(day, "23:59")} fieldLabel="Veld" />);
    const items = document.querySelectorAll("[data-message]");
    expect(items[1]!.hasAttribute("data-follows")).toBe(true);
    expect(items[2]!.hasAttribute("data-follows")).toBe(false);
  });

  it("shows the role only when it is given, and the company of another company", () => {
    renderUi(
      <MessageThread
        space="chat"
        messages={[
          message("m1", at(day, "09:00"), { role: "project_lead" }),
          message("m2", at(day, "09:05"), { name: "Sven" }),
          message("m3", at(day, "09:06"), { name: "Ruud", orgName: "Crew BV" }),
        ]}
        lastReadAt={at(day, "23:59")}
        fieldLabel="Veld"
      />,
    );
    expect(screen.getByText(/Petra Jansen · Projectleider/)).toBeTruthy();
    expect(screen.getByText(/^Sven ·/)).toBeTruthy();
    expect(screen.getByText(/Ruud, Crew BV/)).toBeTruthy();
  });

  it("has no field without onSend, and never a button to change or remove a message", () => {
    renderUi(
      <MessageThread
        space="messages"
        messages={[message("m1", at(day, "09:00"), { own: true })]}
        lastReadAt={null}
        fieldLabel="Bericht aan Petra"
        notice={
          <ThreadNotice
            rules={[]}
            closed="De relatie met Petra is beeindigd."
          />
        }
      />,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Versturen" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /wijzigen|verwijderen|bewerken/i }),
    ).toBeNull();
    expect(screen.getByText("De relatie met Petra is beeindigd.")).toBeTruthy();
  });

  it("asks for a message, refuses more than 4000 characters, and keeps the text when sending fails", async () => {
    const onSend = vi.fn(
      async () =>
        "Je bericht is niet verstuurd. Wat je typte, staat er nog. Probeer het opnieuw." as
          true | string,
    );
    const { user } = renderUi(
      <MessageThread
        space="messages"
        messages={[]}
        lastReadAt={null}
        fieldLabel="Bericht aan Petra"
        onSend={onSend}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    expect(screen.getByText("Schrijf eerst een bericht.")).toBeTruthy();
    expect(onSend).not.toHaveBeenCalled();
    const field = screen.getByLabelText("Bericht aan Petra");
    await user.click(field);
    await user.paste("a".repeat(4001));
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    expect(screen.getByText(/langer dan 4000 tekens/)).toBeTruthy();
    expect(screen.getByText(/Nog 0 tekens/)).toBeTruthy();
    await user.clear(field);
    await user.type(field, "Waar parkeren we?");
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    expect(onSend).toHaveBeenCalledWith("Waar parkeren we?");
    expect(await screen.findByText(/Wat je typte, staat er nog/)).toBeTruthy();
    expect((field as HTMLTextAreaElement).value).toBe("Waar parkeren we?");
  });

  it("empties the field once it is sent, and shows the empty line", async () => {
    const onSend = vi.fn(async () => true as const);
    const { user } = renderUi(
      <MessageThread
        space="chat"
        messages={[]}
        lastReadAt={null}
        fieldLabel="Bericht aan iedereen in de chat"
        empty="Nog geen berichten."
        onSend={onSend}
      />,
    );
    expect(screen.getByText("Nog geen berichten.")).toBeTruthy();
    const field = screen.getByLabelText("Bericht aan iedereen in de chat");
    await user.type(field, "De poort gaat om zeven uur open");
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    expect((field as HTMLTextAreaElement).value).toBe("");
    expect(screen.getByText("Je bericht staat in de chat.")).toBeTruthy();
  });

  it("puts the rule above the messages, and sending is the primary button beside the hint that describes the field", async () => {
    const { user, container } = renderUi(
      <MessageThread
        space="chat"
        messages={[message("m1", at(day, "09:00"))]}
        lastReadAt={null}
        fieldLabel="Bericht aan iedereen in de chat"
        notice={<ThreadNotice rules={["Dit is voor praktische zaken."]} />}
        onSend={async () => "Probeer het opnieuw."}
      />,
    );
    const thread = container.querySelector("[data-thread]")!;
    const notice = thread.querySelector("[data-thread-notice]")!;
    const first = thread.querySelector("[data-thread-day]")!;
    expect(
      notice.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const send = screen.getByRole("button", { name: "Versturen" });
    expect(send).toHaveClass("bg-interactive");
    const hint = thread.querySelector("[data-thread-hint]")!;
    expect(hint.parentElement).toBe(send.parentElement!.parentElement);
    const field = screen.getByLabelText("Bericht aan iedereen in de chat");
    expect(field).toHaveAccessibleDescription(/Tekst en emoji, tot 4000 tekens/);
    // When sending fails, the field is described by the error and still by the hint.
    await user.type(field, "Hallo");
    await user.click(send);
    expect(await screen.findByText("Probeer het opnieuw.")).toBeTruthy();
    expect(field).toHaveAccessibleDescription(
      /Probeer het opnieuw\..*Tekst en emoji/,
    );
  });

  it("puts the field one gap under the messages: the point to scroll to takes its own gap back", () => {
    const { container } = renderUi(
      <MessageThread
        space="chat"
        messages={[message("m1", at(day, "09:00"))]}
        lastReadAt={null}
        fieldLabel="Bericht aan iedereen in de chat"
        onSend={async () => true}
      />,
    );
    const thread = container.querySelector("[data-thread]")!;
    expect(thread.className.split(" ")).toContain("gap-4");
    const end = thread.querySelector("[data-thread-end]")!;
    expect(end.parentElement).toBe(thread);
    expect(end.className.split(" ")).toContain("-mt-4");
    expect(end.getAttribute("aria-hidden")).toBe("true");
    expect(end.nextElementSibling?.className).toContain("sr-only");
    expect(
      end.nextElementSibling?.nextElementSibling?.hasAttribute(
        "data-thread-field",
      ),
    ).toBe(true);
  });
});

describe("ThreadNotice", () => {
  it("gives each rule the line height of running text", () => {
    renderUi(<ThreadNotice rules={["Dit is voor praktische zaken."]} />);
    const rule = screen.getByText("Dit is voor praktische zaken.");
    expect(rule.className.split(" ")).toEqual(
      expect.arrayContaining(["text-[14px]", "leading-[22px]"]),
    );
  });
});

describe("ReaderCount", () => {
  it("says the number in words; without names there is nothing to open", () => {
    renderUi(<ReaderCount count={23} projectName="Festival Noord" />);
    expect(screen.getByText("23 mensen lezen mee")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Wie leest mee" })).toBeNull();
  });

  it("opens the names grouped: the company by its name, a supplier by who brings his people", async () => {
    const { user } = renderUi(
      <ReaderCount
        count={1}
        projectName="Festival Noord"
        names={[
          { name: "Petra Jansen", group: "org", orgName: "Dijkman Events", role: "owner", profileId: "me" },
          { name: "Ruud", group: "suppliers", orgName: "Crew BV", orgId: "crew", lead: true },
        ]}
        meId="me"
      />,
    );
    expect(screen.getByText("1 persoon leest mee")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Wie leest mee" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Wie leest mee in de chat van Festival Noord")).toBeTruthy();
    expect(within(dialog).getByRole("heading", { name: "Dijkman Events" })).toBeTruthy();
    expect(within(dialog).getByText("Eigenaar · jij")).toBeTruthy();
    expect(within(dialog).getByRole("heading", { name: "Via Ruud" })).toBeTruthy();
    expect(within(dialog).queryByText("Medewerkers")).toBeNull();
  });

  it("opens the names with a text button in the line", () => {
    renderUi(<ReaderCount count={2} projectName="Festival Noord" names={[{ name: "Petra Jansen", group: "org" }]} />);
    const open = screen.getByRole("button", { name: "Wie leest mee" });
    expect(open.className.split(" ")).toEqual(expect.arrayContaining(["text-[13px]", "leading-5", "font-medium", "text-interactive"]));
    // A link in the line, not a ghost button with padding of its own.
    expect(open.className).not.toMatch(/\bpx-|\bh-8\b|\bh-9\b/);
  });
});

describe("ReaderList", () => {
  const names: ReaderName[] = [
    { profileId: "me", name: "Ilse Verhoef", group: "org", orgName: "Dijkman Events", role: "owner", lead: true },
    { profileId: "p2", name: "Jeroen Kok", group: "org", orgName: "Dijkman Events", role: "project_lead", lead: true },
    { profileId: "p3", name: "Sven de Vries", group: "workers", role: "Podiumbouwer", lead: false },
    { profileId: "p4", name: "Kim Bos", group: "employees", role: "Runner", lead: false },
    { profileId: "p5", name: "Lotte Smit", group: "suppliers", orgName: "Smit Crew", orgId: "o1", role: null, lead: true },
    { profileId: "p6", name: "Anna Bakker", group: "suppliers", orgName: "Smit Crew", orgId: "o1", role: "Podiumbouwer", lead: false },
    { profileId: "p7", name: "Tom de Wit", group: "suppliers", orgName: "Smit Crew", orgId: "o1", role: null, lead: false },
  ];

  it("groups the company, zzp'ers, employees and per supplier who brings his people, with the roles", () => {
    renderUi(<ReaderList names={names} meId="me" />);
    const headings = screen.getAllByRole("heading").map((h) => h.textContent);
    expect(headings).toEqual(["Dijkman Events", "Zzp'ers", "Medewerkers", "Via Lotte Smit"]);
    expect(screen.getByText("Eigenaar · jij")).toBeTruthy();
    expect(screen.getByText("Projectleider")).toBeTruthy();
    expect(screen.getByText("Runner")).toBeTruthy();
    expect(screen.getByText("en nog 2 mensen")).toBeTruthy();
    expect(screen.queryByText("Anna Bakker")).toBeNull();
  });

  it("shows the crew of a supplier with Toon, and hides it with Verberg", async () => {
    const { user } = renderUi(<ReaderList names={names} meId="me" />);
    await user.click(screen.getByRole("button", { name: "Toon" }));
    expect(screen.getByText("Anna Bakker")).toBeTruthy();
    expect(screen.getByText("Tom de Wit")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Verberg" }));
    expect(screen.queryByText("Anna Bakker")).toBeNull();
  });
});
