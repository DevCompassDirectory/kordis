// J8 Berichten and the chat of a project (step P.14), inside the shell of the app, with a pretend Supabase and pretend
// functions. Who may read, write and see the names is checked in the database (N350 to N389, N677 to N692); here the
// pages show only what the functions give.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { href } from "~/core/routing/paths";
import {
  type NotificationItem,
  sentenceOf,
  targetOf,
} from "~/modules/notifications/notifications";
import ConversationPage from "~/modules/messages/pages/ConversationPage";
import MessagesIndex from "~/modules/messages/pages/MessagesIndex";
import MessagesPage from "~/modules/messages/pages/MessagesPage";
import { ProjectChat } from "~/modules/messages";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const item = (
  kind: string,
  id: string,
  extra: Record<string, unknown> = {},
) => ({
  kind,
  id,
  projectId: null,
  projectName: null,
  name: "",
  otherProfileId: null,
  otherOrgId: null,
  lastBody: "Tot morgen",
  lastMine: false,
  lastAt: "2027-03-01T09:00:00Z",
  unread: 0,
  muted: false,
  closed: null,
  ...extra,
});

const list = [
  item("project", "c1", {
    projectId: "p1",
    projectName: "Festival Noord",
    name: "Festival Noord",
    unread: 2,
  }),
  item("job", "b1", {
    projectId: "p1",
    projectName: "Festival Noord",
    name: "Sven de Vries",
    jobState: "accepted",
    lastMine: true,
    lastBody: "Ik kom om acht uur",
  }),
  item("connection", "c2", { name: "Anna Bakker", otherProfileId: "w2" }),
  item("supplier", "c3", { name: "Crew BV", otherOrgId: "o3", muted: true }),
];

const conversation = (extra: Record<string, unknown> = {}) => ({
  id: "c1",
  kind: "project",
  projectId: "p1",
  projectName: "Festival Noord",
  name: "Festival Noord",
  side: null,
  orgName: "Podium Noord",
  closed: null,
  canWrite: true,
  muted: false,
  readUntil: "2027-03-01T08:30:00Z",
  readerCount: 23,
  readers: null,
  messages: [
    {
      id: "m1",
      body: "De poort gaat om zeven uur open",
      createdAt: "2027-03-01T08:00:00Z",
      mine: false,
      senderName: "Petra Jansen",
      senderRole: null,
      senderOrgName: null,
    },
    {
      id: "m2",
      body: "Parkeren bij P3",
      createdAt: "2027-03-01T09:00:00Z",
      mine: false,
      senderName: "Petra Jansen",
      senderRole: null,
      senderOrgName: null,
    },
  ],
  ...extra,
});

function functions(
  answer: (name: string, body: Record<string, unknown>) => unknown,
) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      calls.push({ name, body });
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  return calls;
}

function open(
  path: string,
  {
    role = "planner",
    zzp = false,
    realtime = false,
    rpc = {} as Record<string, unknown>,
    tables = {} as Record<string, Array<Record<string, unknown>>>,
  } = {},
) {
  // A zzp'er works as his own business (sole_trader), not as a member of the company.
  const org = zzp ? "z" : "a";
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    realtime,
    tables: {
      org_members: [
        zzp
          ? membership("z", "Sven Rigging", "sole_trader", "owner")
          : membership("a", "Podium Noord", "company", role),
      ],
      organizations: [{ id: org, free_dossiers_used: 0 }],
      org_entitlements: [
        {
          org_id: org,
          module_key: "core",
          is_active: true,
          source: "pilot",
          valid_until: "2099-12-31",
        },
      ],
      conversations: [{ id: "c1", kind: "project", project_id: "p1" }],
      ...tables,
    },
    rpc: {
      admin_step: "none",
      my_conversations: list,
      my_conversations_unread: [
        zzp
          ? { orgId: "z", orgName: "Sven Rigging", count: 1 }
          : { orgId: "a", orgName: "Podium Noord", count: 1 },
      ],
      mark_conversation_read: "ok",
      conversation_messages_for: conversation(),
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            path: "/berichten",
            Component: MessagesPage,
            children: [
              { index: true, Component: MessagesIndex },
              { path: ":soort/:id", Component: ConversationPage },
            ],
          },
          {
            path: "/projecten/:id/chat",
            Component: () => <ProjectChat projectId="p1" />,
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const listEl = () =>
  document.querySelector("[data-conversation-list]") as HTMLElement;

describe("J8 Berichten", () => {
  it("every conversation in one list, with the name, the last line, Jij and the unread", async () => {
    open("/berichten");
    expect(await screen.findByText("Chat van Festival Noord")).toBeTruthy();
    const items = within(listEl());
    expect(items.getByText("Sven de Vries bij Festival Noord")).toBeTruthy();
    expect(items.getByText("Jij: Ik kom om acht uur")).toBeTruthy();
    expect(items.getByText("2 ongelezen")).toBeTruthy();
    expect(items.getByText("Stil")).toBeTruthy();
    expect(
      items
        .getByRole("link", { name: /Chat van Festival Noord/ })
        .getAttribute("href"),
    ).toBe("/berichten/project/p1");
    expect(
      items
        .getByRole("link", { name: /Sven de Vries bij/ })
        .getAttribute("href"),
    ).toBe("/berichten/klus/b1");
    expect(
      items.getByRole("link", { name: /Anna Bakker/ }).getAttribute("href"),
    ).toBe("/berichten/persoon/c2");
    expect(
      items.getByRole("link", { name: /Crew BV/ }).getAttribute("href"),
    ).toBe("/berichten/bedrijf/c3");
    expect(screen.getByText("Kies een gesprek uit de lijst")).toBeTruthy();
  });

  it("filters per soort and on unread, and searches on name or project", async () => {
    const { user } = open("/berichten");
    await screen.findByText("Chat van Festival Noord");
    // One choice in the band above the list, as Wat op je wacht on the Startpunt.
    const which = screen.getByRole("combobox", { name: "Welke gesprekken" });
    await pickOption(user, which, "Klussen");
    expect(within(listEl()).getAllByRole("link")).toHaveLength(1);
    await pickOption(user, which, "Bedrijven");
    expect(within(listEl()).getByText("Crew BV")).toBeTruthy();
    await pickOption(user, which, "Ongelezen");
    expect(within(listEl()).getAllByRole("link")).toHaveLength(1);
    await pickOption(user, which, "Alles");
    await user.type(screen.getByLabelText("Zoek op naam of project"), "anna");
    expect(within(listEl()).getAllByRole("link")).toHaveLength(1);
    await user.clear(screen.getByLabelText("Zoek op naam of project"));
    await user.type(
      screen.getByLabelText("Zoek op naam of project"),
      "niemand",
    );
    await user.click(
      await screen.findByRole("button", { name: "Alles wissen" }),
    );
    expect(within(listEl()).getAllByRole("link")).toHaveLength(4);
  });

  it("no conversations yet: the explanation", async () => {
    open("/berichten", { rpc: { my_conversations: [] } });
    expect(await screen.findByText("Nog geen gesprekken")).toBeTruthy();
  });

  it("working for two companies: the line that there is something in the other", async () => {
    open("/berichten", {
      rpc: {
        my_conversations_unread: [
          { orgId: "a", orgName: "Podium Noord", count: 1 },
          { orgId: "b", orgName: "Sven Rigging", count: 2 },
        ],
      },
    });
    expect(
      await screen.findByText(
        "Bij Sven Rigging zijn er ook ongelezen berichten.",
      ),
    ).toBeTruthy();
  });

  it("the menu has Berichten for everyone with the number of conversations with something unread", async () => {
    open("/berichten", {
      role: "employee",
      rpc: {
        my_conversations_unread: [
          { orgId: "a", orgName: "Podium Noord", count: 3 },
        ],
      },
    });
    const link = await screen.findByRole("link", { name: /^Berichten/ });
    expect(link.getAttribute("href")).toBe("/berichten");
    await waitFor(() => expect(link.textContent).toContain("3"));
    // A screen reader hears what the number counts.
    expect(
      within(link).getByText("3 gesprekken met ongelezen berichten").className,
    ).toContain("sr-only");
  });
});

describe("Een gesprek in Berichten", () => {
  it("the chat of a project for a zzp'er: the number of readers, no names and no roles, marked read", async () => {
    const { calls } = open("/berichten/project/p1", { zzp: true });
    expect(await screen.findByText("Parkeren bij P3")).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Berichten/ })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /^Projecten/ })).toBeNull();
    expect(screen.getByText("23 mensen lezen mee")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Wie leest mee" })).toBeNull();
    expect(screen.queryByText(/Zzp'ers lezen mee/)).toBeNull();
    expect(screen.queryByRole("link", { name: "Naar het project" })).toBeNull();
    expect(screen.getByText(/Voor praktische zaken/)).toBeTruthy();
    // The line at the first message after where he had read.
    expect(
      document.querySelector("[data-unread-line]")?.nextElementSibling
        ?.textContent,
    ).toContain("Parkeren bij P3");
    await waitFor(() =>
      expect(
        calls.find((c) => c.name === "mark_conversation_read")?.args,
      ).toEqual({ p_conversation: "c1", p_booking: null }),
    );
  });

  it("who manages the project: the names, the rule for the company, the role, and the way to the project", async () => {
    const managed = conversation({
      readers: [
        { profileId: "u1", name: "Petra Jansen", group: "org", orgName: null },
        {
          profileId: "w1",
          name: "Sven de Vries",
          group: "workers",
          orgName: null,
        },
      ],
      messages: [
        {
          id: "m1",
          body: "Hallo",
          createdAt: "2027-03-01T08:00:00Z",
          mine: true,
          senderName: "Petra Jansen",
          senderRole: "planner",
          senderOrgName: null,
        },
      ],
    });
    const { user } = open("/berichten/project/p1", {
      rpc: { conversation_messages_for: managed },
    });
    expect(await screen.findByText(/Petra Jansen · Planner/)).toBeTruthy();
    expect(screen.getByText(/Zzp'ers lezen mee/)).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar het project" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/chat");
    await user.click(screen.getByRole("button", { name: "Wie leest mee" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Zzp'ers")).toBeTruthy();
    expect(within(dialog).getByText("Sven de Vries")).toBeTruthy();
  });

  it("sends through post-conversation-message; when it fails, the text stays", async () => {
    let ok = false;
    const calls = functions(() =>
      ok
        ? { ok: true, data: { conversationId: "c1", messageId: "m9" } }
        : { ok: false, error: { code: "unavailable" } },
    );
    const { user } = open("/berichten/project/p1");
    const field = await screen.findByLabelText(
      "Bericht aan iedereen in de chat",
    );
    await user.type(field, "Ik ben er om zeven uur");
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    expect(
      await screen.findByText(/Je bericht is niet verstuurd/),
    ).toBeTruthy();
    expect((field as HTMLTextAreaElement).value).toBe("Ik ben er om zeven uur");
    ok = true;
    await user.click(screen.getByRole("button", { name: "Versturen" }));
    await waitFor(() => expect((field as HTMLTextAreaElement).value).toBe(""));
    expect(
      calls.filter((c) => c.name === "post-conversation-message").at(-1)?.body,
    ).toEqual({ conversationId: "c1", body: "Ik ben er om zeven uur" });
  });

  it("an archived project: readable, the line why, and no field", async () => {
    open("/berichten/project/p1", {
      rpc: {
        conversation_messages_for: conversation({
          closed: "archived",
          canWrite: false,
        }),
      },
    });
    expect(
      await screen.findByText(
        "Dit project staat in het archief. Je kunt de chat lezen, niet meer schrijven.",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Parkeren bij P3")).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: /Bericht aan/ })).toBeNull();
  });

  it("a relation that ended: readable with the line, no field", async () => {
    const ended = conversation({
      id: "c2",
      kind: "connection",
      projectId: null,
      projectName: null,
      name: "Anna Bakker",
      side: "org",
      closed: "connection_ended",
      canWrite: false,
      readers: null,
    });
    open("/berichten/persoon/c2", {
      rpc: { conversation_messages_for: ended },
    });
    expect(
      await screen.findByText(
        "De relatie met Anna Bakker is beeindigd. Je kunt dit gesprek lezen, niet meer schrijven.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Versturen" }),
    ).toBeNull();
  });

  it("with someone in the network: the rules for a zzp'er and the company, and the way to the person", async () => {
    const withAnna = conversation({
      id: "c2",
      kind: "connection",
      projectId: null,
      projectName: null,
      name: "Anna Bakker",
      side: "org",
      readers: null,
      readerCount: 3,
    });
    open("/berichten/persoon/c2", {
      rpc: { conversation_messages_for: withAnna },
      tables: {
        connections: [
          {
            id: "k2",
            hiring_org_id: "a",
            worker_profile_id: "w2",
            state: "active",
          },
        ],
      },
    });
    expect(
      await screen.findByLabelText("Bericht aan Anna Bakker"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Werkinstructies horen in de opdracht, niet in een bericht/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /Een afspraak over prijs, periode of resultaat hoort niet in een bericht/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Dit gesprek is van Podium Noord. De eigenaar en de planners lezen en schrijven mee.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/lezen mee$/)).toBeNull();
    expect(
      (
        await screen.findByRole("link", { name: "Naar Anna Bakker" })
      ).getAttribute("href"),
    ).toBe("/netwerk/k2");
  });

  it("between two companies: the rule on prices and the way to the agreements", async () => {
    const withCrew = conversation({
      id: "c3",
      kind: "supplier",
      projectId: null,
      projectName: null,
      name: "Crew BV",
      side: "hiring",
      readers: null,
    });
    open("/berichten/bedrijf/c3", {
      rpc: { conversation_messages_for: withCrew },
    });
    expect(
      await screen.findByText(
        /Die leg je vast bij Afspraken met crew-leveranciers/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Aan beide kanten lezen de eigenaar en de planners mee.",
      ),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar de afspraken met Crew BV" })
        .getAttribute("href"),
    ).toBe("/netwerk/afspraken");
  });

  it("the messages of a job: booking_messages_for and post-booking-message, as on F4", async () => {
    const calls = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user, calls: rpcCalls } = open("/berichten/klus/b1", {
      rpc: {
        booking_messages_for: [
          {
            id: "x1",
            body: "Ik kom om acht uur",
            createdAt: "2027-03-01T07:00:00Z",
            mine: false,
            senderName: "Sven de Vries",
          },
        ],
      },
      tables: {
        bookings: [
          { id: "b1", hiring_org_id: "a", project_id: "p1", state: "accepted" },
        ],
      },
    });
    const pane = await waitFor(() => {
      const el = document.querySelector("[data-conversation='job']");
      if (!el) throw new Error("no pane");
      return el as HTMLElement;
    });
    expect(within(pane).getByText("Ik kom om acht uur")).toBeTruthy();
    expect(
      within(pane).getByRole("heading", {
        name: "Sven de Vries bij Festival Noord",
      }),
    ).toBeTruthy();
    expect(
      (
        await within(pane).findByRole("link", { name: "Naar de klus" })
      ).getAttribute("href"),
    ).toBe("/projecten/p1/team?persoon=b1");
    await user.type(
      within(pane).getByLabelText("Bericht aan Sven de Vries"),
      "Prima",
    );
    await user.click(
      within(pane).getByRole("button", { name: "Versturen" }),
    );
    await waitFor(() =>
      expect(
        calls.find((c) => c.name === "post-booking-message")?.body,
      ).toEqual({ bookingId: "b1", body: "Prima" }),
    );
    expect(
      rpcCalls.find((c) => c.name === "mark_conversation_read")?.args,
    ).toEqual({ p_conversation: null, p_booking: "b1" });
  });

  it("a job of a crew request: the supplier goes to the request (J12), not to the project of the company", async () => {
    open("/berichten/klus/b1", {
      rpc: { booking_messages_for: [] },
      tables: {
        bookings: [
          {
            id: "b1",
            hiring_org_id: "a",
            project_id: "p1",
            state: "accepted",
            crew_request_id: "r1",
          },
        ],
      },
    });
    expect(
      (await screen.findByRole("link", { name: "Naar de klus" })).getAttribute(
        "href",
      ),
    ).toBe("/aanvragen/r1");
  });

  it("a job he may not read: common.error.notFound, no field", async () => {
    open("/berichten/klus/b9", { rpc: { booking_messages_for: null } });
    expect(
      await screen.findByText("Dit bestaat niet, of je kunt er niet bij."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Versturen" }),
    ).toBeNull();
  });

  it("a job opened without its line: the field has no kind as a name", async () => {
    open("/berichten/klus/b7", {
      rpc: { my_conversations: [], booking_messages_for: [] },
      tables: {
        bookings: [
          { id: "b7", hiring_org_id: "a", project_id: "p1", state: "accepted" },
        ],
      },
    });
    expect(await screen.findByLabelText("Bericht")).toBeTruthy();
    expect(screen.queryByLabelText(/Bericht aan Bij een klus/)).toBeNull();
  });

  describe("a colleague: the way to him only for the owner and the planners, and only to an employee (J6)", () => {
    const withMark = conversation({
      id: "c4",
      kind: "colleague",
      projectId: null,
      projectName: null,
      name: "Mark Visser",
      readers: null,
    });
    const setup = (role: string, colleagueRole: string) =>
      open("/berichten/persoon/c4", {
        role,
        rpc: {
          conversation_messages_for: withMark,
          my_conversations: [
            ...list,
            item("colleague", "c4", {
              name: "Mark Visser",
              otherProfileId: "u2",
            }),
          ],
        },
        tables: {
          org_members: [
            membership("a", "Podium Noord", "company", role),
            { id: "om2", org_id: "a", profile_id: "u2", role: colleagueRole },
          ],
        },
      });

    it("a planner to an employee", async () => {
      setup("planner", "employee");
      expect(
        (
          await screen.findByRole("link", { name: "Naar Mark Visser" })
        ).getAttribute("href"),
      ).toBe("/netwerk/personeel?medewerker=om2");
    });

    it("not for a project lead, and not to a planner", async () => {
      setup("project_lead", "employee");
      expect(
        await screen.findByLabelText("Bericht aan Mark Visser"),
      ).toBeTruthy();
      await new Promise((r) => setTimeout(r, 20));
      expect(
        screen.queryByRole("link", { name: "Naar Mark Visser" }),
      ).toBeNull();
      document.body.innerHTML = "";
      resetSessionForTest();
      setup("planner", "planner");
      expect(
        await screen.findByLabelText("Bericht aan Mark Visser"),
      ).toBeTruthy();
      await new Promise((r) => setTimeout(r, 20));
      expect(
        screen.queryByRole("link", { name: "Naar Mark Visser" }),
      ).toBeNull();
    });
  });

  it("a new message in the open conversation reads it again; leaving closes the channel", async () => {
    const { calls, channels, router } = open("/berichten/project/p1", {
      realtime: true,
    });
    await screen.findByText("Parkeren bij P3");
    const channel = await waitFor(() => {
      const found = channels.find((c) => c.name === "conversation-c1");
      if (!found) throw new Error("no channel");
      return found;
    });
    expect(channel.listens[0]?.filter).toMatchObject({
      table: "conversation_messages",
      filter: "conversation_id=eq.c1",
    });
    const reads = () =>
      calls.filter((c) => c.name === "conversation_messages_for").length;
    const before = reads();
    channel.listens[0]!.callback({});
    await waitFor(() => expect(reads()).toBeGreaterThan(before));
    expect(channel.removed).toBe(false);
    await router.navigate("/berichten");
    await waitFor(() => expect(channel.removed).toBe(true));
  });

  it("an open conversation has no bar over its field; Nieuw bericht stands once, in the head", async () => {
    open("/berichten/project/p1");
    await screen.findByText("Parkeren bij P3");
    expect(document.querySelector("[data-sticky-action]")).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Nieuw bericht" }),
    ).toHaveLength(1);
  });

  it("Stil zetten, for himself", async () => {
    const { user, calls } = open("/berichten/project/p1", {
      rpc: { set_conversation_muted: "ok" },
    });
    await user.click(
      await screen.findByRole("button", { name: "Stil zetten" }),
    );
    expect(
      await screen.findByText(
        /Deze chat staat stil. Je krijgt er geen meldingen/,
      ),
    ).toBeTruthy();
    expect(
      calls.find((c) => c.name === "set_conversation_muted")?.args,
    ).toEqual({ p_conversation: "c1", p_booking: null, p_muted: true });
  });

  it("a conversation he may not read: common.error.notFound", async () => {
    open("/berichten/persoon/c9", { rpc: { conversation_messages_for: null } });
    expect(
      await screen.findByText("Dit bestaat niet, of je kunt er niet bij."),
    ).toBeTruthy();
  });
});

describe("Nieuw bericht", () => {
  const contacts = {
    people: [
      {
        kind: "connection",
        withId: "w2",
        name: "Anna Bakker",
        conversationId: "c2",
      },
    ],
    companies: [
      {
        kind: "supplier",
        withId: "o3",
        name: "Crew BV",
        relation: "supplier",
        conversationId: null,
      },
    ],
    clients: [],
    colleagues: [
      {
        kind: "colleague",
        withId: "u2",
        name: "Mark Visser",
        role: "employee",
        conversationId: null,
      },
    ],
  };

  it("opens the conversation there is, without starting one", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user, router } = open("/berichten", {
      rpc: { conversation_contacts: contacts },
    });
    await user.click(
      (await screen.findAllByRole("button", { name: "Nieuw bericht" }))[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Netwerk")).toBeTruthy();
    expect(within(dialog).getByText("Crew-leveranciers")).toBeTruthy();
    expect(within(dialog).queryByText("Opdrachtgevers")).toBeNull();
    await user.click(
      within(dialog).getByRole("button", { name: "Anna Bakker" }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/berichten/persoon/c2"),
    );
    expect(calls.filter((c) => c.name === "start-conversation")).toHaveLength(
      0,
    );
  });

  it("starts one with a colleague through start-conversation, and says it when there is no relation any more", async () => {
    const calls = functions((_, body) =>
      body.kind === "supplier"
        ? { ok: false, error: { code: "conflict", reason: "no_relation" } }
        : { ok: true, data: { conversationId: "c10", created: true } },
    );
    const { user, router } = open("/berichten", {
      rpc: { conversation_contacts: contacts },
    });
    await user.click(
      (await screen.findAllByRole("button", { name: "Nieuw bericht" }))[0]!,
    );
    let dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Crew BV" }));
    expect(
      await screen.findByText(
        "Met Crew BV kun je geen gesprek beginnen. Jullie hebben geen actieve relatie meer.",
      ),
    ).toBeTruthy();
    dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Zoek op naam"), "mark");
    expect(
      within(dialog).queryByRole("button", { name: "Anna Bakker" }),
    ).toBeNull();
    await user.click(
      within(dialog).getByRole("button", { name: "Mark Visser" }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/berichten/persoon/c10"),
    );
    expect(calls.find((c) => c.body.kind === "colleague")?.body).toEqual({
      orgId: "a",
      kind: "colleague",
      withId: "u2",
    });
  });

  it("nobody to talk to yet", async () => {
    const { user } = open("/berichten", {
      rpc: {
        conversation_contacts: {
          people: [],
          companies: [],
          clients: [],
          colleagues: [],
        },
      },
    });
    await user.click(
      (await screen.findAllByRole("button", { name: "Nieuw bericht" }))[0]!,
    );
    expect(
      await within(await screen.findByRole("dialog")).findByText(
        "Er is nog niemand met wie je een gesprek kunt beginnen.",
      ),
    ).toBeTruthy();
  });
});

describe("J4 de tab Chat van het project", () => {
  it("the chat of the project: its name, the number in the head, the rule, the field, and who reads along", async () => {
    open("/projecten/p1/chat", {
      rpc: {
        conversation_messages_for: conversation({
          readerCount: 3,
          readers: [
            { profileId: "u1", name: "Petra Jansen", group: "org", orgName: "Podium Noord", orgId: "a", role: "planner", lead: true },
            { profileId: "w1", name: "Sven de Vries", group: "workers", orgName: null, orgId: null, role: "Podiumbouwer", lead: false },
            { profileId: "s1", name: "Lotte Smit", group: "suppliers", orgName: "Smit Crew", orgId: "o1", role: null, lead: true },
          ],
        }),
      },
    });
    expect(await screen.findByRole("heading", { name: "Chat van Festival Noord" })).toBeTruthy();
    expect(screen.getByText("3 lezen mee")).toBeTruthy();
    expect(screen.getByText(/^Voor praktische zaken/)).toBeTruthy();
    expect(screen.getByText("Parkeren bij P3")).toBeTruthy();
    expect(screen.getByLabelText("Bericht aan iedereen in de chat")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Stil zetten" })).toBeTruthy();
    const readers = screen.getByRole("region", { name: "Wie leest mee" });
    expect(within(readers).getByText("Planner · jij")).toBeTruthy();
    expect(within(readers).getByRole("heading", { name: "Via Lotte Smit" })).toBeTruthy();
    expect(within(readers).getByText("Podiumbouwer")).toBeTruthy();
  });

  it("a project lead without names sees the number, not the list", async () => {
    open("/projecten/p1/chat");
    expect(await screen.findByRole("heading", { name: "Chat van Festival Noord" })).toBeTruthy();
    expect(screen.getByText("23 lezen mee")).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Wie leest mee" })).toBeNull();
  });
});

describe("Meldingen over berichten (G3)", () => {
  const n = (
    kind: string,
    target: Record<string, unknown>,
    vars: Record<string, string> = {},
  ): NotificationItem => ({
    id: "n1",
    kind,
    group: "messages",
    createdAt: "2027-03-01T09:00:00Z",
    read: false,
    deadline: false,
    ok: true,
    vars,
    target: target as NotificationItem["target"],
  });

  it("the chat by its project, a person or a company by the conversation, never the text", () => {
    // The target as notification_item gives it (0086, N693): a chat_new has the project.
    expect(
      targetOf(
        n("chat_new", {
          side: "messages",
          kind: "project",
          conversationId: "c1",
          projectId: "p1",
        }),
      ),
    ).toBe("/berichten/project/p1");
    expect(
      targetOf(
        n("chat_new", {
          side: "messages",
          kind: "project",
          conversationId: "c1",
        }),
      ),
    ).toBe(href("messages"));
    expect(
      targetOf(
        n("message_new", {
          side: "messages",
          kind: "connection",
          conversationId: "c2",
        }),
      ),
    ).toBe("/berichten/persoon/c2");
    expect(
      targetOf(
        n("message_new", {
          side: "messages",
          kind: "colleague",
          conversationId: "c4",
        }),
      ),
    ).toBe("/berichten/persoon/c4");
    expect(
      targetOf(
        n("message_new", {
          side: "messages",
          kind: "supplier",
          conversationId: "c3",
        }),
      ),
    ).toBe("/berichten/bedrijf/c3");
    const name = () => "";
    expect(
      sentenceOf(n("chat_new", {}, { projectName: "Festival Noord" }), name)
        .key,
    ).toBe("notification.chat.new");
    expect(sentenceOf(n("message_new", {}, { name: "Crew BV" }), name)).toEqual(
      {
        key: "notification.message.new",
        values: { name: "Crew BV", inquiryName: "" },
      },
    );
  });
});
