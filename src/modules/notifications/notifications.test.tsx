// G3 Meldingen, the bell and H5 Meldingsvoorkeuren (step 3.3, ARCHITECTUUR 3.84), inside the shell of the app,
// with a pretend Supabase. Today is Thursday 24 December 2026 in these tests.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { groupByDay, type NotificationFeed, type NotificationItem, sentenceOf, targetOf } from "~/modules/notifications/notifications";
import NotificationsPage from "~/modules/notifications/pages/NotificationsPage";
import NotificationSettingsPage from "~/modules/settings/pages/NotificationSettingsPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "mark@dewitlicht.nl" };

const item = (over: Partial<NotificationItem>): NotificationItem => ({
  id: "n1",
  kind: "job_invited",
  group: "booking",
  createdAt: "2026-12-24T09:15:00+01:00",
  read: false,
  deadline: false,
  ok: true,
  vars: {
    orgName: "Stagelight BV",
    projectName: "Festival",
    name: "Stagelight BV",
  },
  target: { side: "worker", bookingId: "b1", projectId: "p1" },
  ...over,
});

const week: NotificationItem[] = [
  item({}),
  item({
    id: "n2",
    kind: "deadline_certificate",
    group: "deadline",
    deadline: true,
    vars: { certificate: "VCA", date: "2027-01-07" },
    target: { side: "worker" },
  }),
  item({
    id: "n3",
    kind: "job_cancelled",
    ok: false,
    vars: {},
    target: {},
    createdAt: "2026-12-23T17:00:00+01:00",
  }),
  item({
    id: "n4",
    kind: "inquiry_closed",
    group: "inquiry",
    read: true,
    vars: { orgName: "Expo Events" },
    target: { side: "worker", inquiryId: "i1" },
    createdAt: "2026-12-18T10:00:00+01:00",
  }),
];

const feed = (items: NotificationItem[], over: Partial<NotificationFeed> = {}): NotificationFeed => ({
  items,
  more: false,
  unread: items.filter((i) => !i.read).length,
  otherOrgs: [],
  ...over,
});

function open(path: string, rpc: Record<string, unknown>, member = membership("z1", "Mark de Wit Licht", "sole_trader")) {
  const fake = fakeSupabase({
    user,
    tables: { org_members: [member] },
    rpc: {
      admin_step: "none",
      signing_waiting: 0,
      notification_count: { unread: 2, otherOrgs: [] },
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/meldingen", Component: NotificationsPage },
          {
            path: "/instellingen/meldingen",
            Component: NotificationSettingsPage,
          },
          { path: "*", Component: () => <p>Elders</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-24T10:00:00+01:00"));
});

afterEach(() => {
  vi.useRealTimers();
  setSupabaseForTest(null);
  resetSessionForTest();
});

describe("G3 Meldingen (3.3)", () => {
  it("someone who did not log in for a week sees what happened per day, and each line leads to the right place", async () => {
    const { calls } = open("/meldingen", { notification_feed: feed(week) });
    const invited = await screen.findByRole("link", {
      name: /Stagelight BV nodigt je uit voor Festival/,
    });
    expect(invited.getAttribute("href")).toBe("/klussen/b1");
    expect(screen.getByRole("link", { name: /VCA verloopt op 07-01-2027/ }).getAttribute("href")).toBe("/paspoort");
    expect(screen.getByRole("link", { name: /De uitvraag van Expo Events is gesloten/ }).getAttribute("href")).toBe("/mijn-uitvragen/i1");
    // Per day, newest first.
    const days = [...document.querySelectorAll("[data-day] h2")].map((h) => h.textContent);
    expect(days).toEqual(["Vandaag", "Gisteren", "Vr 18 dec"]);
    // A deadline has its own sign, said in words to a screen reader.
    expect(screen.getByText("Termijn:", { exact: false })).toBeTruthy();
    expect(calls.find((c) => c.name === "notification_feed")!.args).toEqual({
      p_org: "z1",
      p_before: null,
      p_unread: false,
      p_limit: 50,
    });
  });

  it("a line he may no longer see says so, with no name and no link", async () => {
    open("/meldingen", { notification_feed: feed(week) });
    const gone = await screen.findByText("Dit bestaat niet meer, of je kunt er niet meer bij.");
    expect(gone.closest("a")).toBeNull();
    expect(gone.closest("li")!.textContent).not.toMatch(/Festival|Stagelight/);
  });

  it("opening a line marks it read; Alles gelezen marks all", async () => {
    const { calls, user: u } = open("/meldingen", {
      notification_feed: feed(week),
      mark_notifications_read: 1,
    });
    await u.click(await screen.findByRole("link", { name: /nodigt je uit/ }));
    await waitFor(() => expect(calls.some((c) => c.name === "mark_notifications_read")).toBe(true));
    expect(calls.find((c) => c.name === "mark_notifications_read")!.args).toEqual({ p_org: "z1", p_id: "n1" });
  });

  it("Alles gelezen asks for all of this company", async () => {
    const { calls, user: u } = open("/meldingen", {
      notification_feed: feed(week),
      mark_notifications_read: 2,
    });
    await u.click((await screen.findAllByRole("button", { name: "Alles gelezen" }))[0]!);
    await waitFor(() => expect(calls.filter((c) => c.name === "mark_notifications_read").map((c) => c.args)).toContainEqual({ p_org: "z1", p_id: null }));
  });

  it("the filter Ongelezen asks only for the unread", async () => {
    const { calls, user: u } = open("/meldingen", {
      notification_feed: (args: { p_unread: boolean }) => feed(args.p_unread ? [week[0]!] : week),
    });
    await screen.findByText("Vr 18 dec");
    await u.click(screen.getByRole("tab", { name: /Ongelezen/ }));
    await waitFor(() => expect(calls.some((c) => c.name === "notification_feed" && (c.args as { p_unread: boolean }).p_unread)).toBe(true));
    await waitFor(() => expect(screen.queryByText("Vr 18 dec")).toBeNull());
  });

  it("empty: Geen meldingen. And the line about the other company", async () => {
    open("/meldingen", {
      notification_feed: feed([], {
        otherOrgs: [{ orgId: "a", orgName: "Stagelight BV" }],
      }),
    });
    expect(await screen.findByText("Geen meldingen.")).toBeTruthy();
    expect(screen.getByText("Bij Stagelight BV zijn er ook nieuwe meldingen.")).toBeTruthy();
    // Next to the tabs from 640 pixels, under the list on a phone: CSS shows one of the two.
    const settings = screen.getAllByRole("link", {
      name: "Kies wat je per mail krijgt",
    });
    expect(settings.length).toBeGreaterThan(0);
    for (const link of settings) expect(link.getAttribute("href")).toBe("/instellingen/meldingen");
  });

  it("older notifications load with Oudere meldingen, from the last moment", async () => {
    const { calls, user: u } = open("/meldingen", {
      notification_feed: (args: { p_before: string | null }) => (args.p_before ? feed([week[3]!]) : feed(week.slice(0, 3), { more: true })),
    });
    await u.click(await screen.findByRole("button", { name: "Oudere meldingen" }));
    expect(await screen.findByText(/De uitvraag van Expo Events/)).toBeTruthy();
    expect(calls.filter((c) => c.name === "notification_feed").map((c) => (c.args as { p_before: string | null }).p_before)).toContain(week[2]!.createdAt);
  });
});

describe("the bell (3.3)", () => {
  it("shows the number of unread, and opens a panel with the last ten and the way to G3", async () => {
    const { calls, user: u } = open("/elders", {
      notification_feed: feed(week),
    });
    const bell = await screen.findByRole("button", {
      name: "2 ongelezen meldingen",
    });
    expect(bell.textContent).toContain("2");
    await u.click(bell);
    const panel = await screen.findByRole("dialog", {
      name: "Meldingen",
    });
    expect(await within(panel).findByText(/nodigt je uit voor Festival/)).toBeTruthy();
    expect(calls.find((c) => c.name === "notification_feed")!.args).toEqual({
      p_org: "z1",
      p_before: null,
      p_unread: false,
      p_limit: 10,
    });
    expect(within(panel).getByRole("link", { name: "Alle meldingen" }).getAttribute("href")).toBe("/meldingen");
    await u.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("the panel in E (O.39): the unread in the head, a tile per kind, Alles gelezen only with something unread, opening a line marks it read", async () => {
    const { calls, user: u } = open("/elders", { notification_feed: feed(week), mark_notifications_read: 1 });
    await u.click(await screen.findByRole("button", { name: "2 ongelezen meldingen" }));
    const panel = await screen.findByRole("dialog", { name: "Meldingen" });
    await within(panel).findByText(/nodigt je uit voor Festival/);
    expect(panel.querySelector("[data-panel-unread]")?.textContent).toBe("2 ongelezen");
    expect(within(panel).getByRole("button", { name: "Alles gelezen" })).toBeTruthy();
    const icons = [...panel.querySelectorAll("[data-notification-icon]")].map((el) => el.getAttribute("data-notification-icon"));
    expect(icons).toContain("deadline");
    expect(icons.every((icon) => icon && icon !== "undefined")).toBe(true);
    // On a phone the panel stays within the screen: 12 from each side.
    expect(panel.className).toContain("inset-x-3");
    expect(panel.className).toContain("sm:w-[360px]");
    await u.click(within(panel).getByRole("link", { name: /nodigt je uit/ }));
    await waitFor(() => expect(calls.find((c) => c.name === "mark_notifications_read")?.args).toEqual({ p_org: "z1", p_id: "n1" }));
  });

  it("with nothing unread the head says Alles gelezen and there is no button for it", async () => {
    open("/elders", { notification_count: { unread: 0, otherOrgs: [] }, notification_feed: feed([]) });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Meldingen, niets ongelezen" }));
    const panel = await screen.findByRole("dialog", { name: "Meldingen" });
    expect(panel.querySelector("[data-panel-unread]")?.textContent).toBe("Alles gelezen");
    expect(within(panel).queryByRole("button", { name: "Alles gelezen" })).toBeNull();
  });

  it("with nothing unread: no number, and says so", async () => {
    open("/elders", { notification_count: { unread: 0, otherOrgs: [] } });
    const bell = await screen.findByRole("button", {
      name: "Meldingen, niets ongelezen",
    });
    expect(bell.querySelector("[data-bell-count]")).toBeNull();
  });

  it("Meldingen is behind the bell, not in the menu (O.38)", async () => {
    open("/elders", {});
    const nav = await screen.findByRole("navigation", { name: "Menu" });
    expect(within(nav).queryByRole("link", { name: /^Meldingen/ })).toBeNull();
  });
});

describe("H5 Meldingsvoorkeuren (3.3)", () => {
  it("someone with too much mail turns a group off in two taps, and keeps the deadlines", async () => {
    const { calls, user: u } = open("/instellingen/meldingen", {
      my_mail_preferences: {
        booking: true,
        dossier: true,
        network: true,
        inquiry: true,
        account: true,
      },
      set_mail_preference: true,
    });
    const klus = await screen.findByRole("switch", { name: "Klus" });
    expect(klus.getAttribute("aria-checked")).toBe("true");
    await u.click(klus);
    await waitFor(() => expect(calls.find((c) => c.name === "set_mail_preference")?.args).toEqual({ p_group: "booking", p_by_email: false }));
    expect(await screen.findByText("Opgeslagen")).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Klus" }).getAttribute("aria-checked")).toBe("false");
    // Termijnen and Verzoeken om te tekenen have no switch: they always come, with the reason.
    expect(screen.queryByRole("switch", { name: "Termijnen" })).toBeNull();
    expect(screen.getByText("Termijnen")).toBeTruthy();
    expect(screen.getAllByText("Altijd per mail")).toHaveLength(2);
    expect(screen.getByText("Een ander wacht op je handtekening.")).toBeTruthy();
    expect(screen.getByText("Deze keuzes gelden voor jou, bij elke onderneming waarvoor je werkt.")).toBeTruthy();
  });

  it("a save that fails turns the switch back and says so", async () => {
    open("/instellingen/meldingen", {
      my_mail_preferences: {
        booking: true,
        dossier: true,
        network: true,
        inquiry: true,
        account: true,
      },
      set_mail_preference: new Error("nope"),
    });
    const user2 = userEvent.setup();
    const network = await screen.findByRole("switch", {
      name: "Netwerk en afspraken",
    });
    await user2.click(network);
    await waitFor(() => expect(screen.getByRole("switch", { name: "Netwerk en afspraken" }).getAttribute("aria-checked")).toBe("true"));
    expect(screen.getByText("Dit kon niet worden geladen")).toBeTruthy();
  });

  it("Planning has its switch with a line; Crew leveren only when the database gives it (P.12)", async () => {
    open("/instellingen/meldingen", {
      my_mail_preferences: {
        booking: true,
        dossier: true,
        network: true,
        inquiry: true,
        account: true,
        planning: true,
        messages: true,
      },
    });
    expect(await screen.findByRole("switch", { name: "Planning" })).toBeTruthy();
    expect(screen.getByText(/afspraken met crew-leveranciers en de terugblik na een klus/)).toBeTruthy();
    expect(screen.queryByRole("switch", { name: "Crew leveren" })).toBeNull();
    cleanup();
    open("/instellingen/meldingen", {
      my_mail_preferences: {
        booking: true,
        dossier: true,
        network: true,
        inquiry: true,
        account: true,
        planning: true,
        messages: true,
        crew: false,
      },
    });
    const crew = await screen.findByRole("switch", { name: "Crew leveren" });
    expect(crew.getAttribute("aria-checked")).toBe("false");
  });
});

describe("the sentences and the places (3.3)", () => {
  const name = (key: string) =>
    (
      ({
        "common.role.planner": "Planner",
        "common.country.de": "Duitsland",
        "notifications.unnamedInquiry": "je uitvraag",
      }) as Record<string, string>
    )[key] ?? key;

  it("a role, a country and an inquiry without a name get their words", () => {
    expect(
      sentenceOf(
        item({
          kind: "member_role_changed",
          vars: { role: "planner", orgName: "A" },
        }),
        name as never,
      ).values.role,
    ).toBe("planner");
    expect(
      sentenceOf(
        item({
          kind: "deadline_abroad",
          vars: { countryCode: "DE", date: "2027-01-07" },
        }),
        name as never,
      ).values,
    ).toMatchObject({ country: "Duitsland", date: "07-01-2027" });
    expect(sentenceOf(item({ kind: "inquiry_answered", vars: { name: "Mark" } }), name as never).values.inquiryName).toBe("je uitvraag");
  });

  it("a proposal on a job reads otherwise than one for a standing agreement", () => {
    expect(sentenceOf(item({ kind: "terms_proposed" }), name as never).key).toBe("notification.booking.proposal");
    expect(
      sentenceOf(
        item({
          kind: "terms_proposed",
          target: { side: "worker", connectionId: "c1" },
        }),
        name as never,
      ).key,
    ).toBe("notification.terms.proposed");
  });

  it("an unknown kind or one that is gone gives the line that it is gone", () => {
    expect(sentenceOf(item({ kind: "something_new" }), name as never).key).toBe("notifications.gone");
    expect(targetOf(item({ ok: false }))).toBeNull();
  });

  it("a terugblik to give or to read opens /terugblik/:id on both sides, never with what was chosen (J9, P.16)", () => {
    for (const kind of ["review_ask", "review_readable"]) {
      for (const side of ["worker", "hiring"] as const) {
        expect(targetOf(item({ kind, group: "planning", target: { side, bookingId: "b1", review: true } }))).toBe("/terugblik/b1");
      }
    }
    expect(sentenceOf(item({ kind: "review_ask" }), name as never).key).toBe("notification.review.ask");
    expect(sentenceOf(item({ kind: "review_readable" }), name as never).key).toBe("notification.review.readable");
  });

  it("each side lands on its own page", () => {
    expect(
      targetOf(
        item({
          kind: "job_accepted",
          target: { side: "hiring", bookingId: "b1", projectId: "p1" },
        }),
      ),
    ).toBe("/projecten/p1/team?persoon=b1");
    expect(
      targetOf(
        item({
          kind: "connection_accepted",
          target: { side: "hiring", connectionId: "c1" },
        }),
      ),
    ).toBe("/netwerk/c1");
    expect(
      targetOf(
        item({
          kind: "connection_accepted",
          target: { side: "worker", connectionId: "c1" },
        }),
      ),
    ).toBe("/opdrachtgevers/c1");
    expect(
      targetOf(
        item({
          kind: "inquiry_answered",
          target: { side: "hiring", inquiryId: "i1" },
        }),
      ),
    ).toBe("/uitvragen/i1");
    expect(
      targetOf(
        item({
          kind: "signature_requested",
          target: { side: "signer", documentId: "d1" },
        }),
      ),
    ).toBe("/ondertekenen/document/d1");
    expect(
      targetOf(
        item({
          kind: "document_signed",
          target: { side: "hiring", documentId: "d1", projectId: "p1" },
        }),
      ),
    ).toBe("/projecten/p1/dossiers#documenten");
    expect(
      targetOf(
        item({
          kind: "dossier_withdrawn",
          target: { side: "hiring", bookingId: "b1", dossierId: "ds1" },
        }),
      ),
    ).toBe("/dossiers/ds1");
    expect(
      targetOf(
        item({
          kind: "deadline_abroad_other",
          target: { side: "hiring", bookingId: "b1", projectId: "p1" },
        }),
      ),
    ).toBe("/projecten/p1/dossiers#buitenland");
    expect(targetOf(item({ kind: "export_ready", target: {} }))).toBe("/dossiers?export=ready");
    // A crew supplier (J10): the company to Mijn leveranciers, the supplier to Mijn opdrachtgevers.
    expect(
      targetOf(
        item({
          kind: "supplier_confirmed",
          group: "planning",
          target: { side: "hiring", supplierConnectionId: "sc1" },
        }),
      ),
    ).toBe("/netwerk/afspraken");
    expect(
      targetOf(
        item({
          kind: "supplier_added",
          group: "crew",
          target: { side: "supplier", supplierConnectionId: "sc1" },
        }),
      ),
    ).toBe("/netwerk/afspraken?tab=opdrachtgevers");
    expect(
      targetOf(
        item({
          kind: "supplier_proposed",
          group: "crew",
          target: {
            side: "supplier",
            supplierConnectionId: "sc1",
            agreementId: "ag1",
          },
        }),
      ),
    ).toBe("/netwerk/afspraken?tab=opdrachtgevers&afspraak=ag1");
    expect(
      targetOf(
        item({
          kind: "supplier_ending",
          group: "planning",
          target: {
            side: "hiring",
            supplierConnectionId: "sc1",
            agreementId: "ag1",
          },
        }),
      ),
    ).toBe("/netwerk/afspraken?afspraak=ag1");
  });

  it("a notification about a crew agreement names the business and the day, never a price", () => {
    const ending = sentenceOf(
      item({
        kind: "supplier_ending",
        group: "planning",
        vars: { orgName: "Crew C", date: "2027-01-24" },
        target: { side: "hiring", supplierConnectionId: "sc1" },
      }),
      name as never,
    );
    expect(ending).toEqual({
      key: "notification.supplier.ending",
      values: {
        orgName: "Crew C",
        date: "24-01-2027",
        inquiryName: "je uitvraag",
      },
    });
    for (const kind of ["supplier_added", "supplier_accepted", "supplier_proposed", "supplier_countered", "supplier_confirmed"]) {
      expect(sentenceOf(item({ kind, vars: { orgName: "Crew C" } }), name as never).key).toBe(`notification.${kind.replace("_", ".")}`);
    }
  });

  it("planning and crew requests (P.13a): every kind has its sentence, never a price, and lands on its page", () => {
    const kinds = [
      "shift_planned",
      "shift_changed",
      "shift_removed",
      "planning_confirmed",
      "shift_change_proposed",
      "shift_proposal_to_worker",
      "shift_proposal_accepted",
      "shift_proposal_declined",
      "shift_added",
      "shift_signed_off",
      "shift_signed_off_crew",
      "shift_proposal",
      "shift_times_declined",
      "shift_no_answer",
      "staff_slots_opened",
      "crew_request_names",
      "crew_request_new_name",
      "crew_request_unfilled",
      "crew_request_declined",
      "crew_request_received",
      "crew_request_shift_changed",
      "crew_request_cancelled",
      "crew_request_slot_cancelled",
    ];
    for (const kind of kinds)
      expect(
        sentenceOf(
          item({
            kind,
            group: "planning",
            vars: { orgName: "Crew C", projectName: "Festival" },
          }),
          name as never,
        ).key,
      ).not.toBe("notifications.gone");
    expect(sentenceOf(item({ kind: "shift_signed_off", vars: { name: "Jan", count: "3" } }), name as never).values.count).toBe(3);
    expect(sentenceOf(item({ kind: "shift_signed_off_crew", vars: { name: "Jan" } }), name as never).values.count).toBe(1);
    expect(
      targetOf(
        item({
          kind: "crew_request_received",
          group: "crew",
          target: { side: "supplier", crewRequestId: "q1" },
        }),
      ),
    ).toBe("/aanvragen/q1");
    expect(
      targetOf(
        item({
          kind: "crew_request_names",
          group: "planning",
          target: { side: "hiring", projectId: "p1", tab: "team" },
        }),
      ),
    ).toBe("/projecten/p1/uitvragen");
    // A change on a shift of crew is about who comes: that stays in Inplannen.
    expect(
      targetOf(
        item({
          kind: "crew_request_shift_changed",
          group: "planning",
          target: { side: "hiring", projectId: "p1", tab: "team" },
        }),
      ),
    ).toBe("/projecten/p1/team");
    expect(
      targetOf(
        item({
          kind: "shift_planned",
          group: "planning",
          target: { side: "member", date: "2027-01-05" },
        }),
      ),
    ).toBe("/agenda");
    expect(
      targetOf(
        item({
          kind: "shift_added",
          group: "planning",
          target: { side: "worker", bookingId: "b1" },
        }),
      ),
    ).toBe("/klussen/b1");
  });

  it("a zzp'er of the supplier who says no to some shifts (P.13b): its own sentence, to the request, never a price", async () => {
    const crewItems = [
      item({
        id: "c1",
        kind: "crew_job_shifts_declined",
        group: "crew",
        vars: { name: "Jan Smit", projectName: "Festival" },
        target: { side: "supplier", crewRequestId: "q1" },
      }),
      item({
        id: "c2",
        kind: "job_declined",
        group: "crew",
        vars: { name: "Jan Smit", projectName: "Festival" },
        target: { side: "supplier", crewRequestId: "q1" },
      }),
    ];
    open("/meldingen", { notification_feed: feed(crewItems) });
    const line = await screen.findByRole("link", {
      name: /Jan Smit doet niet alle shifts op Festival\. Die plekken zijn open/,
    });
    expect(line.getAttribute("href")).toBe("/aanvragen/q1");
    expect(line.textContent).not.toMatch(/€|\d+,\d{2}/);
    for (const kind of ["job_accepted", "job_declined", "job_withdrew"]) {
      expect(
        targetOf(
          item({
            kind,
            group: "crew",
            target: { side: "supplier", crewRequestId: "q1" },
          }),
        ),
      ).toBe("/aanvragen/q1");
    }
  });

  it("the inquiry of a project (U.3): its own sentences, to Uitvragen or Inplannen, the zzp'er to his inquiry", () => {
    const kinds = [
      "ask_received",
      "ask_answered",
      "ask_not_this_time",
      "ask_closed",
      "ask_shift_changed",
      "ask_shift_removed",
      "ask_lapsed",
      "ask_lapsing",
      "ask_changed",
      "ask_removed",
      "ask_terms_accepted",
      "ask_terms_declined",
      "crew_request_name_returned",
      "crew_request_closed",
    ];
    for (const kind of kinds) {
      const sentence = sentenceOf(
        item({ kind, group: "inquiry", vars: { orgName: "Bedrijf A", projectName: "Zomerfestival", name: "Jan", date: "2027-03-03" } }),
        name as never,
      );
      expect(sentence.key).not.toBe("notifications.gone");
      expect(sentence.key).toMatch(/^notification\.ask\./);
    }
    expect(targetOf(item({ kind: "ask_answered", group: "inquiry", target: { side: "hiring", projectId: "p1", tab: "ask" } }))).toBe("/projecten/p1/uitvragen");
    expect(targetOf(item({ kind: "ask_lapsing", group: "inquiry", target: { side: "hiring", projectId: "p1", tab: "team" } }))).toBe("/projecten/p1/team");
    expect(targetOf(item({ kind: "ask_shift_changed", group: "inquiry", target: { side: "worker", inquiryId: "i1" } }))).toBe("/mijn-uitvragen/i1");
    expect(targetOf(item({ kind: "crew_request_name_returned", group: "crew", target: { side: "supplier", crewRequestId: "q1" } }))).toBe("/aanvragen/q1"); // U.9: a changed inquiry to his inquiry; taken out of it, a line without a link.
    expect(targetOf(item({ kind: "ask_changed", group: "inquiry", target: { side: "worker", inquiryId: "i1" } }))).toBe("/mijn-uitvragen/i1");
    expect(targetOf(item({ kind: "ask_removed", group: "inquiry", target: { side: "worker" } }))).toBeNull();
  });

  it("groups per day, newest first", () => {
    expect(groupByDay(week).map((g) => [g.day, g.items.length])).toEqual([
      ["2026-12-24", 2],
      ["2026-12-23", 1],
      ["2026-12-18", 1],
    ]);
  });
});

describe("the tile per kind (O.39)", () => {
  it("has an icon for every one of the ten groups", async () => {
    const { groupIcons } = await import("~/modules/notifications/components/NotificationRow");
    const groups = ["booking", "dossier", "network", "inquiry", "planning", "messages", "crew", "account", "deadline", "signing"];
    expect(Object.keys(groupIcons).sort()).toEqual([...groups].sort());
    for (const group of groups) expect(groupIcons[group as keyof typeof groupIcons]).toBeTruthy();
  });
});
