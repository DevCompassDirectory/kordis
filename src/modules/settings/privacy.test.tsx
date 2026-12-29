// H7 Gegevens en privacy (step 2.18), inside the shell of the app, with a pretend Supabase and pretend
// export-my-data and request-account-deletion. What privacy_overview holds and who may see it is checked in
// the database (0059, N219 and further); here what each state of H7 5 shows and what the buttons call.
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { getSupabase, setSupabaseForTest } from "~/core/data/supabase";
import PrivacyPage from "~/modules/settings/pages/PrivacyPage";
import {
  copyIsBusy,
  copyWaitMs,
  type PrivacyOverview,
  subjectKey,
} from "~/modules/settings/privacy";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

function overview(extra: Partial<PrivacyOverview> = {}): PrivacyOverview {
  return {
    deletion: { requestedAt: null, dueAt: null, dueOn: null, deletedAt: null },
    blockers: [],
    accepted: [],
    sharing: [],
    support: { canGrantOrg: false, orgName: null, active: [], log: [] },
    copy: null,
    ...extra,
  };
}

interface Open {
  data?: unknown;
  /** The answer of each function, by name. */
  answers?: Record<string, unknown>;
  password?: string;
  kind?: "company" | "sole_trader";
  rpc?: Record<string, unknown>;
  /** The test runs on fake timers (vi.useFakeTimers before open). */
  fakeTimers?: boolean;
}

const okFunction = { ok: true, data: {} };

function open({
  data = overview(),
  answers = {},
  password = "het-goede-wachtwoord",
  kind = "sole_trader",
  rpc = {},
  fakeTimers = false,
}: Open = {}) {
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
      return new Response(JSON.stringify(answers[name] ?? okFunction));
    }),
  );
  const assign = vi.fn();
  vi.stubGlobal("location", { ...window.location, assign });
  let current = data;
  const supabase = fakeSupabase({
    user: { id: "u1", email: "sven@rigging.nl" },
    tables: {
      org_members: [
        membership(
          "a",
          kind === "company" ? "Podium Noord" : "Sven Rigging",
          kind,
          "owner",
        ),
      ],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      org_entitlements: [],
    },
    rpc: { admin_step: "none", privacy_overview: () => current, ...rpc },
  });
  // checkPassword signs in with the password (H1): the fake knows one right password.
  const signIns: string[] = [];
  (
    getSupabase()!.auth as unknown as Record<string, unknown>
  ).signInWithPassword = async ({ password: given }: { password: string }) => {
    signIns.push(given);
    return given === password
      ? { data: { user: { id: "u1" }, session: {} }, error: null }
      : {
          data: { user: null },
          error: { code: "invalid_credentials", status: 400 },
        };
  };
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/instellingen/privacy", Component: PrivacyPage }],
      },
    ],
    {
      initialEntries: ["/instellingen/privacy"],
    },
  );
  render(<RouterProvider router={router} />);
  const rpcCalls = (name: string) =>
    supabase.calls.filter((c) => c.name === name).map((c) => c.args);
  return {
    calls,
    assign,
    supabase,
    rpcCalls,
    signIns,
    setData: (next: unknown) => (current = next),
    user: userEvent.setup(
      fakeTimers ? { advanceTimers: vi.advanceTimersByTime } : {},
    ),
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const section = (title: string) =>
  screen.getByRole("heading", { name: title, level: 2 }).closest("section")!;

describe("H7 wat Kordis heeft en wie wat ziet", () => {
  it("de lijst per soort met de privacyverklaring, en p_org is de partij waarvoor hij werkt", async () => {
    const { rpcCalls } = open();
    expect(
      await screen.findByText("Je naam, e-mailadres en telefoonnummer"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Je klussen, afspraken, dossiers en getekende documenten",
      ),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Lees de privacyverklaring" })
        .getAttribute("href"),
    ).toBe("/privacy");
    expect(rpcCalls("privacy_overview")[0]).toEqual({ p_org: "a" });
  });

  it("delen met niemand: zegt dat een opdrachtgever het alleen tijdens een klus ziet", async () => {
    open();
    expect(
      await screen.findByText(
        "Je deelt je paspoort met niemand. Een opdrachtgever ziet het alleen tijdens een klus.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: "Wijzig dit bij de opdrachtgever" }),
    ).toBeNull();
  });

  it("delen met opdrachtgevers: elke naam met de link naar F9", async () => {
    open({
      data: overview({
        sharing: [
          { connectionId: "c1", orgName: "Podium Noord", clientId: "c1" },
          { connectionId: "c2", orgName: "Beurs Zuid", clientId: "c2" },
        ],
      }),
    });
    expect(await screen.findByText("Podium Noord")).toBeTruthy();
    expect(
      screen.getByText(
        "Deze opdrachtgevers zien je paspoort, ook als je geen klus voor ze hebt.",
      ),
    ).toBeTruthy();
    const links = screen.getAllByRole("link", {
      name: "Wijzig dit bij de opdrachtgever",
    });
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/opdrachtgevers/c1",
      "/opdrachtgevers/c2",
    ]);
  });
});

describe("H7 waar je mee akkoord ging", () => {
  it("leeg", async () => {
    open();
    await screen.findByText("Waar je mee akkoord ging");
    expect(
      within(section("Waar je mee akkoord ging")).getByText(
        "Hier staat nog niets.",
      ),
    ).toBeTruthy();
  });

  it("elke regel met het document, de versie en de datum", async () => {
    open({
      data: overview({
        accepted: [
          {
            document: "privacy",
            version: "2026-11",
            acceptedAt: "2026-12-01T10:00:00Z",
          },
          {
            document: "terms",
            version: "2026-10",
            acceptedAt: "2026-11-15T10:00:00Z",
          },
        ],
      }),
    });
    expect(
      await screen.findByText(
        "Privacyverklaring, versie 2026-11, op 01-12-2026",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Voorwaarden, versie 2026-10, op 15-11-2026"),
    ).toBeTruthy();
  });
});

describe("H7 een kopie", () => {
  it("vragen: export-my-data met een leeg verzoek, dan wordt hij gemaakt en is de knop uit", async () => {
    const { calls, user } = open({
      answers: { "export-my-data": { ok: true, data: { busy: true } } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Vraag een kopie" }),
    );
    expect(
      await screen.findByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeTruthy();
    expect(calls).toEqual([{ name: "export-my-data", body: {} }]);
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("klaar: tot welke dag, en Kopie bewaren haalt de nieuwste met latest", async () => {
    const { calls, assign, user } = open({
      data: overview({
        copy: {
          createdAt: "2026-12-20T10:00:00Z",
          until: "2026-12-27T10:00:00Z",
        },
      }),
      answers: {
        "export-my-data": {
          ok: true,
          data: {
            url: "https://files.test/kopie.pdf",
            fileName: "kordis-gegevens-2026-12-20.pdf",
            until: "2026-12-27T10:00:00Z",
          },
        },
      },
    });
    expect(
      await screen.findByText("Je kopie staat klaar tot 27-12-2026."),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Kopie bewaren" }));
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://files.test/kopie.pdf"),
    );
    expect(calls).toEqual([{ name: "export-my-data", body: { latest: true } }]);
  });

  it("weg: zegt het, en een nieuwe kan worden gevraagd", async () => {
    const { assign, user } = open({
      data: overview({
        copy: {
          createdAt: "2026-12-20T10:00:00Z",
          until: "2026-12-27T10:00:00Z",
        },
      }),
      answers: {
        "export-my-data": {
          ok: false,
          error: { code: "conflict", reason: "gone" },
        },
      },
    });
    await user.click(
      await screen.findByRole("button", { name: "Kopie bewaren" }),
    );
    expect(
      await screen.findByText("Deze kopie is er niet meer. Vraag een nieuwe."),
    ).toBeTruthy();
    expect(assign).not.toHaveBeenCalled();
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
  });

  const ready = {
    createdAt: "2026-12-20T10:00:00Z",
    until: "2026-12-27T10:00:00Z",
  };
  const advance = (ms: number) =>
    act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

  it("terwijl hij wordt gemaakt blijft de vorige kopie met Kopie bewaren, alleen Vraag een kopie is uit", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = open({
      fakeTimers: true,
      data: overview({ copy: ready }),
      answers: { "export-my-data": { ok: true, data: { busy: true } } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Vraag een kopie" }),
    );
    expect(
      await screen.findByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Je kopie staat klaar tot 27-12-2026."),
    ).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: "Kopie bewaren",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("een nieuwere kopie maakt het af: de pagina vraagt opnieuw tot hij er is", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { setData, user } = open({
      fakeTimers: true,
      data: overview({ copy: ready }),
      answers: { "export-my-data": { ok: true, data: { busy: true } } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Vraag een kopie" }),
    );
    await screen.findByText(
      "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
    );
    setData(
      overview({
        copy: {
          createdAt: "2026-12-23T10:00:00Z",
          until: "2026-12-30T10:00:00Z",
        },
      }),
    );
    await advance(5000);
    expect(
      await screen.findByText("Je kopie staat klaar tot 30-12-2026."),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeNull();
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
    await advance(copyWaitMs);
    expect(
      screen.queryByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeNull();
  });

  it("na twee minuten zonder nieuwe kopie: stopt met vragen, zegt dat het niet lukte, en de vorige staat er nog", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { calls, rpcCalls, user } = open({
      fakeTimers: true,
      data: overview({ copy: ready }),
      answers: { "export-my-data": { ok: true, data: { busy: true } } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Vraag een kopie" }),
    );
    await screen.findByText(
      "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
    );
    await advance(copyWaitMs - 1000);
    expect(
      screen.queryByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeNull();
    expect(rpcCalls("privacy_overview").length).toBeGreaterThan(10);
    await advance(1000);
    expect(
      await screen.findByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeNull();
    expect(
      screen.getByText("Je kopie staat klaar tot 27-12-2026."),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Kopie bewaren" })).toBeTruthy();
    const asked = rpcCalls("privacy_overview").length;
    await advance(30_000);
    expect(rpcCalls("privacy_overview").length).toBe(asked);
    const again = screen.getByRole("button", {
      name: "Vraag een kopie",
    }) as HTMLButtonElement;
    expect(again.disabled).toBe(false);
    await user.click(again);
    expect(
      await screen.findByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeNull();
    expect(calls.filter((c) => c.name === "export-my-data")).toHaveLength(2);
  });

  it("na twee minuten zonder kopie ervoor: alleen de melding en de knop", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = open({
      fakeTimers: true,
      answers: { "export-my-data": { ok: true, data: { busy: true } } },
    });
    await user.click(
      await screen.findByRole("button", { name: "Vraag een kopie" }),
    );
    await screen.findByText(
      "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
    );
    await advance(copyWaitMs);
    expect(
      await screen.findByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Kopie bewaren" })).toBeNull();
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
  });

  it("gemaakt tot een nieuwere kopie er is dan die ervoor", () => {
    const old = {
      createdAt: "2026-12-01T10:00:00Z",
      until: "2026-12-08T10:00:00Z",
    };
    expect(copyIsBusy(null, { copy: null })).toBe(false);
    expect(copyIsBusy({ since: null }, { copy: null })).toBe(true);
    expect(copyIsBusy({ since: null }, { copy: old })).toBe(false);
    expect(copyIsBusy({ since: old.createdAt }, { copy: old })).toBe(true);
    expect(
      copyIsBusy(
        { since: old.createdAt },
        {
          copy: {
            createdAt: "2026-12-23T10:00:00Z",
            until: "2026-12-30T10:00:00Z",
          },
        },
      ),
    ).toBe(false);
    // The copy from before is gone or expired: still waiting for a newer one.
    expect(copyIsBusy({ since: old.createdAt }, { copy: null })).toBe(true);
    // An older copy is no newer one.
    expect(
      copyIsBusy(
        { since: old.createdAt },
        {
          copy: {
            createdAt: "2026-11-30T10:00:00Z",
            until: "2026-12-07T10:00:00Z",
          },
        },
      ),
    ).toBe(true);
    // The same moment written another way is the copy from before; a later one in another zone is newer.
    expect(
      copyIsBusy(
        { since: "2026-12-01T10:00:00Z" },
        { copy: { createdAt: "2026-12-01T11:00:00+01:00", until: "x" } },
      ),
    ).toBe(true);
    expect(
      copyIsBusy(
        { since: "2026-12-01T10:00:00.000000+00:00" },
        { copy: { createdAt: "2026-12-01T10:00:00.5+00:00", until: "x" } },
      ),
    ).toBe(false);
    expect(
      copyIsBusy(
        { since: "2026-12-01T10:00:00Z" },
        { copy: { createdAt: "2026-12-01T10:30:00+01:00", until: "x" } },
      ),
    ).toBe(true);
  });

  it("de vorige kopie is weg en er wordt een nieuwe gevraagd: hij blijft gemaakt worden en de pagina vraagt opnieuw", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { setData, rpcCalls, user } = open({
      fakeTimers: true,
      data: overview({ copy: ready }),
      answers: {
        "export-my-data": {
          ok: false,
          error: { code: "conflict", reason: "gone" },
        },
      },
    });
    await user.click(
      await screen.findByRole("button", { name: "Kopie bewaren" }),
    );
    expect(
      await screen.findByText("Deze kopie is er niet meer. Vraag een nieuwe."),
    ).toBeTruthy();
    // Asking for a new one works; from now on the overview has no copy, until the new one is there.
    setData(overview({ copy: null }));
    const answers = { ok: true, data: { busy: true } };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(answers))),
    );
    await user.click(screen.getByRole("button", { name: "Vraag een kopie" }));
    expect(
      await screen.findByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeTruthy();
    await advance(5000);
    expect(
      screen.queryByText("Je kopie staat klaar tot 27-12-2026."),
    ).toBeNull();
    const asked = rpcCalls("privacy_overview").length;
    await advance(20_000);
    expect(rpcCalls("privacy_overview").length).toBeGreaterThan(asked);
    expect(
      screen.getByText(
        "Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat.",
      ),
    ).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: "Vraag een kopie",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(
      screen.queryByText("Dat is niet gelukt. Probeer het opnieuw."),
    ).toBeNull();
  });
});

describe("H7 meekijken door Kordis", () => {
  it("geven voor zijn eigen gegevens, met het aantal dagen", async () => {
    const { rpcCalls, user } = open();
    expect(await screen.findByText("Kordis kijkt nu niet mee.")).toBeTruthy();
    expect(screen.getByText("Dit geldt voor je eigen gegevens.")).toBeTruthy();
    expect(screen.getByText("We hebben niets geopend.")).toBeTruthy();
    await pickOption(user, 
      screen.getByRole("combobox", { name: "Voor hoeveel dagen" }),
      "3",
    );
    await user.click(screen.getByRole("button", { name: "Toestemming geven" }));
    await waitFor(() =>
      expect(rpcCalls("grant_support_access")).toEqual([
        { target_org: null, days: 3 },
      ]),
    );
  });

  it("de eigenaar van een bedrijf geeft het voor het bedrijf", async () => {
    const { rpcCalls, user } = open({
      kind: "company",
      data: overview({
        support: {
          canGrantOrg: true,
          orgName: "Podium Noord",
          active: [],
          log: [],
        },
      }),
    });
    expect(
      await screen.findByText(
        "Dit geldt voor Podium Noord. Alleen de eigenaar kan dit geven.",
      ),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Toestemming geven" }));
    await waitFor(() =>
      expect(rpcCalls("grant_support_access")).toEqual([
        { target_org: "a", days: 7 },
      ]),
    );
  });

  it("actief: tot wanneer, intrekken, en wat er is geopend", async () => {
    const { rpcCalls, user } = open({
      data: overview({
        support: {
          canGrantOrg: false,
          orgName: null,
          active: [
            {
              id: "g1",
              orgId: null,
              orgName: null,
              validUntil: "2026-12-28T10:00:00Z",
            },
          ],
          log: [
            {
              id: "l1",
              occurredAt: "2026-12-22T09:00:00Z",
              subject: "dossiers",
            },
            {
              id: "l2",
              occurredAt: "2026-12-21T09:00:00Z",
              subject: "work_roles",
            },
          ],
        },
      }),
    });
    expect(
      await screen.findByText("Kordis mag meekijken tot 28-12-2026."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Toestemming geven" }),
    ).toBeNull();
    expect(screen.getByText("22-12-2026: een dossier")).toBeTruthy();
    expect(screen.getByText("21-12-2026: je gegevens")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Toestemming intrekken" }),
    );
    await waitFor(() =>
      expect(rpcCalls("revoke_support_access")).toEqual([
        { target_grant: "g1" },
      ]),
    );
    expect(
      await screen.findByText("De toestemming is ingetrokken."),
    ).toBeTruthy();
  });

  it("een id van de log als getal breekt de pagina niet", async () => {
    open({
      data: {
        ...overview(),
        support: {
          canGrantOrg: false,
          orgName: null,
          active: [],
          log: [
            { id: 7, occurredAt: "2026-12-22T09:00:00Z", subject: "bookings" },
          ],
        },
      },
    });
    expect(await screen.findByText("22-12-2026: een klus")).toBeTruthy();
  });

  it("elke actieve toestemming zegt waarvoor hij geldt", async () => {
    open({
      kind: "company",
      data: overview({
        support: {
          canGrantOrg: true,
          orgName: "Podium Noord",
          active: [
            {
              id: "g1",
              orgId: "a",
              orgName: "Podium Noord",
              validUntil: "2026-12-28T10:00:00Z",
            },
            {
              id: "g2",
              orgId: null,
              orgName: null,
              validUntil: "2026-12-26T10:00:00Z",
            },
          ],
          log: [],
        },
      }),
    });
    const rows = (
      await screen.findAllByRole("button", { name: "Toestemming intrekken" })
    ).map((button) => button.closest("li")!);
    const [orgRow, ownRow] = [rows[0]!, rows[1]!];
    expect(
      within(orgRow).getByText("Kordis mag meekijken tot 28-12-2026."),
    ).toBeTruthy();
    expect(
      within(orgRow).getByText(
        "Dit geldt voor Podium Noord. Alleen de eigenaar kan dit geven.",
      ),
    ).toBeTruthy();
    expect(
      within(ownRow).getByText("Kordis mag meekijken tot 26-12-2026."),
    ).toBeTruthy();
    expect(
      within(ownRow).getByText("Dit geldt voor je eigen gegevens."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Toestemming geven" }),
    ).toBeNull();
    expect(screen.queryByText("Kordis kijkt nu niet mee.")).toBeNull();
  });

  it("alleen zijn eigen gegevens zijn actief: de eigenaar kan het nog voor het bedrijf geven", async () => {
    const { rpcCalls, user } = open({
      kind: "company",
      data: overview({
        support: {
          canGrantOrg: true,
          orgName: "Podium Noord",
          active: [
            {
              id: "g2",
              orgId: null,
              orgName: null,
              validUntil: "2026-12-26T10:00:00Z",
            },
          ],
          log: [],
        },
      }),
    });
    const row = (
      await screen.findByRole("button", { name: "Toestemming intrekken" })
    ).closest("li")!;
    expect(
      within(row).getByText("Dit geldt voor je eigen gegevens."),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Dit geldt voor Podium Noord. Alleen de eigenaar kan dit geven.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("Kordis kijkt nu niet mee.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Toestemming geven" }));
    await waitFor(() =>
      expect(rpcCalls("grant_support_access")).toEqual([
        { target_org: "a", days: 7 },
      ]),
    );
  });

  it("alleen het bedrijf is actief en hij mag het niet geven: hij kan het voor zijn eigen gegevens geven", async () => {
    const { rpcCalls, user } = open({
      data: overview({
        support: {
          canGrantOrg: false,
          orgName: null,
          active: [
            {
              id: "g1",
              orgId: "a",
              orgName: "Sven Rigging",
              validUntil: "2026-12-28T10:00:00Z",
            },
          ],
          log: [],
        },
      }),
    });
    const row = (
      await screen.findByRole("button", { name: "Toestemming intrekken" })
    ).closest("li")!;
    expect(
      within(row).getByText(
        "Dit geldt voor Sven Rigging. Alleen de eigenaar kan dit geven.",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Dit geldt voor je eigen gegevens.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Toestemming geven" }));
    await waitFor(() =>
      expect(rpcCalls("grant_support_access")).toEqual([
        { target_org: null, days: 7 },
      ]),
    );
  });

  it("een onbekende tabel is je gegevens", () => {
    expect(subjectKey("bookings")).toBe("privacy.support.what.bookings");
    expect(subjectKey("audit_log")).toBe("privacy.support.what.other");
  });
});

const openDelete = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole("button", { name: "Verwijderen" }));
  return screen.getByRole("dialog");
};

describe("H7 account verwijderen", () => {
  it("zegt eerst wat weggaat, wat blijft en waarom", async () => {
    const { user } = open();
    const dialog = await openDelete(user);
    expect(
      within(dialog).getByText("Lees eerst wat er weggaat en wat blijft."),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Je paspoort, certificaten, intake en voorwaarden gaan weg.",
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText("Je account en je toegang gaan weg."),
    ).toBeTruthy();
    const items = within(dialog)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    const business = items.findIndex((item) =>
      item?.startsWith("Heb je een eenmanszaak in Kordis"),
    );
    expect(business).toBe(
      items.indexOf("Je account en je toegang gaan weg.") + 1,
    );
    expect(items[business]).toContain(
      "De naam, het KvK-nummer en het btw-nummer blijven",
    );
    expect(
      within(dialog).getByText(/Je naam blijft daarin staan./),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Een getekend dossier is van twee partijen. Daarom kan niet alles weg.",
      ),
    ).toBeTruthy();
  });

  it("zonder bevestiging gebeurt er niets", async () => {
    const { calls, signIns, user } = open();
    const dialog = await openDelete(user);
    await user.type(
      within(dialog).getByLabelText("Je wachtwoord"),
      "het-goede-wachtwoord",
    );
    const submit = within(dialog).getByRole("button", {
      name: "Verwijderen aanvragen",
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    await user.click(submit);
    expect(signIns).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("een verkeerd wachtwoord roept geen functie aan", async () => {
    const { calls, signIns, user } = open();
    const dialog = await openDelete(user);
    await user.click(
      within(dialog).getByRole("checkbox", {
        name: "Ik heb gelezen wat er weggaat en wat blijft.",
      }),
    );
    await user.type(
      within(dialog).getByLabelText("Je wachtwoord"),
      "fout-wachtwoord",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Verwijderen aanvragen" }),
    );
    expect(
      await within(dialog).findByText("Dit wachtwoord klopt niet."),
    ).toBeTruthy();
    expect(signIns).toEqual(["fout-wachtwoord"]);
    expect(calls).toEqual([]);
  });

  it("met het goede wachtwoord: request-account-deletion, en daarna de regel bovenaan", async () => {
    const { calls, setData, user } = open({
      answers: {
        "request-account-deletion": { ok: true, data: { dueOn: "2027-01-06" } },
      },
    });
    const dialog = await openDelete(user);
    await user.click(
      within(dialog).getByRole("checkbox", {
        name: "Ik heb gelezen wat er weggaat en wat blijft.",
      }),
    );
    await user.type(
      within(dialog).getByLabelText("Je wachtwoord"),
      "het-goede-wachtwoord",
    );
    setData(
      overview({
        deletion: {
          requestedAt: "2026-12-23T10:00:00Z",
          dueAt: "2027-01-05T23:00:00Z",
          dueOn: "2027-01-06",
          deletedAt: null,
        },
      }),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Verwijderen aanvragen" }),
    );
    expect(
      await screen.findByText(
        "Je account wordt verwijderd op 06-01-2027. Tot die dag kun je het terugdraaien.",
      ),
    ).toBeTruthy();
    expect(calls).toEqual([{ name: "request-account-deletion", body: {} }]);
  });

  it("kan nog niet: zegt wat er eerst moet, en vraagt niets", async () => {
    const { calls, user } = open({
      data: overview({
        blockers: [
          { code: "running_job", count: 2 },
          { code: "open_hiring", count: 1 },
          { code: "company_owner", orgName: "Podium Noord" },
        ],
      }),
    });
    const dialog = await openDelete(user);
    expect(within(dialog).getByText("Verwijderen kan nog niet")).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Je hebt 2 klussen die nog lopen. Rond ze af of trek je terug.",
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Er loopt nog een klus bij een onderneming waarvan je eigenaar bent. Rond hem af of annuleer hem.",
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        "Je bent de enige eigenaar van Podium Noord. Draag het eigenaarschap over of zeg op.",
      ),
    ).toBeTruthy();
    expect(within(dialog).queryByLabelText("Je wachtwoord")).toBeNull();
    const submit = within(dialog).getByRole("button", {
      name: "Verwijderen aanvragen",
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    await user.click(submit);
    expect(calls).toEqual([]);
  });

  it("aangevraagd: de regel met de dag en Toch niet, zonder de knop om te verwijderen", async () => {
    const { rpcCalls, setData, user } = open({
      data: overview({
        deletion: {
          requestedAt: "2026-12-23T10:00:00Z",
          dueAt: "2027-01-05T23:00:00Z",
          dueOn: "2027-01-06",
          deletedAt: null,
        },
      }),
    });
    expect(
      await screen.findByText(
        "Je account wordt verwijderd op 06-01-2027. Tot die dag kun je het terugdraaien.",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Verwijderen" })).toBeNull();
    expect(
      screen.queryByText(
        "Er is een klus bijgekomen. Je account wordt verwijderd als die klus voorbij is.",
      ),
    ).toBeNull();
    setData(overview());
    await user.click(screen.getByRole("button", { name: "Toch niet" }));
    expect(
      await screen.findByText("Je account wordt niet verwijderd."),
    ).toBeTruthy();
    expect(rpcCalls("cancel_account_deletion")).toEqual([{}]);
    expect(
      await screen.findByRole("button", { name: "Verwijderen" }),
    ).toBeTruthy();
  });

  it("aangevraagd, en er kwam een klus bij: het wacht op die klus", async () => {
    open({
      data: overview({
        deletion: {
          requestedAt: "2026-12-23T10:00:00Z",
          dueAt: "2027-01-05T23:00:00Z",
          dueOn: "2027-01-06",
          deletedAt: null,
        },
        blockers: [{ code: "running_job", count: 1 }],
      }),
    });
    expect(
      await screen.findByText(
        "Er is een klus bijgekomen. Je account wordt verwijderd als die klus voorbij is.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Je hebt een klus die nog loopt. Rond hem af of trek je terug.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Toch niet" })).toBeTruthy();
  });

  it("aangevraagd, en er loopt een klus bij zijn onderneming: het wacht, met die regel", async () => {
    open({
      data: overview({
        deletion: {
          requestedAt: "2026-12-23T10:00:00Z",
          dueAt: "2027-01-05T23:00:00Z",
          dueOn: "2027-01-06",
          deletedAt: null,
        },
        blockers: [
          { code: "open_hiring", count: 2 },
          { code: "company_owner", orgName: "Podium Noord" },
        ],
      }),
    });
    expect(
      await screen.findByText(
        "Er is een klus bijgekomen. Je account wordt verwijderd als die klus voorbij is.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Er lopen nog 2 klussen bij een onderneming waarvan je eigenaar bent. Rond ze af of annuleer ze.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Je bent de enige eigenaar van Podium Noord. Draag het eigenaarschap over of zeg op.",
      ),
    ).toBeTruthy();
  });

  it("aangevraagd, en alleen de eigenaar houdt het tegen: alleen die regel", async () => {
    open({
      data: overview({
        deletion: {
          requestedAt: "2026-12-23T10:00:00Z",
          dueAt: "2027-01-05T23:00:00Z",
          dueOn: "2027-01-06",
          deletedAt: null,
        },
        blockers: [{ code: "company_owner", orgName: "Podium Noord" }],
      }),
    });
    expect(
      await screen.findByText(
        "Je bent de enige eigenaar van Podium Noord. Draag het eigenaarschap over of zeg op.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        "Er is een klus bijgekomen. Je account wordt verwijderd als die klus voorbij is.",
      ),
    ).toBeNull();
    expect(screen.queryByText("Verwijderen kan nog niet")).toBeNull();
  });
});
