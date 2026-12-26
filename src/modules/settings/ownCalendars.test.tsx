// Je eigen agenda's in Kordis on H6 (step P.17, H6 10), inside the shell of the app, with a pretend Supabase and a
// pretend save-calendar-source and fetch-calendars. That the address is for nobody to read, and that switching off
// drops the busy times, is checked in the database; here what H6 shows and what it calls.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { paths } from "~/core/routing/paths";
import { saveErrorKey, sourcesFrom } from "~/modules/settings/calendarSources";
import CalendarLinkPage from "~/modules/settings/pages/CalendarLinkPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const SECRET =
  "https://p55-caldav.icloud.com/published/2/geheim-adres-0123456789";

const werk = {
  id: "s1",
  name: "Werk",
  provider: "google",
  counts: true,
  lastFetchedAt: "2026-12-26T09:30:00Z",
  errorCode: null,
  errorSince: null,
};

function functions(answers: Record<string, unknown> = {}) {
  const calls: Array<{ name: string; body: Record<string, unknown> }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const name = url.split("/").pop()!;
      calls.push({
        name,
        body: JSON.parse(String(init.body)) as Record<string, unknown>,
      });
      return new Response(
        JSON.stringify(answers[name] ?? { ok: true, data: {} }),
      );
    }),
  );
  return calls;
}

function openH6(
  sources: unknown[],
  options: {
    role?: string;
    kind?: "company" | "sole_trader";
    answers?: Record<string, unknown>;
    set?: unknown;
  } = {},
) {
  const calls = functions(options.answers);
  let current = sources;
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
      calendar_feed_status: { exists: false },
      my_calendar_sources: () => current,
      set_calendar_source: options.set ?? { code: "ok", fetch: false },
      remove_calendar_source: () => {
        current = [];
        return { code: "ok" };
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
    { initialEntries: [paths.settingsCalendar.path] },
  );
  render(<RouterProvider router={router} />);
  return {
    calls,
    fake,
    setSources: (next: unknown[]) => (current = next),
    user: userEvent.setup(),
  };
}

const part = () => document.querySelector<HTMLElement>("[data-own-calendars]")!;
/** The part, once the page stands. */
const findPart = () =>
  waitFor(() => {
    const el = document.querySelector<HTMLElement>("[data-own-calendars]");
    if (!el) throw new Error("no part yet");
    return el;
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("H6 Je eigen agenda's in Kordis (P.17)", () => {
  it("nog geen eigen agenda: de uitleg, Agenda toevoegen, waar je het adres vindt en wat Kordis bewaart", async () => {
    openH6([]);
    expect(
      await screen.findByText(
        /Je hebt nog geen eigen agenda toegevoegd. Het hoeft niet/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Je eigen agenda's in Kordis" }),
    ).toBeTruthy();
    expect(
      screen.getByText(/telt in Kordis als niet beschikbaar/),
    ).toBeTruthy();
    expect(
      within(part()).getByRole("button", { name: "Agenda toevoegen" }),
    ).toBeTruthy();
    const find = part().querySelector("[data-calendar-find]")!;
    expect(
      [...find.querySelectorAll("[data-calendar-find-provider]")].map((el) =>
        el.getAttribute("data-calendar-find-provider"),
      ),
    ).toEqual(["icloud", "google", "outlook", "other"]);
    expect(
      screen.getByText(
        /Een openbare agenda kan iedereen zien die het adres heeft/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/Kordis bewaart per afspraak alleen begin en eind/),
    ).toBeTruthy();
    expect(screen.getByText(/elk half uur op/)).toBeTruthy();
  });

  it("een medewerker ziet het deel ook, met de regel voor wie in dienst is", async () => {
    openH6([], { kind: "company", role: "employee" });
    expect(
      await screen.findByText(
        /Zonder eigen agenda weet een planner niet wanneer je bezet bent/,
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/Het hoeft niet: zonder telt alleen/)).toBeNull();
    expect(
      within(part()).getByRole("button", { name: "Agenda toevoegen" }),
    ).toBeTruthy();
  });

  it("een agenda: naam, dienst, Telt mee en wanneer opgehaald; nooit het adres", async () => {
    openH6([werk]);
    const row = await waitFor(() =>
      part()
        .querySelector<HTMLElement>('[data-calendar-source="s1"]')!
        .closest("li")!,
    );
    expect(within(row).getByText("Werk")).toBeTruthy();
    expect(within(row).getByText("Google")).toBeTruthy();
    expect(
      within(row).getByText(/Opgehaald op 26-12-2026 om \d\d:30/),
    ).toBeTruthy();
    expect(
      within(row).getByRole("switch", { name: "Telt mee" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(document.body.textContent).not.toContain("icloud.com");
    expect(
      screen.getByText(/Het adres toont Kordis niet meer, ook niet aan jou/),
    ).toBeTruthy();
  });

  it("ophalen lukt niet: sinds wanneer, en wat hij kan doen", async () => {
    openH6([
      { ...werk, errorCode: "timeout", errorSince: "2026-12-20T08:00:00Z" },
    ]);
    expect(
      await screen.findByText(/Ophalen lukt niet sinds 20-12-2026/),
    ).toBeTruthy();
    expect(
      screen.getByText("Vervang het adres, of verwijder de agenda."),
    ).toBeTruthy();
  });

  it("alle agenda's uit: de pagina zegt dat er niets meetelt", async () => {
    openH6([{ ...werk, counts: false }]);
    expect(
      await screen.findByText(
        "Al je agenda's staan uit. Er telt nu niets uit mee.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Telt niet mee. Kordis haalt deze agenda niet op."),
    ).toBeTruthy();
  });

  it("Agenda toevoegen: een lege naam en een leeg adres, een keer save-calendar-source, en de fout met Er is niets bewaard", async () => {
    const { calls, user } = openH6([], {
      answers: {
        "save-calendar-source": { ok: false, error: { code: "not_found" } },
      },
    });
    await user.click(
      await within(await findPart()).findByRole("button", {
        name: "Agenda toevoegen",
      }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Agenda toevoegen",
    });
    const address =
      within(dialog).getByLabelText<HTMLInputElement>(/Adres van de agenda/);
    expect(address.value).toBe("");
    expect(
      within(dialog).getByText(/Kordis haalt de agenda een keer op/),
    ).toBeTruthy();
    // Nothing filled in: the two lines, and no call.
    await user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    expect(within(dialog).getByText("Geef de agenda een naam.")).toBeTruthy();
    expect(
      within(dialog).getByText("Plak het adres van de agenda."),
    ).toBeTruthy();
    expect(calls).toHaveLength(0);
    await user.type(within(dialog).getByLabelText(/^Naam/), "Thuis");
    await user.type(address, SECRET);
    await user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    const alert = await within(dialog).findByRole("alert");
    expect(
      within(alert).getByText(/Op dit adres staat geen agenda/),
    ).toBeTruthy();
    expect(within(alert).getByText("Er is niets bewaard.")).toBeTruthy();
    expect(calls).toEqual([
      {
        name: "save-calendar-source",
        body: { sourceId: null, name: "Thuis", address: SECRET },
      },
    ]);
  });

  it("Agenda toevoegen lukt: de lijst haalt de agenda op, zonder het adres", async () => {
    const { setSources, user } = openH6([], {
      answers: {
        "save-calendar-source": { ok: true, data: { sourceId: "s2" } },
      },
    });
    await user.click(
      await within(await findPart()).findByRole("button", {
        name: "Agenda toevoegen",
      }),
    );
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/^Naam/), "Thuis");
    await user.type(
      within(dialog).getByLabelText(/Adres van de agenda/),
      SECRET,
    );
    setSources([{ ...werk, id: "s2", name: "Thuis", provider: "icloud" }]);
    await user.click(within(dialog).getByRole("button", { name: "Toevoegen" }));
    expect(
      await screen.findByText("De agenda is toegevoegd en telt mee."),
    ).toBeTruthy();
    await waitFor(() =>
      expect(part().querySelector('[data-calendar-source="s2"]')).toBeTruthy(),
    );
    expect(document.body.textContent).not.toContain(SECRET);
  });

  it("de codes van save-calendar-source hebben elk een tekst", () => {
    expect(saveErrorKey({ code: "invalid" })).toBe(
      "calendar.source.error.invalid",
    );
    expect(saveErrorKey({ code: "address" })).toBe(
      "calendar.source.error.address",
    );
    expect(saveErrorKey({ code: "too_large" })).toBe(
      "calendar.source.error.tooLarge",
    );
    expect(saveErrorKey({ code: "timeout" })).toBe(
      "calendar.source.error.timeout",
    );
    expect(saveErrorKey({ code: "own" })).toBe("calendar.source.error.own");
    expect(saveErrorKey({ code: "conflict", reason: "too_many" })).toBe(
      "calendar.source.error.tooMany",
    );
    expect(saveErrorKey({ code: "too_many" })).toBe(
      "calendar.source.error.tooMany",
    );
    expect(saveErrorKey({ code: "unavailable" })).toBe(
      "calendar.source.error.unavailable",
    );
    expect(saveErrorKey({ code: "invalid_input", reason: "own" })).toBe(
      "calendar.source.error.own",
    );
    expect(saveErrorKey({ code: "conflict" })).toBe("common.error.generic");
  });

  it("Adres vervangen: een leeg veld, met de sourceId en zonder naam", async () => {
    const { calls, user } = openH6([werk], {
      answers: {
        "save-calendar-source": { ok: true, data: { sourceId: "s1" } },
      },
    });
    await user.click(
      await within(await findPart()).findByRole("button", {
        name: "Meer bij Werk",
      }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Adres vervangen" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Adres van Werk vervangen",
    });
    const address =
      within(dialog).getByLabelText<HTMLInputElement>(/Adres van de agenda/);
    expect(address.value).toBe("");
    await user.type(address, SECRET);
    await user.click(within(dialog).getByRole("button", { name: "Vervangen" }));
    expect(await screen.findByText("Het adres is vervangen.")).toBeTruthy();
    expect(calls).toEqual([
      {
        name: "save-calendar-source",
        body: { sourceId: "s1", address: SECRET },
      },
    ]);
  });

  it("Telt mee uit: set_calendar_source met alleen p_counts, en geen ophalen", async () => {
    const { calls, fake, user } = openH6([werk]);
    await user.click(
      await within(await findPart()).findByRole("switch", { name: "Telt mee" }),
    );
    expect(
      await screen.findByText(
        "Werk telt niet meer mee. De bezette tijden uit deze agenda zijn weg.",
      ),
    ).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "set_calendar_source")
        .map((c) => c.args),
    ).toEqual([{ p_source: "s1", p_name: null, p_counts: false }]);
    expect(calls.filter((c) => c.name === "fetch-calendars")).toHaveLength(0);
  });

  it("Telt mee aan: set_calendar_source, en bij fetch true meteen fetch-calendars", async () => {
    const { calls, fake, user } = openH6([{ ...werk, counts: false }], {
      set: { code: "ok", fetch: true },
    });
    await user.click(
      await within(await findPart()).findByRole("switch", { name: "Telt mee" }),
    );
    expect(
      await screen.findByText("Werk telt weer mee. Kordis haalt hem nu op."),
    ).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "set_calendar_source")
        .map((c) => c.args),
    ).toEqual([{ p_source: "s1", p_name: null, p_counts: true }]);
    await waitFor(() =>
      expect(calls).toEqual([
        { name: "fetch-calendars", body: { sourceId: "s1" } },
      ]),
    );
  });

  it("Naam wijzigen: set_calendar_source met alleen p_name", async () => {
    const { fake, user } = openH6([werk]);
    await user.click(
      await within(await findPart()).findByRole("button", {
        name: "Meer bij Werk",
      }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Naam wijzigen" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Naam wijzigen" });
    const field = within(dialog).getByLabelText<HTMLInputElement>(/^Naam/);
    await user.clear(field);
    await user.type(field, "Klussen");
    await user.click(within(dialog).getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("De naam is gewijzigd.")).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "set_calendar_source")
        .map((c) => c.args),
    ).toEqual([{ p_source: "s1", p_name: "Klussen", p_counts: null }]);
  });

  it("Verwijderen vraagt eerst, en haalt dan de agenda weg via de database", async () => {
    const { fake, user } = openH6([werk]);
    await user.click(
      await within(await findPart()).findByRole("button", {
        name: "Meer bij Werk",
      }),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "Verwijderen" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Werk verwijderen",
    });
    expect(
      within(dialog).getByText(
        /Het adres en de bezette tijden uit deze agenda zijn meteen weg/,
      ),
    ).toBeTruthy();
    expect(fake.calls.some((c) => c.name === "remove_calendar_source")).toBe(
      false,
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Verwijderen" }),
    );
    expect(await screen.findByText("De agenda is verwijderd.")).toBeTruthy();
    expect(
      fake.calls
        .filter((c) => c.name === "remove_calendar_source")
        .map((c) => c.args),
    ).toEqual([{ p_source: "s1" }]);
    expect(
      await screen.findByText(/Je hebt nog geen eigen agenda toegevoegd/),
    ).toBeTruthy();
  });

  it("de lijst niet te laden: de foutstaat met opnieuw proberen", async () => {
    functions();
    fakeSupabase({
      user: { id: "u1", email: "sven@rigging.nl" },
      tables: {
        org_members: [membership("a", "Sven Rigging", "sole_trader")],
        organizations: [{ id: "a", free_dossiers_used: 0 }],
        org_entitlements: [],
      },
      rpc: {
        admin_step: "none",
        calendar_feed_status: { exists: false },
        my_calendar_sources: new Error("weg"),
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
      { initialEntries: [paths.settingsCalendar.path] },
    );
    render(<RouterProvider router={router} />);
    // The query tries once more before it fails (queryClient).
    expect(
      await within(await findPart()).findByText(
        "Dit kon niet worden geladen",
        {},
        { timeout: 3000 },
      ),
    ).toBeTruthy();
  });

  it("leest alleen rijen die kloppen, en kent een onbekende dienst als een andere", () => {
    expect(sourcesFrom(null)).toEqual([]);
    expect(sourcesFrom([{ id: "x" }])).toEqual([]);
    expect(
      sourcesFrom([{ ...werk, provider: "caldav", address: SECRET }]),
    ).toEqual([{ ...werk, provider: "other" }]);
  });
});
