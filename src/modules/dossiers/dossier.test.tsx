// E8 Dossierdetail (step 2.10, ARCHITECTUUR 3.71), inside the shell of the app, with a pretend Supabase and
// pretend functions. That the zzp'er cannot read a draft and who may decide is checked in the database
// (N139 to N143); here what each viewer sees and does.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { waysOut } from "~/modules/dossiers/dossier";
import DossierPage from "~/modules/dossiers/pages/DossierPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const answer = (number: number, extra: Record<string, unknown> = {}) => ({
  number,
  question: `Vraag ${number}`,
  answer: `Antwoord ${number}`,
  note: null,
  source: "role",
  roleName: "Rigger",
  roleValues: [],
  ...extra,
});

function dossier(extra: Record<string, unknown> = {}) {
  return {
    id: "d1",
    state: "draft",
    viewer: "manager",
    bookingId: "b1",
    bookingState: "accepted",
    projectId: "p1",
    projectName: "Festival Noord",
    personName: "Sven de Vries",
    orgName: "Podium Noord",
    startsOn: "2099-06-11",
    endsOn: "2099-06-13",
    isChain: false,
    roles: ["Rigger"],
    outcome: "attention",
    confirmedBy: "Petra",
    confirmedAt: "2099-06-01T10:00:00Z",
    lockedBy: null,
    lockedAt: null,
    withdrawnBy: null,
    withdrawnAt: null,
    withdrawnReason: null,
    newDossierId: null,
    proceeded: false,
    source: {
      version: "2027.1",
      note: "Belastingdienst, webmodule",
      url: null,
      lastCheckedAt: "2026-12-01",
    },
    terms: {
      values: null,
      agreementName: null,
      agreementFrom: null,
      agreementSignedAt: null,
    },
    decisions: [],
    viewerName: "Petra Jansen",
    snapshotHash: null,
    facts: null,
    documents: [],
    viewpoints: [
      {
        key: "nature_duration",
        name: "Aard en duur",
        direction: "independent",
        note: null,
        includeClause: false,
        clause: null,
        questions: [answer(1)],
      },
      {
        key: "entrepreneurship",
        name: "Ondernemerschap",
        direction: "employment",
        note: null,
        includeClause: false,
        clause: "De opdrachtnemer werkt voor [wie].",
        questions: [answer(12, { source: "person", roleName: null })],
      },
    ],
    ...extra,
  };
}

function functions(
  answerFor: (name: string, body: Record<string, unknown>) => unknown,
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
      return new Response(JSON.stringify(answerFor(name, body)));
    }),
  );
  return calls;
}

function open(rpc: Record<string, unknown>) {
  const fake = fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", "planner")],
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
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/dossiers/:id", Component: DossierPage },
          { path: "/projecten/:id/dossiers", Component: () => <p>dossiers</p> },
        ],
      },
    ],
    { initialEntries: ["/dossiers/d1"] },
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

describe("E8 Dossierdetail", () => {
  it("rechtstreeks contracteren alleen in een keten", () => {
    expect(waysOut(false)).not.toContain("contract_directly");
    expect(waysOut(true)).toContain("contract_directly");
  });

  it("nog niet afgerond: zegt wat er nodig is en verwijst naar afronden", async () => {
    open({ dossier_view: dossier({ outcome: null, viewpoints: [] }) });
    expect(
      await screen.findByText("Dit dossier is nog niet afgerond."),
    ).toBeTruthy();
    // The way on is the handling of the page: top right, and on a phone in the bar.
    const links = screen.getAllByRole("link", { name: "Naar afronden" });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links)
      expect(link.getAttribute("href")).toBe("/dossiers/d1/afronden");
  });

  it("aandachtspunten: herkomst van elk antwoord, en opnemen pas zonder haken", async () => {
    const { user, calls } = open({
      dossier_view: dossier(),
      set_viewpoint_note: "ok",
    });
    expect(await screen.findByText("Wat aandacht vraagt")).toBeTruthy();
    expect(screen.getByText("Overgenomen van de rol Rigger")).toBeTruthy();
    expect(screen.getByText("Per persoon beantwoord")).toBeTruthy();
    expect(
      screen.queryByLabelText("Opnemen in de opdrachtbevestiging"),
    ).toBeNull();
    const clause = screen.getByLabelText(
      "Voorgestelde afspraak voor de opdrachtbevestiging",
    );
    await user.clear(clause);
    await user.type(clause, "De opdrachtnemer werkt ook voor anderen.");
    await user.click(
      screen.getByLabelText("Opnemen in de opdrachtbevestiging"),
    );
    await user.type(
      screen.getByLabelText("Toelichting bij dit gezichtspunt"),
      "Hij heeft drie klanten",
    );
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "set_viewpoint_note")?.args).toEqual({
        p_dossier: "d1",
        p_viewpoint: "entrepreneurship",
        p_note: "Hij heeft drie klanten",
        p_include: true,
        p_clause: "De opdrachtnemer werkt ook voor anderen.",
      }),
    );
  });

  it("bij elk antwoord hoe het bevestigd is, en bij vraag 7 welke afspraak op het scherm stond (P.11a)", async () => {
    const seen = {
      termsBy: "Sven de Vries",
      adjustedBy: "Podium Noord",
      deviates: false,
      rateUnit: "day",
      rateCents: 36000,
      fingerprint: "x",
    };
    const by = {
      confirmedBy: "Petra Jansen",
      confirmedAt: "2099-06-01T10:00:00Z",
    };
    const viewpoints = [
      {
        key: "nature_duration",
        name: "Aard en duur",
        direction: "independent",
        note: null,
        includeClause: false,
        clause: null,
        questions: [
          answer(1, { confirmedHow: "all_role", ...by }),
          answer(7, {
            confirmedHow: "all_person",
            fact: "terms_origin",
            factsSeen: seen,
            ...by,
          }),
        ],
      },
      {
        key: "entrepreneurship",
        name: "Ondernemerschap",
        direction: "independent",
        note: null,
        includeClause: false,
        clause: null,
        questions: [answer(12, { source: "person", roleName: null })],
      },
    ];
    open({ dossier_view: dossier({ viewpoints }) });
    expect(
      await screen.findByText(
        /^Bevestigd voor meer mensen van de rol Rigger tegelijk, door Petra Jansen op/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /^Bevestigd met Ik heb alles gelezen, door Petra Jansen op/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Op het scherm stond de afspraak: De voorwaarden zijn ingebracht door Sven de Vries. Podium Noord heeft ze aangepast.",
      ),
    ).toBeTruthy();
    // An answer from before P.11a says nothing about how.
    expect(document.querySelectorAll("[data-confirmed-how]")).toHaveLength(2);
  });

  it("twijfel: een besluit kan pas met een motivering", async () => {
    const { user, calls } = open({
      dossier_view: dossier({ outcome: "doubt" }),
      record_dossier_decision: "ok",
    });
    expect(
      await screen.findByText("Er is eerst een besluit nodig"),
    ).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: /^Toch doorgaan/ }));
    await user.click(
      screen.getByRole("button", { name: "Besluit vastleggen" }),
    );
    expect(
      await screen.findByText(
        "Schrijf een motivering. Zonder kan het besluit niet worden vastgelegd.",
      ),
    ).toBeTruthy();
    expect(calls.some((c) => c.name === "record_dossier_decision")).toBe(false);
    await user.type(
      screen.getByLabelText("Motivering"),
      "Hij levert het resultaat zelf op",
    );
    await user.click(
      screen.getByRole("button", { name: "Besluit vastleggen" }),
    );
    await waitFor(() =>
      expect(
        calls.find((c) => c.name === "record_dossier_decision")?.args,
      ).toEqual({
        p_dossier: "d1",
        p_decision: "proceed",
        p_rationale: "Hij levert het resultaat zelf op",
      }),
    );
  });

  it("afzien legt het besluit vast en annuleert de klus met de motivering als reden", async () => {
    const fns = functions(() => ({ ok: true, data: { bookingId: "b1" } }));
    const { user, router } = open({
      dossier_view: dossier({ outcome: "doubt" }),
      record_dossier_decision: "ok",
    });
    await user.click(await screen.findByRole("radio", { name: /^Afzien/ }));
    await user.type(screen.getByLabelText("Motivering"), "Te veel in dienst");
    await user.click(
      screen.getByRole("button", { name: "Besluit vastleggen" }),
    );
    await waitFor(() =>
      expect(fns.at(-1)).toEqual({
        name: "cancel-booking",
        body: { bookingId: "b1", reason: "Te veel in dienst" },
      }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/projecten/p1/dossiers"),
    );
  });

  it("de projectleider ziet alles, maar beslist en trekt niet in", async () => {
    open({
      dossier_view: dossier({ outcome: "doubt", viewer: "project_lead" }),
    });
    expect(
      await screen.findByText("Vastleggen kan pas na een besluit."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Besluit vastleggen" }),
    ).toBeNull();
    // Intrekken stands in Meer, and who leads the project has no Meer.
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
    expect(
      screen.queryByRole("menuitem", { name: "Dossier intrekken" }),
    ).toBeNull();
    expect(
      screen.getAllByText(
        "Vastleggen, intrekken en exporteren doet een planner of de eigenaar.",
      ).length,
    ).toBeGreaterThan(0);
  });

  it("de zzp'er leest het vastgelegde dossier zonder knoppen", async () => {
    open({
      dossier_view: dossier({
        viewer: "worker",
        state: "locked",
        lockedBy: "Petra",
        lockedAt: "2099-06-02T10:00:00Z",
      }),
    });
    expect(
      await screen.findByText("Je leest hier hetzelfde als Podium Noord."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Opslaan" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
    expect(
      screen.queryByRole("menuitem", { name: "Dossier intrekken" }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Antwoorden aanpassen" }),
    ).toBeNull();
  });

  it("intrekken vraagt een reden en roept withdraw-dossier aan", async () => {
    const fns = functions(() => ({
      ok: true,
      data: { dossierId: "d1", bookingId: "b1", projectId: "p1" },
    }));
    const { user } = open({ dossier_view: dossier() });
    // Intrekken ends the dossier: it stands in Meer next to the title.
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(
      screen.getByRole("menuitem", { name: "Dossier intrekken" }),
    );
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Dossier intrekken" }),
    );
    expect(
      await screen.findByText(
        "Schrijf een reden. Zonder kan het dossier niet worden ingetrokken.",
      ),
    ).toBeTruthy();
    await user.type(
      screen.getByLabelText("Reden"),
      "De werkwijze is aangepast",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Dossier intrekken" }),
    );
    await waitFor(() =>
      expect(fns.at(-1)).toEqual({
        name: "withdraw-dossier",
        body: { dossierId: "d1", reason: "De werkwijze is aangepast" },
      }),
    );
  });

  it("ingetrokken: de reden, door wie, en naar het nieuwe dossier", async () => {
    open({
      dossier_view: dossier({
        state: "withdrawn",
        withdrawnBy: "Petra",
        withdrawnAt: "2099-06-03T10:00:00Z",
        withdrawnReason: "Aangepast",
        newDossierId: "d2",
      }),
    });
    expect(
      await screen.findByText(/Ingetrokken door Petra op .*Reden: Aangepast/),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar het nieuwe dossier" })
        .getAttribute("href"),
    ).toBe("/dossiers/d2");
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
    expect(
      screen.queryByRole("menuitem", { name: "Dossier intrekken" }),
    ).toBeNull();
  });

  it("vastleggen noemt je naam, roept lock-dossier aan en zegt dat het verzoek is verstuurd", async () => {
    const fns = functions(() => ({
      ok: true,
      data: {
        dossierId: "d1",
        bookingId: "b1",
        projectId: "p1",
        documentId: "doc1",
        mailed: true,
      },
    }));
    const { user } = open({ dossier_view: dossier() });
    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Vastleggen en bevestiging versturen",
        })
      )[0]!,
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("onder de naam Petra Jansen");
    await user.click(
      screen
        .getAllByRole("button", { name: "Vastleggen en bevestiging versturen" })
        .at(-1)!,
    );
    await waitFor(() =>
      expect(fns.at(-1)).toEqual({
        name: "lock-dossier",
        body: { dossierId: "d1" },
      }),
    );
    expect(
      await screen.findByText(
        "Het dossier is vastgelegd. Sven de Vries heeft het verzoek om te tekenen gekregen.",
      ),
    ).toBeTruthy();
  });

  it("vastleggen dat nog niet kan, zegt wat er ontbreekt", async () => {
    functions(() => ({
      ok: false,
      error: { code: "conflict", reason: "note_required" },
    }));
    const { user } = open({ dossier_view: dossier() });
    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Vastleggen en bevestiging versturen",
        })
      )[0]!,
    );
    await screen.findByRole("dialog");
    await user.click(
      screen
        .getAllByRole("button", { name: "Vastleggen en bevestiging versturen" })
        .at(-1)!,
    );
    expect(
      await screen.findByText(
        /Schrijf bij elk gezichtspunt dat aandacht vraagt een toelichting/,
      ),
    ).toBeTruthy();
  });

  it("de projectleider en de zzp'er zien geen knop om vast te leggen", async () => {
    open({ dossier_view: dossier({ viewer: "project_lead" }) });
    expect(
      await screen.findByText(
        "Vastleggen, intrekken en exporteren doet een planner of de eigenaar.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", {
        name: "Vastleggen en bevestiging versturen",
      }),
    ).toBeNull();
  });

  it("vastgelegd: door wie, de feiten van toen, de documenten en op wie het wacht", async () => {
    open({
      dossier_view: dossier({
        state: "locked",
        lockedBy: "Petra",
        lockedAt: "2099-06-02T10:00:00Z",
        snapshotHash: "ab".repeat(32),
        facts: {
          requirements: [{ roleName: "Rigger", certificates: ["VCA Basis"] }],
          certificates: [
            {
              name: "VCA Basis",
              validUntil: "2099-01-01",
              validThroughJob: false,
            },
          ],
          intake: null,
          foreign: true,
        },
        documents: [
          {
            id: "doc1",
            title: "Opdrachtbevestiging Festival Noord",
            state: "awaiting_signature",
            filePath: "a/b.pdf",
            signers: [
              { name: "Petra", signedAt: "2099-06-02T10:00:00Z" },
              { name: "Sven de Vries", signedAt: null },
            ],
          },
        ],
      }),
    });
    expect(
      (await screen.findAllByText(/Vastgelegd door Petra op/)).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("Wacht op de handtekening van Sven de Vries."),
    ).toBeTruthy();
    expect(screen.getByText("Vereist voor Rigger: VCA Basis")).toBeTruthy();
    expect(
      screen.getByText(
        /VCA Basis, geldig tot .*: dat is voor het einde van de klus/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Er was geen geldige ondernemers-intake."),
    ).toBeTruthy();
    expect(
      screen.getByText(/Dit dossier volgt de Nederlandse regels/),
    ).toBeTruthy();
    expect(screen.getByText("Opdrachtbevestiging Festival Noord")).toBeTruthy();
    expect(
      screen.getByText("Sven de Vries heeft nog niet getekend"),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", {
        name: "Vastleggen en bevestiging versturen",
      }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Antwoorden aanpassen" }),
    ).toBeNull();
  });

  it("vastgelegd en getekend: de kop zegt de rol en de dagen kort, de terug-link het project, en er is geen melding", async () => {
    open({
      dossier_view: dossier({
        state: "locked",
        lockedBy: "Petra",
        lockedAt: "2099-06-02T10:00:00Z",
        outcome: "independent",
        documents: [
          {
            id: "doc1",
            title: "Opdrachtbevestiging Festival Noord",
            state: "signed",
            filePath: "a/b.pdf",
            signers: [
              { name: "Petra", signedAt: "2099-06-02T10:00:00Z" },
              { name: "Sven de Vries", signedAt: "2099-06-03T10:00:00Z" },
            ],
          },
        ],
      }),
    });
    expect(
      await screen.findByText("Rigger · 11-06 tot en met 13-06-2099"),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar Festival Noord" })
        .getAttribute("href"),
    ).toBe("/projecten/p1/dossiers");
    // Both signed stands at the document and the state in the aside: not a third time in a notice.
    expect(
      screen.queryByText("Vastgelegd en door jullie allebei getekend."),
    ).toBeNull();
    // The roles stand in the subtitle, so the facts under the outcome do not say them again.
    expect(screen.queryByText(/Rollen: Rigger/)).toBeNull();
  });

  it("twijfel en besloten door te gaan: geen losse melding, het besluit staat bij Besluiten", async () => {
    open({
      dossier_view: dossier({
        outcome: "doubt",
        proceeded: true,
        decisions: [
          {
            decision: "proceed",
            rationale: "We werken zo al jaren",
            by: "Petra",
            at: "2099-06-01T10:00:00Z",
          },
        ],
      }),
    });
    await screen.findAllByRole("button", {
      name: "Vastleggen en bevestiging versturen",
    });
    expect(
      screen.queryByText("Er is besloten om door te gaan. Vastleggen kan."),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Besluit vastleggen" }),
    ).toBeNull();
  });

  it("vastgelegd zonder bevestiging: nog niet klaar, en opnieuw proberen gaat verder", async () => {
    const fns = functions(() => ({
      ok: true,
      data: {
        dossierId: "d1",
        bookingId: "b1",
        projectId: "p1",
        documentId: "doc1",
        mailed: true,
      },
    }));
    const { user } = open({
      dossier_view: dossier({
        state: "locked",
        lockedBy: "Petra",
        lockedAt: "2099-06-02T10:00:00Z",
      }),
    });
    expect(
      await screen.findByText(
        "Het dossier is vastgelegd. De opdrachtbevestiging is nog niet klaar.",
      ),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Opnieuw proberen" }));
    await waitFor(() =>
      expect(fns.at(-1)).toEqual({
        name: "lock-dossier",
        body: { dossierId: "d1" },
      }),
    );
  });
});
