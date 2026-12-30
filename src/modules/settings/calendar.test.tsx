// Agenda koppelen (H6, step 3.4, ARCHITECTUUR 3.85), inside the shell of the app, with a pretend Supabase and a
// pretend create-calendar-feed. Who may make which address, that a closed address gives nothing and that the
// calendar holds no price is checked in the database (N283 to N292) and in ical-feed; here what H6 and the
// window on a project show and what they call.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { paths } from "~/core/routing/paths";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { statusFrom } from "~/modules/settings/calendarFeed";
import { calendarApps } from "~/modules/settings/components/calendar/HowToAdd";
import CalendarLinkPage from "~/modules/settings/pages/CalendarLinkPage";
import { builtSettings, settingsNavigation } from "~/modules/settings";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const URL_ONCE =
  "https://proef.supabase.co/functions/v1/ical-feed/eenmalig-adres-0123456789abcdef.ics";

function functions(
  answer: unknown = {
    ok: true,
    data: { url: URL_ONCE, since: "2026-12-24T10:00:00Z" },
  },
) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({
        name: url.split("/").pop()!,
        body: JSON.parse(String(init.body)) as Record<string, unknown>,
      });
      return new Response(JSON.stringify(answer));
    }),
  );
  return calls;
}

function openH6(
  status: unknown,
  options: {
    kind?: "company" | "sole_trader";
    role?: string;
    answer?: unknown;
  } = {},
) {
  const calls = functions(options.answer);
  let current = status;
  const fake = fakeSupabase({
    user: { id: "u1", email: "sven@rigging.nl" },
    tables: {
      org_members: [
        membership(
          "a",
          options.kind === "company" ? "Podium Noord" : "Sven Rigging",
          options.kind ?? "sole_trader",
          options.role ?? "owner",
        ),
      ],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [],
    },
    rpc: {
      admin_step: "none",
      calendar_feed_status: () => current,
      disable_calendar_feed: () => {
        current = { exists: false };
        return true;
      },
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: paths.settingsCalendar.path, Component: CalendarLinkPage },
        ],
      },
    ],
    {
      initialEntries: [paths.settingsCalendar.path],
    },
  );
  render(<RouterProvider router={router} />);
  const setStatus = (next: unknown) => (current = next);
  return { calls, fake, setStatus, user: userEvent.setup() };
}

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-14",
  location_name: null,
  city: null,
  country_code: "NL",
  client_name: null,
  is_auto_created: false,
  archived_at: null,
  leads: [],
  people: [],
  viewer: "manager",
};

function openProject(role: string, status: unknown) {
  const calls = functions();
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [
        {
          org_id: "a",
          module_key: "core",
          is_active: true,
          source: "pilot",
          valid_until: "2099-12-31",
        },
      ],
    },
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_abroad: { active: false, countries: [], people: [] },
      project_chain: { links: [] },
      calendar_feed_status: () => status,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/projecten/:id", Component: ProjectPage }],
      },
    ],
    {
      initialEntries: ["/projecten/p1"],
    },
  );
  render(<RouterProvider router={router} />);
  return { calls, fake, user: userEvent.setup() };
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

describe("H6 Agenda koppelen", () => {
  it("staat in het menu van Instellingen, voor iedereen", () => {
    expect(builtSettings.has("settingsCalendar")).toBe(true);
    const items = settingsNavigation({
      role: "employee",
      kind: "company",
    } as never).map((item) => item.route);
    expect(items).toContain("settingsCalendar");
  });

  it("nog geen adres: de uitleg, de knop, de drie agenda's en wat erin staat", async () => {
    openH6({ exists: false });
    expect(
      await screen.findByRole("button", { name: "Maak een adres" }),
    ).toBeTruthy();
    expect(
      screen.getByText(/Je klussen en shifts verschijnen in je eigen agenda/),
    ).toBeTruthy();
    const how = document.querySelector("[data-calendar-how]")!;
    expect(
      [...how.querySelectorAll("[data-calendar-app]")].map((el) =>
        el.getAttribute("data-calendar-app"),
      ),
    ).toEqual([...calendarApps]);
    // Three steps for each of the three agendas.
    expect(how.querySelectorAll("[data-calendar-app] li")).toHaveLength(9);
    expect(
      screen.getByText(/Geen prijs, geen afspraken en geen namen van anderen/),
    ).toBeTruthy();
    expect(
      screen.getByText(/Bij sommige agenda's duurt het een paar uur/),
    ).toBeTruthy();
    // Een zzp'er die geen projecten beheert, krijgt de regel over projecten niet.
    expect(document.querySelector("[data-calendar-project-note]")).toBeNull();
  });

  it("Maak een adres: het eigen adres, een keer, met Kopieer en de waarschuwing", async () => {
    const { calls, setStatus, user } = openH6({ exists: false });
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const make = await screen.findByRole("button", { name: "Maak een adres" });
    setStatus({
      exists: true,
      since: "2026-12-24T10:00:00Z",
      lastFetched: null,
    });
    await user.click(make);
    const field = await screen.findByLabelText<HTMLInputElement>("Je adres");
    expect(field.value).toBe(URL_ONCE);
    expect(field.readOnly).toBe(true);
    expect(calls).toEqual([{ name: "create-calendar-feed", body: {} }]);
    expect(screen.getByText(/Je ziet dit adres een keer/)).toBeTruthy();
    expect(screen.getByText(/Dit adres is als een wachtwoord/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Kopieer" }));
    expect(writeText).toHaveBeenCalledWith(URL_ONCE);
    expect(
      await screen.findByRole("button", { name: "Gekopieerd" }),
    ).toBeTruthy();
  });

  it("kopieren lukt niet: het adres blijft staan om met de hand over te nemen", async () => {
    const { user } = openH6({ exists: false });
    vi.stubGlobal("navigator", {
      ...navigator,
      clipboard: {
        writeText: async () => Promise.reject(new Error("geweigerd")),
      },
    });
    await user.click(
      await screen.findByRole("button", { name: "Maak een adres" }),
    );
    await user.click(await screen.findByRole("button", { name: "Kopieer" }));
    expect(
      await screen.findByText(
        "Kopieren lukt niet. Neem het adres met de hand over.",
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>("Je adres").value).toBe(
      URL_ONCE,
    );
  });

  it("een volgend bezoek: alleen dat er een adres is, sinds wanneer en wanneer opgehaald; nooit het adres", async () => {
    openH6({
      exists: true,
      since: "2026-12-01T10:00:00Z",
      lastFetched: "2026-12-20T08:00:00Z",
    });
    expect(
      await screen.findByText("Er is een adres sinds 01-12-2026."),
    ).toBeTruthy();
    expect(
      screen.getByText("Voor het laatst opgehaald op 20-12-2026."),
    ).toBeTruthy();
    expect(screen.queryByLabelText("Je adres")).toBeNull();
    expect(document.body.textContent).not.toContain("ical-feed");
    expect(screen.queryByRole("button", { name: "Maak een adres" })).toBeNull();
  });

  it("nog niet opgehaald staat er ook", async () => {
    openH6({ exists: true, since: "2026-12-01T10:00:00Z", lastFetched: null });
    expect(await screen.findByText("Nog niet opgehaald.")).toBeTruthy();
  });

  it("Nieuw adres maken vraagt eerst, zegt dat het oude dan niet meer werkt, en toont het nieuwe", async () => {
    const { calls, user } = openH6({
      exists: true,
      since: "2026-12-01T10:00:00Z",
      lastFetched: null,
    });
    await user.click(
      await screen.findByRole("button", { name: "Nieuw adres maken" }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/Het oude adres werkt daarna niet meer/),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
    await user.click(
      within(dialog).getByRole("button", { name: "Maak een nieuw adres" }),
    );
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLInputElement>("Je adres").value).toBe(
        URL_ONCE,
      ),
    );
    expect(calls).toEqual([{ name: "create-calendar-feed", body: {} }]);
  });

  it("Uitzetten vraagt eerst en zet het adres dicht via de database", async () => {
    const { fake, user } = openH6({
      exists: true,
      since: "2026-12-01T10:00:00Z",
      lastFetched: null,
    });
    await user.click(await screen.findByRole("button", { name: "Uitzetten" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Uitzetten" }));
    expect(await screen.findByText("Het adres werkt niet meer.")).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "disable_calendar_feed")
        .map((c) => c.args),
    ).toEqual([{}]);
    expect(
      await screen.findByRole("button", { name: "Maak een adres" }),
    ).toBeTruthy();
  });

  it("te vaak: de melding met de minuten, en geen adres", async () => {
    const { user } = openH6(
      { exists: false },
      { answer: { ok: false, error: { code: "rate_limited", minutes: 12 } } },
    );
    await user.click(
      await screen.findByRole("button", { name: "Maak een adres" }),
    );
    expect(
      await screen.findByText(/Probeer het over 12 minuten opnieuw/),
    ).toBeTruthy();
    expect(screen.queryByLabelText("Je adres")).toBeNull();
  });

  it("wie projecten beheert, leest dat een project een eigen adres heeft", async () => {
    openH6({ exists: false }, { kind: "company", role: "planner" });
    expect(
      await screen.findByText(
        "Voor een project maak je een eigen adres vanaf het project.",
      ),
    ).toBeTruthy();
  });

  it("geen stand van de database (account wordt verwijderd): geen knop", async () => {
    const { fake } = openH6(null);
    await waitFor(() =>
      expect(fake.calls.some((c) => c.name === "calendar_feed_status")).toBe(
        true,
      ),
    );
    expect(screen.queryByRole("button", { name: "Maak een adres" })).toBeNull();
  });

  it("leest alleen een stand die klopt", () => {
    expect(statusFrom({ exists: false })).toEqual({ exists: false });
    expect(
      statusFrom({
        exists: true,
        since: "2026-12-01T10:00:00Z",
        lastFetched: null,
      }),
    ).toEqual({
      exists: true,
      since: "2026-12-01T10:00:00Z",
      lastFetched: null,
    });
    expect(statusFrom(null)).toBeNull();
    expect(statusFrom({ exists: true })).toBeNull();
  });
});

describe("E4 een project in je agenda", () => {
  it("de planner opent Agenda koppelen onder Meer en maakt een adres voor dit project", async () => {
    const { calls, fake, user } = openProject("planner", { exists: false });
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Agenda koppelen" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Dit project in je agenda",
    });
    expect(within(dialog).getByText(/Het adres is van jou/)).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "calendar_feed_status")
        .map((c) => c.args),
    ).toContainEqual({ p_project: "p1" });
    await user.click(
      within(dialog).getByRole("button", { name: "Maak een adres" }),
    );
    await waitFor(() =>
      expect(calls).toEqual([
        { name: "create-calendar-feed", body: { projectId: "p1" } },
      ]),
    );
  });

  it("geen Agenda koppelen als de database zegt dat het niet zijn project is", async () => {
    const { user } = openProject("project_lead", null);
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await screen.findAllByRole("menuitem");
    expect(
      screen.queryByRole("menuitem", { name: "Agenda koppelen" }),
    ).toBeNull();
  });

  it("een medewerker vraagt de stand niet eens", async () => {
    const { fake } = openProject("employee", { exists: false });
    await screen.findByRole("heading", { level: 1, name: "Festival Noord" });
    expect(fake.calls.some((c) => c.name === "calendar_feed_status")).toBe(
      false,
    );
  });
});
