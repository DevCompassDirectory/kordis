// E7 Dossiers, overzicht (step 2.17), inside the shell of the app, with a pretend Supabase and a pretend
// export-dossier. Who sees which dossier (the chain, the sole trader, the project lead) and that only
// dossier_overview filters on the outcome is checked in the database (0058, N194 and further); here that the
// filters go to the address and to the rpc, what a row says, and what Exporteren calls.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import DossiersPage from "~/modules/dossiers/pages/DossiersPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { chosenOption, pickOption } from "~/test/pickOption";

/**
 * A line whose dates each have a span of their own, so a date never breaks at its hyphens (E7 3). The first
 * day of a period in the same year is short, as in common.period: 11-06 tot en met 13-06-2099.
 */
const wholeLine = (line: string) => (_: string, el: Element | null) =>
  el?.tagName === "SPAN" &&
  el.textContent === line &&
  el.children.length > 0 &&
  [...el.children].every((c) =>
    /^\d{2}-\d{2}(-\d{4})?$/.test(c.textContent ?? ""),
  );

const p1 = "11111111-1111-4111-8111-111111111111";
const p2 = "22222222-2222-4222-8222-222222222222";

function row(id: string, extra: Record<string, unknown> = {}) {
  return {
    dossierId: id,
    bookingId: `b-${id}`,
    projectId: p1,
    projectName: "Festival Noord",
    startsOn: "2099-06-11",
    endsOn: "2099-06-13",
    personName: "Sven de Vries",
    businessName: "Sven Rigging",
    roles: ["Rigger", "Stagehand"],
    state: "locked",
    lockedAt: "2099-06-02T10:00:00Z",
    outcome: "independent",
    signature: { state: "signed", waiting: [] },
    replacedBy: null,
    replaces: null,
    ...extra,
  };
}

const projects = [
  { id: p1, name: "Festival Noord" },
  { id: p2, name: "Beurs Zuid" },
];

function overview(
  rows: Array<ReturnType<typeof row>>,
  extra: Record<string, unknown> = {},
) {
  const locked = rows.filter((r) => r.state === "locked");
  return {
    total: rows.length,
    locked: locked.length,
    lockedIds: locked.map((r) => r.dossierId),
    projects,
    rows,
    ...extra,
  };
}

interface Open {
  role?: string;
  entry?: string;
  data?: unknown;
  answer?: unknown;
  ended?: boolean;
}

function open({
  role = "planner",
  entry = "/dossiers",
  data = overview([row("d1")]),
  answer = {
    ok: true,
    data: { url: "https://storage/bundels.pdf", fileName: "dossiers.pdf" },
  },
  ended = false,
}: Open = {}) {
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
  const assign = vi.fn();
  vi.stubGlobal("location", { ...window.location, assign });
  const supabase = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", role)],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [
        {
          org_id: "a",
          module_key: "core",
          is_active: !ended,
          source: "subscription",
          valid_until: null,
        },
      ],
    },
    rpc: { admin_step: "none", dossier_overview: data },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/dossiers", Component: DossiersPage }],
      },
    ],
    { initialEntries: [entry] },
  );
  render(<RouterProvider router={router} />);
  const filters = () =>
    supabase.calls
      .filter((c) => c.name === "dossier_overview")
      .map((c) => (c.args as { p_org: string; p_filters: unknown }).p_filters);
  return { calls, assign, router, filters, supabase, user: userEvent.setup() };
}

const exportButton = async () =>
  (
    await screen.findAllByRole("button", { name: "Exporteren" })
  )[0]! as HTMLButtonElement;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("E7 de filters", () => {
  it("staan in het adres en gaan naar dossier_overview, ook de uitkomst", async () => {
    const { router, filters, user } = open();
    expect(await screen.findByText("Sven de Vries")).toBeTruthy();
    expect(filters()[0]).toEqual({});
    // The filters sit behind the button Filter (ARCHITECTUUR 3.115).
    await user.click(screen.getByRole("button", { name: /^Filter/ }));

    // Filtering on the outcome is here, and only here (E7 8).
    await pickOption(user, 
      screen.getByRole("combobox", { name: "Uitkomst" }),
      "Twijfel",
    );
    await waitFor(() =>
      expect(router.state.location.search).toContain("uitkomst=doubt"),
    );
    await waitFor(() => expect(filters().at(-1)).toEqual({ outcome: "doubt" }));

    await pickOption(user, 
      screen.getByRole("combobox", { name: "Project" }),
      "Beurs Zuid",
    );
    await pickOption(user, 
      screen.getByRole("combobox", { name: "Stand" }),
      "Concept",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Toon ook ingetrokken dossiers" }),
    );
    await user.type(
      screen.getByRole("textbox", { name: "Zoek op naam" }),
      "Sven",
    );
    await waitFor(() =>
      expect(filters().at(-1)).toEqual({
        outcome: "doubt",
        projectId: p2,
        state: "draft",
        withdrawn: true,
        search: "Sven",
      }),
    );
    const address = new URLSearchParams(router.state.location.search);
    expect(Object.fromEntries(address)).toEqual({
      uitkomst: "doubt",
      project: p2,
      stand: "draft",
      ingetrokken: "1",
      zoek: "Sven",
    });
  });

  it("uit het adres: de periode, en een waarde die geen keuze is telt niet", async () => {
    const { filters, user } = open({
      entry: `/dossiers?periode.van=2098-01-01&periode.tot=2099-12-31&project=${p1}&stand=raar&uitkomst=goed`,
    });
    expect(await screen.findByText("Sven de Vries")).toBeTruthy();
    expect(filters()[0]).toEqual({
      from: "2098-01-01",
      to: "2099-12-31",
      projectId: p1,
    });
    // Two filters come from the address: the period and the project.
    expect(
      screen.getByRole("button", { name: /^Filter/ }).textContent,
    ).toContain("2 aan");
    await user.click(screen.getByRole("button", { name: /^Filter/ }));
    expect(chosenOption(screen.getByRole("combobox", { name: "Project" }))).not.toBe("");
  });

  it("de telling: wat er is geselecteerd en hoeveel daarvan vastgelegd, geen totaal per uitkomst", async () => {
    open({
      data: overview([
        row("d1"),
        row("d2", { state: "draft", lockedAt: null, outcome: "doubt" }),
        row("d3"),
      ]),
    });
    expect(await screen.findByText("3 dossiers, 2 vastgelegd")).toBeTruthy();
    expect(screen.queryByText(/Twijfel:|\d+ Twijfel/)).toBeNull();
  });
});

describe("E7 een rij", () => {
  it("de persoon en zijn onderneming, het project en de dagen, de rollen, de stand, de uitkomst en de bevestiging", async () => {
    open({
      data: overview([
        row("d1"),
        row("d2", {
          personName: "Mila Bakker",
          businessName: null,
          state: "draft",
          lockedAt: null,
          outcome: null,
          signature: { state: "none", waiting: [] },
        }),
        row("d3", {
          personName: "Omar Haddad",
          outcome: "attention",
          signature: {
            state: "waiting",
            waiting: ["Omar Haddad", "Petra Jansen"],
          },
        }),
      ]),
    });
    const sven = (await screen.findByText("Sven de Vries")).closest("li")!;
    expect(
      within(sven)
        .getByRole("link", { name: "Sven de Vries" })
        .getAttribute("href"),
    ).toBe("/dossiers/d1");
    expect(within(sven).getByText("Sven Rigging")).toBeTruthy();
    expect(within(sven).getByText("Festival Noord")).toBeTruthy();
    expect(
      within(sven).getByText(wholeLine("11-06 tot en met 13-06-2099")),
    ).toBeTruthy();
    expect(within(sven).getByText("Rigger, Stagehand")).toBeTruthy();
    expect(
      within(sven).getByText(wholeLine("Vastgelegd op 02-06-2099")),
    ).toBeTruthy();
    expect(within(sven).getByText("Zelfstandig")).toBeTruthy();
    expect(within(sven).getByText("Getekend door jullie allebei")).toBeTruthy();

    const mila = screen.getByText("Mila Bakker").closest("li")!;
    expect(within(mila).getByText("Concept")).toBeTruthy();
    expect(within(mila).getByText("Nog geen uitkomst")).toBeTruthy();
    expect(mila.querySelector("[data-outcome]")).toBeNull();

    const omar = screen
      .getByText("Omar Haddad", { selector: "a" })
      .closest("li")!;
    expect(within(omar).getByText("Aandachtspunten")).toBeTruthy();
    expect(
      within(omar).getByText("Wacht op Omar Haddad, Petra Jansen"),
    ).toBeTruthy();
  });

  it("een ingetrokken dossier en het nieuwe verwijzen naar elkaar", async () => {
    open({
      entry: "/dossiers?ingetrokken=1",
      data: overview([
        row("d1", { state: "withdrawn", replacedBy: "d2" }),
        row("d2", {
          personName: "Sven de Vries",
          replaces: "d1",
          lockedAt: null,
          state: "draft",
          outcome: null,
        }),
      ]),
    });
    const replaced = await screen.findByRole("link", {
      name: "Vervangen door een nieuw dossier",
    });
    expect(replaced.getAttribute("href")).toBe("/dossiers/d2");
    expect(
      within(replaced.closest("li")!).getByText("Ingetrokken"),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Vervangt een ingetrokken dossier" })
        .getAttribute("href"),
    ).toBe("/dossiers/d1");
  });
});

describe("E7 leeg", () => {
  it("nog geen dossiers: zegt hoe een dossier ontstaat, met de knop naar de projecten, zonder filters of export", async () => {
    open({
      data: { total: 0, locked: 0, lockedIds: [], projects: [], rows: [] },
    });
    expect(await screen.findByText("Nog geen dossiers")).toBeTruthy();
    expect(
      screen.getByText("Een dossier ontstaat wanneer je iemand inhuurt."),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Naar projecten" }).getAttribute("href"),
    ).toBe("/projecten");
    expect(screen.queryByRole("combobox", { name: "Uitkomst" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
  });

  it("niets gevonden: een regel met de knop om de filters te wissen", async () => {
    const { router, filters, user } = open({
      entry: "/dossiers?zoek=Xavier&uitkomst=doubt",
      data: overview([]),
    });
    expect(
      await screen.findByText("Niets gevonden met deze filters"),
    ).toBeTruthy();
    expect(filters()[0]).toEqual({ search: "Xavier", outcome: "doubt" });
    const resets = screen.getAllByRole("button", { name: "Wis de filters" });
    await user.click(resets.at(-1)!);
    await waitFor(() => expect(router.state.location.search).toBe(""));
  });
});

describe("E7 mislukt", () => {
  it("de lijst kon niet worden geladen: zegt het, met opnieuw proberen", async () => {
    open({ data: new Error("refused") });
    // The query tries once more before it fails (queryClient).
    expect(
      await screen.findByText(
        "Dit kon niet worden geladen",
        {},
        { timeout: 3000 },
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
  });
});

describe("E7 exporteren", () => {
  it("alleen de vastgelegde dossiers gaan mee; tot 20 haalt de browser het bestand meteen", async () => {
    const { calls, assign, user } = open({
      data: overview([
        row("d1"),
        row("d2", { state: "draft", lockedAt: null, outcome: null }),
        row("d3"),
      ]),
    });
    await user.click(await exportButton());
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("2 dossiers exporteren")).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Je krijgt een bundel per vastgelegd dossier, in een bestand. Concepten gaan niet mee.",
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText("2 vastgelegde dossiers gaan mee."),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Exporteren" }),
    );
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://storage/bundels.pdf"),
    );
    expect(calls).toEqual([
      { name: "export-dossier", body: { dossierIds: ["d1", "d3"] } },
    ]);
    expect(await screen.findByText("De bundel staat klaar.")).toBeTruthy();
  });

  it("een grote export: de pagina zegt dat het bestand klaarstaat zodra het af is", async () => {
    const { assign, user } = open({
      answer: { ok: true, data: { busy: true } },
    });
    await user.click(await exportButton());
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Exporteren",
      }),
    );
    expect(
      await screen.findByText(
        "De bundels worden gemaakt. Je krijgt een melding als het bestand klaarstaat.",
      ),
    ).toBeTruthy();
    expect(assign).not.toHaveBeenCalled();
  });

  it("te groot en te vaak: zegt het", async () => {
    const { user } = open({
      answer: { ok: false, error: { code: "conflict", reason: "too_large" } },
    });
    await user.click(await exportButton());
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Exporteren",
      }),
    );
    expect(
      await screen.findByText(
        "Deze dossiers samen zijn te groot voor een bestand. Maak de selectie kleiner.",
      ),
    ).toBeTruthy();
    document.body.innerHTML = "";
    const again = open({
      answer: { ok: false, error: { code: "rate_limited", minutes: 12 } },
    });
    await again.user.click(await exportButton());
    await again.user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Exporteren",
      }),
    );
    expect(
      await screen.findByText(
        "Dat was te vaak achter elkaar. Probeer het over 12 minuten opnieuw.",
      ),
    ).toBeTruthy();
  });

  it("geen vastgelegd dossier, of meer dan 200: de knop staat er, uit, met de reden", async () => {
    open({ data: overview([row("d1", { state: "draft", lockedAt: null })]) });
    expect((await exportButton()).disabled).toBe(true);
    expect(
      screen.getAllByText("Er staat geen vastgelegd dossier in deze selectie.")
        .length,
    ).toBeGreaterThan(0);
    document.body.innerHTML = "";
    open({
      data: overview([row("d1")], {
        total: 240,
        locked: 201,
        lockedIds: Array.from({ length: 201 }, (_, i) => `l${i}`),
      }),
    });
    expect((await exportButton()).disabled).toBe(true);
    expect(
      screen.getAllByText(
        "Dit zijn er meer dan 200. Maak de selectie kleiner, bijvoorbeeld met een periode.",
      ).length,
    ).toBeGreaterThan(0);
  });

  it("een projectleider ziet de dossiers van zijn projecten, zonder de knop en zonder de regel na opzeggen", async () => {
    open({ role: "project_lead", ended: true });
    expect(await screen.findByText("Sven de Vries")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
    expect(
      screen.queryByText("Je kunt alle dossiers blijven lezen en exporteren."),
    ).toBeNull();
  });

  it("na opzeggen: de pagina werkt volledig, ook de export, en zegt het", async () => {
    open({ ended: true });
    expect(
      await screen.findByText(
        "Je kunt alle dossiers blijven lezen en exporteren.",
      ),
    ).toBeTruthy();
    expect((await exportButton()).disabled).toBe(false);
  });
});

describe("E7 de export staat klaar (?export=ready)", () => {
  it("haalt de laatste export op en de browser gaat erheen", async () => {
    const { calls, assign, user } = open({ entry: "/dossiers?export=ready" });
    expect(await screen.findByText("Je export staat klaar.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Export ophalen" }));
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://storage/bundels.pdf"),
    );
    expect(calls).toEqual([
      { name: "export-dossier", body: { latest: true, orgId: "a" } },
    ]);
  });

  it("ouder dan een dag of weg: zegt dat je opnieuw exporteert", async () => {
    const { assign, user } = open({
      entry: "/dossiers?export=ready",
      answer: { ok: false, error: { code: "conflict", reason: "gone" } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Export ophalen" }),
    );
    expect(
      await screen.findByText(
        "Deze export is er niet meer. Exporteer opnieuw.",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Export ophalen" })).toBeNull();
    expect(assign).not.toHaveBeenCalled();
  });
});
