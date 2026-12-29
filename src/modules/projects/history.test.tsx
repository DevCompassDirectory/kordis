// E4.4 Historie (step 2.17, FLOWS KE-15), inside the shell of the app, with a pretend Supabase. Which rows a
// company gets, that a lead gets null and that no answer value or outcome comes along is checked in the
// database (N194 and on); here what the tab shows and what it sends.
import {
  cleanup,
  fireEvent,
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
import { historyKinds, historyPageFrom } from "~/modules/projects/history";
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

const groupOf = (kind: string) =>
  kind.split(".")[0]!.replace("answer", "dossier");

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
      project_chain: { roots: [], referrals: [] },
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

/** The sentence of a kind as history.json writes it, with the values of the row filled in. */
function expected(kind: string, values: Record<string, string>) {
  const template = (history as Record<string, string>)[`event.${kind}`]!;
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
      fields: "Naam, Periode",
    };
    for (const kind of historyKinds) {
      const line = document.querySelector(`[data-history="r-${kind}"]`)!;
      expect(line.textContent).toContain(expected(kind, values));
      // The day stands once, in the band above the lines of that day; the line has the time.
      expect(
        line.closest("[data-history-day]")!.querySelector("h3")!.textContent,
      ).toBe("01-06-2099");
      expect(line.querySelector("time")!.textContent).toMatch(/^\d\d:\d\d$/);
    }
    expect(
      document.querySelector('[data-history="r-null"]')!.textContent,
    ).toContain("Iemand archiveerde het project");
    // The click-through: the job to his panel in Inhuur, the dossier to E8.
    const sent = within(
      document.querySelector('[data-history="r-booking.sent"]') as HTMLElement,
    );
    expect(
      sent.getByRole("link", { name: "Naar de klus" }).getAttribute("href"),
    ).toMatch(/^\/projecten\/p1\/team\?persoon=/);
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
    expect(screen.getByText(history.note)).toBeTruthy();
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
      line.getByText(
        "Petra Jansen wijzigde het project: Naam, Periode, Locatie, Werkland",
      ),
    ).toBeTruthy();
    const details = document.querySelector(
      '[data-history="r-edit"] details',
    ) as HTMLDetailsElement;
    expect(details.open).toBe(false);
    await user.click(line.getByText(history.changes));
    expect(details.open).toBe(true);
    const change = (field: string) =>
      document.querySelector(`[data-change="${field}"]`)!.textContent;
    expect(change("name")).toBe("NaamWas: Festival NoordIs nu: Festival Zuid");
    expect(change("period")).toBe(
      "PeriodeWas: 09-06-2099 tot en met 13-06-2099Is nu: 10-06-2099 tot en met 14-06-2099",
    );
    expect(change("location")).toBe(
      "LocatieWas: Ahoy, RotterdamIs nu: Strijp, Eindhoven",
    );
    expect(change("country")).toBe("WerklandWas: NederlandIs nu: België");
    // Only project.edited folds open.
    expect(
      document.querySelector('[data-history="r-project.created"] details'),
    ).toBeNull();
  });

  it("loads the earlier events after the last row", async () => {
    const cursor = { at: "2099-05-01T08:00:00Z", id: "r-old-cursor" };
    const { user, historyCalls } = openTab((args: { p_before: unknown }) =>
      args.p_before
        ? page([row("project.created", { id: "r-old" })])
        : page([row("booking.sent")], cursor),
    );
    await screen.findByText(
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
    await screen.findByText(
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

    await user.click(screen.getByRole("button", { name: /^Filter/ }));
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
      "Alle",
      "Project",
      "Rollen",
      "Klussen",
      "Afspraken",
      "Dossiers",
      "Documenten",
    ]);
    await pickOption(user, kind, "Klussen");
    await waitFor(() =>
      expect(historyCalls().at(-1)!.p_filters).toEqual({
        person: "u7",
        group: "booking",
      }),
    );

    fireEvent.change(screen.getByLabelText("Van"), {
      target: { value: "2099-06-01" },
    });
    await waitFor(() =>
      expect(historyCalls().at(-1)!.p_filters).toEqual({
        person: "u7",
        group: "booking",
        from: "2099-06-01",
      }),
    );
    expect(router.state.location.search).toBe(
      "?persoon=u7&soort=booking&periode.van=2099-06-01",
    );

    // Nothing found: the filtered empty state, and Wis de filters clears all.
    expect(
      await screen.findByText("Niets gevonden met deze filters"),
    ).toBeTruthy();
    expect(document.querySelector("[data-history]")).toBeNull();
    const resets = screen.getAllByRole("button", { name: "Wis de filters" });
    await user.click(resets.at(-1)!);
    await waitFor(() => expect(router.state.location.search).toBe(""));
    // The first answer is still in the cache: the list is back.
    expect(
      await screen.findByText(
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
    expect(await screen.findByText("Hier kun je niet bij")).toBeTruthy();
    expect(
      screen.getByText(
        "Dit is voor de eigenaar van Podium Noord. Dat is Olga de Wit.",
      ),
    ).toBeTruthy();
    expect(historyCalls()).toEqual([]);
  });

  it("gives I2 when the database refuses", async () => {
    openTab(null, "owner", { org_owner_name: "Olga de Wit" });
    expect(await screen.findByText("Hier kun je niet bij")).toBeTruthy();
  });
});
