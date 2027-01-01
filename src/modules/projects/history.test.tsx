// E4.4 Historie (step 2.17, FLOWS KE-15), inside the shell of the app, with a pretend Supabase. Which rows a
// company gets, that a lead gets null and that no answer value or outcome comes along is checked in the
// database (N194 and on); here what the tab shows and what it sends.
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import history from "~/core/i18n/locales/nl/history.json";
import status from "~/core/i18n/locales/nl/status.json";
import { addDays, formatShortDay, today } from "~/core/i18n/format";
import {
  countedKinds,
  type HistoryKind,
  historyKinds,
  historyPageFrom,
} from "~/modules/projects/history";
import ProjectHistoryTab from "~/modules/projects/pages/ProjectHistoryTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { chosenOption, optionLabels, pickOption } from "~/test/pickOption";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Zuid",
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

const groupOf = (kind: string) => {
  const head = kind.split(".")[0]!;
  if (["project", "role", "shift"].includes(head)) return "project";
  if (["ask", "crew", "booking", "terms"].includes(head)) return "asks";
  if (head === "place") return "planning";
  return "dossier";
};
const wayOf = (kind: string) => {
  const head = kind.split(".")[0]!;
  if (["shift", "role"].includes(head)) return "opzet";
  if (["ask", "crew"].includes(head)) return "uitvragen";
  if (["place", "booking", "terms"].includes(head)) return "inplannen";
  return head === "dossier" ? "dossier" : null;
};

const row = (kind: string, extra: Record<string, unknown> = {}) => ({
  id: `r-${kind}`,
  at: "2099-06-01T10:15:00Z",
  kind,
  group: groupOf(kind),
  actor: "Petra Jansen",
  name: "Sven de Vries",
  role: "Rigger",
  certificate: "VCA Basis",
  document: "Overeenkomst",
  reason: "Ziek",
  fields: kind === "project.edited" ? ["name", "period"] : [],
  changes: [],
  names: [],
  count: 1,
  yes: 1,
  items: [],
  way: wayOf(kind),
  bookingId: kind.startsWith("booking") ? "b1" : null,
  dossierId: kind.startsWith("dossier") ? "d1" : null,
  ...extra,
});

const edited = row("project.edited", {
  id: "r-edit",
  fields: ["name", "period", "location", "country"],
  changes: [
    { field: "name", was: "Festival Noord", becomes: "Festival Zuid" },
    {
      field: "period",
      was: { from: "2099-06-09", to: "2099-06-13" },
      becomes: { from: "2099-06-10", to: "2099-06-14" },
    },
    { field: "location", was: "Ahoy, Rotterdam", becomes: "Strijp, Eindhoven" },
    { field: "country", was: "NL", becomes: "BE" },
  ],
});

const people = [
  { id: "u1", name: "Petra Jansen" },
  { id: "u7", name: "Sven de Vries" },
];

const page = (rows: unknown[], next: unknown = null) => ({
  rows,
  next,
  people,
});

function openTab(
  answer: unknown,
  role = "planner",
  extra: Record<string, unknown> = {},
) {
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
      project_chain: { roots: [] },
      project_history: answer,
      ...extra,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            path: "/projecten/:id",
            Component: ProjectPage,
            children: [{ path: "historie", Component: ProjectHistoryTab }],
          },
        ],
      },
    ],
    { initialEntries: ["/projecten/p1/historie"] },
  );
  render(<RouterProvider router={router} />);
  const historyCalls = () =>
    fake.calls
      .filter((c) => c.name === "project_history")
      .map(
        (c) =>
          c.args as {
            p_project: string;
            p_before: unknown;
            p_filters: Record<string, string>;
          },
      );
  return { ...fake, router, historyCalls, user: userEvent.setup() };
}

afterEach(() => {
  cleanup();
  setSupabaseForTest(null);
  resetSessionForTest();
});

/** A line whose sentence is this text: the subject stands in bold, so the text is in more than one element. */
async function findSentence(sentence: string) {
  return waitFor(() => {
    const found = [...document.querySelectorAll("[data-history] > div > p")].find(
      (p) => p.textContent === sentence,
    );
    expect(found).toBeTruthy();
    return found!;
  });
}

/** The sentence of a kind as history.json writes it, with the values of the row filled in. */
function expected(kind: string, values: Record<string, string>) {
  const key = countedKinds.includes(kind as HistoryKind)
    ? `event.${kind}_${values.count === "1" ? "one" : "other"}`
    : `event.${kind}`;
  const template = (history as Record<string, string>)[key]!;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

describe("historyPageFrom", () => {
  it("is null when not allowed, and leaves out a kind it does not know", () => {
    expect(historyPageFrom(null)).toBeNull();
    const parsed = historyPageFrom(
      page([row("project.created"), row("booking.archived")]),
    );
    expect(parsed?.rows.map((r) => r.kind)).toEqual(["project.created"]);
    expect(parsed?.people).toEqual(people);
  });

  it("keeps a line with a way, a field or a change it does not know, without that part", () => {
    const parsed = historyPageFrom(
      page([
        row("project.edited", {
          way: "later",
          fields: ["name", "colour"],
          changes: [
            { field: "colour", was: "rood", becomes: "blauw" },
            { field: "name", was: "A", becomes: "B" },
          ],
        }),
      ]),
    );
    expect(parsed?.rows).toHaveLength(1);
    expect(parsed?.rows[0]?.way).toBeNull();
    expect(parsed?.rows[0]?.fields).toEqual(["name"]);
    expect(parsed?.rows[0]?.changes).toEqual([{ field: "name", was: "A", becomes: "B" }]);
  });
});

describe("E4.4 Historie", () => {
  it("writes every kind as its sentence, with Iemand for a missing actor", async () => {
    const rows = historyKinds.map((kind) => row(kind));
    openTab(
      page([...rows, row("project.archived", { id: "r-null", actor: null })]),
    );
    await waitFor(() =>
      expect(document.querySelectorAll("[data-history]").length).toBe(
        historyKinds.length + 1,
      ),
    );
    const values = {
      actor: "Petra Jansen",
      name: "Sven de Vries",
      role: "Rigger",
      certificate: "VCA Basis",
      document: "Overeenkomst",
      reason: "Ziek",
      fields: "naam en periode",
      names: "Sven de Vries",
      count: "1",
      yes: "1",
      items: "",
    };
    for (const kind of historyKinds) {
      const line = document.querySelector(`[data-history="r-${kind}"]`)!;
      expect(line.textContent).toContain(expected(kind, values));
      // The day stands once, in the band above the lines of that day; the line has the time.
      expect(
        line.closest("[data-history-day]")!.querySelector("h3")!.textContent,
      ).toBe("ma 1 jun 2099");
      expect(line.querySelector("time")!.textContent).toMatch(/^\d\d:\d\d$/);
    }
    expect(
      document.querySelector('[data-history="r-null"]')!.textContent,
    ).toContain("Iemand archiveerde het project");
    // The click-through: one link to the step the line is about, or to the dossier.
    const link = (kind: string) =>
      within(document.querySelector(`[data-history="r-${kind}"]`) as HTMLElement)
        .queryAllByRole("link")
        .map((a) => [a.textContent, a.getAttribute("href")]);
    expect(link("booking.sent")).toEqual([["Naar Inplannen", "/projecten/p1/team"]]);
    expect(link("shift.added")).toEqual([["Naar Opzet", "/projecten/p1/rollen"]]);
    expect(link("ask.sent")).toEqual([["Naar Uitvragen", "/projecten/p1/uitvragen"]]);
    expect(link("project.created")).toEqual([]);
    const locked = within(
      document.querySelector(
        '[data-history="r-dossier.locked"]',
      ) as HTMLElement,
    );
    expect(
      locked
        .getByRole("link", { name: "Naar het dossier" })
        .getAttribute("href"),
    ).toBe("/dossiers/d1");
    // What the history does not say stands behind a ?.
    expect(screen.getByRole("button", { name: history["note.label"] })).toBeTruthy();
  });

  it("writes a merged line with the names, the count and the shifts", async () => {
    openTab(
      page([
        row("place.set", { id: "r-set", names: ["Anna Bakker", "Tom Smit", "Rik Bakker"] }),
        row("ask.sent", { id: "r-ask", count: 4 }),
        row("ask.answered", { id: "r-yes", count: 3, yes: 2 }),
        row("ask.answered", { id: "r-no", count: 3, yes: 0 }),
        row("shift.added", {
          id: "r-shifts",
          count: 4,
          items: [
            { name: "Opbouw", day: "2099-06-12" },
            { name: "Opbouw", day: "2099-06-13" },
            { name: "Opbouw", day: "2099-06-14" },
            { name: "Afbouw", day: "2099-06-14" },
          ],
        }),
      ]),
    );
    const line = async (id: string) => {
      const el = await waitFor(() => {
        const found = document.querySelector(`[data-history="${id}"] > div > p`);
        expect(found).not.toBeNull();
        return found!;
      });
      return el.textContent;
    };
    expect(await line("r-set")).toBe("Petra Jansen zette Anna Bakker, Tom Smit en Rik Bakker op een plek");
    expect(await line("r-ask")).toBe("Petra Jansen vroeg 4 partijen uit");
    expect(await line("r-yes")).toBe("Sven de Vries zei ja op 2 van 3 shifts");
    expect(await line("r-no")).toBe("Sven de Vries kan niet op de gevraagde shifts");
    expect(await line("r-shifts")).toBe(
      "Petra Jansen voegde 4 shifts toe: Opbouw op vr, za en zo, Afbouw op zo",
    );
  });

  it("folds a change of the project open to the old and the new value", async () => {
    const { user } = openTab(page([edited, row("project.created")]));
    await waitFor(() =>
      expect(document.querySelector('[data-history="r-edit"]')).not.toBeNull(),
    );
    const line = within(
      document.querySelector('[data-history="r-edit"]') as HTMLElement,
    );
    expect(
      document.querySelector('[data-history="r-edit"] > div > p')!.textContent,
    ).toBe("Petra Jansen wijzigde het project: naam, periode, locatie en werkland");
    const toggle = line.getByRole("button", { name: history.changes });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("[data-change]")).toBeNull();
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const change = (field: string) =>
      document.querySelector(`[data-change="${field}"]`)!.textContent;
    expect(change("name")).toBe("WasNaam Festival NoordNuNaam Festival Zuid");
    expect(change("period")).toBe(
      "WasPeriode 09-06-2099 tot en met 13-06-2099NuPeriode 10-06-2099 tot en met 14-06-2099",
    );
    expect(change("location")).toBe(
      "WasLocatie Ahoy, RotterdamNuLocatie Strijp, Eindhoven",
    );
    expect(change("country")).toBe("WasWerkland NederlandNuWerkland België");
    // A line without changes does not fold open.
    expect(
      within(
        document.querySelector('[data-history="r-project.created"]') as HTMLElement,
      ).queryByRole("button"),
    ).toBeNull();
  });

  it("folds the budget, the projectleiders and a shift open, a shift in Dutch time", async () => {
    const more = row("project.edited", {
      id: "r-more",
      fields: ["budget", "lead"],
      changes: [
        { field: "budget", was: null, becomes: 150000 },
        { field: "lead", was: ["Sven de Vries"], becomes: ["Petra Jansen", "Sven de Vries"] },
      ],
    });
    const moved = row("shift.changed", {
      id: "r-shift",
      fields: ["shift"],
      changes: [
        {
          field: "shift",
          was: { name: "Opbouw", day: "2099-06-10", from: "2099-06-10T06:00:00Z", to: "2099-06-10T14:00:00Z" },
          becomes: { name: "Opbouw", day: "2099-06-10", from: "2099-06-10T07:00:00Z", to: "2099-06-10T15:00:00Z" },
        },
      ],
      items: [{ name: "Opbouw", day: "2099-06-10" }],
    });
    const { user } = openTab(page([more, moved]));
    await waitFor(() => expect(document.querySelector('[data-history="r-more"]')).not.toBeNull());
    for (const id of ["r-more", "r-shift"]) {
      await user.click(
        within(document.querySelector(`[data-history="${id}"]`) as HTMLElement).getByRole("button", {
          name: history.changes,
        }),
      );
    }
    const change = (field: string) => document.querySelector(`[data-change="${field}"]`)!.textContent;
    expect(change("budget")).toMatch(/^WasBegroting GeenNuBegroting €\s?1\.500$/);
    expect(change("lead")).toBe("WasProjectleider Sven de VriesNuProjectleider Petra Jansen en Sven de Vries");
    // 06:00 UTC on a June day is 08:00 in the Netherlands, whatever the clock of the browser says.
    expect(change("shift")).toBe("WasShift wo 10 jun Opbouw, 08:00 tot 16:00NuShift wo 10 jun Opbouw, 09:00 tot 17:00");
  });

  it("names today and yesterday above their lines", async () => {
    openTab(
      page([
        row("project.created", { id: "r-today", at: `${today()}T11:00:00Z` }),
        row("role.added", { id: "r-yesterday", at: `${addDays(today(), -1)}T11:00:00Z` }),
      ]),
    );
    await waitFor(() => expect(document.querySelector('[data-history="r-today"]')).not.toBeNull());
    const body = document.body.textContent ?? "";
    expect(body).toContain(`Vandaag · ${formatShortDay(today())}`);
    expect(body).toContain(`Gisteren · ${formatShortDay(addDays(today(), -1))}`);
  });

  it("loads the earlier events after the last row", async () => {
    const cursor = { at: "2099-05-01T08:00:00Z", id: "r-old-cursor" };
    const { user, historyCalls } = openTab((args: { p_before: unknown }) =>
      args.p_before
        ? page([row("project.created", { id: "r-old" })])
        : page([row("booking.sent")], cursor),
    );
    await findSentence(
      expected("booking.sent", {
        actor: "Petra Jansen",
        name: "Sven de Vries",
      }),
    );
    expect(document.querySelector('[data-history="r-old"]')).toBeNull();
    await user.click(screen.getByRole("button", { name: history.more }));
    await waitFor(() =>
      expect(document.querySelector('[data-history="r-old"]')).not.toBeNull(),
    );
    expect(historyCalls().at(-1)!.p_before).toEqual(cursor);
    // The last page has no next: the button goes.
    expect(screen.queryByRole("button", { name: history.more })).toBeNull();
    expect(document.querySelectorAll("[data-history]").length).toBe(2);
  });

  it("sends the filters to the database and keeps them in the address", async () => {
    const { user, router, historyCalls } = openTab(
      (args: { p_filters: Record<string, string> }) =>
        Object.keys(args.p_filters).length > 0 &&
        args.p_filters.person === "u7" &&
        args.p_filters.from
          ? page([])
          : page([row("booking.sent")]),
    );
    await findSentence(
      expected("booking.sent", {
        actor: "Petra Jansen",
        name: "Sven de Vries",
      }),
    );
    expect(historyCalls()[0]).toEqual({
      p_project: "p1",
      p_before: null,
      p_filters: {},
    });

    const person = screen.getByLabelText(history["filter.person"]);
    expect(await optionLabels(user, person)).toEqual([
      "Iedereen",
      "Petra Jansen",
      "Sven de Vries",
    ]);
    await pickOption(user, person, "Sven de Vries");
    await waitFor(() =>
      expect(historyCalls().at(-1)!.p_filters).toEqual({ person: "u7" }),
    );

    const kind = screen.getByLabelText(history["filter.kind"]);
    expect(await optionLabels(user, kind)).toEqual([
      "Alles",
      "Uitvragen en antwoorden",
      "Inplannen",
      "Dossiers en tekenen",
      "Project gewijzigd",
      "Ingetrokken en geannuleerd",
    ]);
    await pickOption(user, kind, "Inplannen");
    await waitFor(() =>
      expect(historyCalls().at(-1)!.p_filters).toEqual({
        person: "u7",
        group: "planning",
      }),
    );

    const when = screen.getByLabelText(history["filter.period"]);
    expect(await optionLabels(user, when)).toEqual([
      "Sinds het begin",
      "Laatste 7 dagen",
      "Laatste 30 dagen",
    ]);
    await pickOption(user, when, "Laatste 7 dagen");
    await waitFor(() =>
      expect(historyCalls().at(-1)!.p_filters).toEqual({
        person: "u7",
        group: "planning",
        from: addDays(today(), -6),
      }),
    );
    expect(router.state.location.search).toBe(
      "?persoon=u7&soort=planning&periode=week",
    );

    // Nothing found: the filtered empty state, and Alles wissen clears all.
    expect(
      await screen.findByText("Niets gevonden met deze filters"),
    ).toBeTruthy();
    expect(document.querySelector("[data-history]")).toBeNull();
    const resets = screen.getAllByRole("button", { name: "Alles wissen" });
    await user.click(resets.at(-1)!);
    await waitFor(() => expect(router.state.location.search).toBe(""));
    // The first answer is still in the cache: the list is back.
    expect(
      await findSentence(
        expected("booking.sent", {
          actor: "Petra Jansen",
          name: "Sven de Vries",
        }),
      ),
    ).toBeTruthy();
    expect(chosenOption(screen.getByLabelText(history["filter.person"]))).toBe("Iedereen");
  });

  it("never sends an outcome filter and shows no outcome word", async () => {
    const { historyCalls } = openTab(
      page([...historyKinds.map((kind) => row(kind)), edited]),
    );
    await waitFor(() =>
      expect(document.querySelectorAll("[data-history]").length).toBe(
        historyKinds.length + 1,
      ),
    );
    const tab = document.querySelector('[data-tab="history"]')!.textContent!;
    for (const word of [
      status["outcome.independent"],
      status["outcome.attention"],
      status["outcome.doubt"],
      "uitkomst",
    ]) {
      expect(tab.toLowerCase()).not.toContain(word.toLowerCase());
    }
    expect(historyCalls().every((c) => !("outcome" in c.p_filters))).toBe(true);
  });

  it("gives a project lead I2 and never asks the database", async () => {
    const { historyCalls } = openTab(
      page([row("project.created")]),
      "project_lead",
      { org_owner_name: "Olga de Wit" },
    );
    expect(await screen.findByText("Hier staat een hek voor")).toBeTruthy();
    expect(
      screen.getByText(
        "Dit is voor de eigenaar van Podium Noord. Dat is Olga de Wit.",
      ),
    ).toBeTruthy();
    expect(historyCalls()).toEqual([]);
  });

  it("gives I2 when the database refuses", async () => {
    openTab(null, "owner", { org_owner_name: "Olga de Wit" });
    expect(await screen.findByText("Hier staat een hek voor")).toBeTruthy();
  });
});
