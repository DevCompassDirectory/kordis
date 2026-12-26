// Exporteer alle dossiers op E4 (step 2.16, ARCHITECTUUR 3.78), inside the shell of the app, with a pretend
// Supabase and a pretend export-dossier. Which dossiers go in, and for whom, is checked in the database (N190).
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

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

function open(
  role: string,
  answer: unknown = {
    ok: true,
    data: { url: "https://storage/alle.pdf", fileName: "dossiers.pdf" },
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
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [{ path: "/projecten/:id", Component: ProjectPage }],
      },
    ],
    { initialEntries: ["/projecten/p1"] },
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

describe("Exporteer alle dossiers op E4", () => {
  it("de planner: eerst wat je krijgt, dan een bestand met alle vastgelegde dossiers", async () => {
    const { calls, assign, user } = open("planner");
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Exporteer alle dossiers" }),
    );
    expect(
      await screen.findByText("Je krijgt een bundel per vastgelegd dossier."),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Exporteer alle dossiers" }),
    );
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://storage/alle.pdf"),
    );
    expect(calls.filter((c) => c.name === "export-dossier")).toEqual([
      { name: "export-dossier", body: { projectId: "p1" } },
    ]);
  });

  it("nog niets vastgelegd: zegt het", async () => {
    const { user } = open("owner", {
      ok: false,
      error: { code: "conflict", reason: "empty" },
    });
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Exporteer alle dossiers" }),
    );
    await user.click(
      await screen.findByRole("button", { name: "Exporteer alle dossiers" }),
    );
    expect(
      await screen.findByText("Op dit project is nog geen dossier vastgelegd."),
    ).toBeTruthy();
  });

  it("de projectleider ziet het niet in het menu", async () => {
    const { user } = open("project_lead");
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    expect(
      await screen.findByRole("menuitem", { name: "Bewerken" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("menuitem", { name: "Exporteer alle dossiers" }),
    ).toBeNull();
  });
});
