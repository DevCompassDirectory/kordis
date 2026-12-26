// Exporteren op E8 (step 2.16, ARCHITECTUUR 3.78), inside the shell of the app, with a pretend Supabase and a
// pretend export-dossier. That only owner and planner get a bundle, also after the subscription ended, is
// checked in the database (N185 to N190); here who sees the button and what it calls.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import DossierPage from "~/modules/dossiers/pages/DossierPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

function dossier(extra: Record<string, unknown> = {}) {
  return {
    id: "d1",
    state: "locked",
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
    outcome: "independent",
    confirmedBy: "Petra",
    confirmedAt: "2099-06-01T10:00:00Z",
    lockedBy: "Petra Jansen",
    lockedAt: "2099-06-02T10:00:00Z",
    withdrawnBy: null,
    withdrawnAt: null,
    withdrawnReason: null,
    newDossierId: null,
    proceeded: false,
    source: {
      version: "2027.1",
      note: "Belastingdienst",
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
    snapshotHash: "a".repeat(64),
    facts: null,
    documents: [],
    viewpoints: [],
    ...extra,
  };
}

function open(
  view: Record<string, unknown>,
  answer: unknown = {
    ok: true,
    data: { url: "https://storage/bundel.pdf", fileName: "dossier.pdf" },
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
  const assign = vi.fn();
  vi.stubGlobal("location", { ...window.location, assign });
  fakeSupabase({
    user: { id: "u1", email: "petra@podium.nl" },
    tables: {
      org_members: [membership("a", "Podium Noord", "company", "planner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      // The subscription has ended: reading and exporting stay (E8 5).
      org_entitlements: [
        {
          org_id: "a",
          module_key: "core",
          is_active: false,
          source: "pilot",
          valid_until: "2020-01-01",
        },
      ],
    },
    rpc: { admin_step: "none", dossier_view: view },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/dossiers/:id", Component: DossierPage }],
      },
    ],
    { initialEntries: ["/dossiers/d1"] },
  );
  render(<RouterProvider router={router} />);
  return { calls, assign, user: userEvent.setup() };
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

describe("Exporteren op E8", () => {
  it("een vastgelegd dossier: de bundel via export-dossier, ook na opzeggen, en de browser haalt hem op", async () => {
    const { calls, assign, user } = open(dossier());
    // Top right, and on a phone in the bar: the same handling twice in the page.
    await user.click(
      (await screen.findAllByRole("button", { name: "Exporteren" }))[0]!,
    );
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://storage/bundel.pdf"),
    );
    expect(calls.filter((c) => c.name === "export-dossier")).toEqual([
      { name: "export-dossier", body: { dossierId: "d1" } },
    ]);
    expect(await screen.findByText("De bundel staat klaar.")).toBeTruthy();
  });

  it("een ingetrokken dossier dat vastgelegd was, gaat ook; intrekken staat er dan niet meer", async () => {
    open(
      dossier({
        state: "withdrawn",
        withdrawnBy: "Omar",
        withdrawnAt: "2099-06-05T10:00:00Z",
        withdrawnReason: "Andere afspraken",
      }),
    );
    expect(
      (await screen.findAllByRole("button", { name: "Exporteren" })).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
    expect(
      screen.queryByRole("menuitem", { name: "Dossier intrekken" }),
    ).toBeNull();
  });

  it("te groot: zegt het, en de browser gaat nergens heen", async () => {
    const { assign, user } = open(dossier(), {
      ok: false,
      error: { code: "conflict", reason: "too_large" },
    });
    // Top right, and on a phone in the bar: the same handling twice in the page.
    await user.click(
      (await screen.findAllByRole("button", { name: "Exporteren" }))[0]!,
    );
    expect(
      await screen.findByText(
        "De bundel is te groot voor een bestand. Neem contact met ons op.",
      ),
    ).toBeTruthy();
    expect(assign).not.toHaveBeenCalled();
  });

  it("geen knop bij een concept, voor de projectleider of voor de zzp'er", async () => {
    const { user } = open(
      dossier({
        state: "draft",
        lockedBy: null,
        lockedAt: null,
        snapshotHash: null,
      }),
    );
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    expect(
      screen.getByRole("menuitem", { name: "Dossier intrekken" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
    document.body.innerHTML = "";
    open(dossier({ viewer: "project_lead" }));
    expect(
      await screen.findByText("Podium Noord", { exact: false }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
    document.body.innerHTML = "";
    open(dossier({ viewer: "worker" }));
    expect(
      await screen.findByText("Je leest hier hetzelfde als Podium Noord."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Exporteren" })).toBeNull();
  });
});
