// Project verwijderen op E4 (ARCHITECTUUR 3.141), inside the shell of the app, with a pretend Supabase and a
// pretend delete-project. What goes, and who may, is checked in the database (N816 to N820).
import { render, screen } from "@testing-library/react";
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

function open(role: string, enabled = 1, answer: unknown = { ok: true, data: { projectId: "p1" } }) {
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
      app_settings: [{ key: "project_delete_enabled", value: enabled }],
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
      project_delete_preview: {
        enabled: true,
        counts: { bookings: 3, dossiers: 2, lockedDossiers: 1, documents: 1, signatures: 2, shifts: 4, inquiries: 1, crewRequests: 0, messages: 0 },
      },
      project_overview: [],
      set_project_archived: "ok",
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/projecten/:id", Component: ProjectPage },
          { path: "/projecten", Component: () => <p>Lijst van projecten</p> },
        ],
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

describe("Project verwijderen op E4", () => {
  it("de planner: ziet wat er weggaat, typt de naam, en het project is weg", async () => {
    const { calls, user } = open("planner");
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(await screen.findByRole("menuitem", { name: "Project verwijderen" }));
    // Archiveren is the first choice: nothing of what goes is shown yet.
    expect(screen.getByRole("radio", { name: /^Archiveren/ })).toBeChecked();
    expect(screen.queryByText("3 klussen")).toBeNull();
    await user.click(screen.getByRole("radio", { name: /^Het project en alles wat eraan hangt/ }));
    expect(await screen.findByText("3 klussen")).toBeTruthy();
    expect(screen.getByText("2 dossiers, waarvan 1 vastgelegd")).toBeTruthy();
    expect(screen.getByText("2 handtekeningen")).toBeTruthy();
    expect(screen.queryByText(/crewaanvra/)).toBeNull();
    const remove = screen.getByRole("button", { name: "Verwijderen" });
    expect((remove as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getByLabelText("Typ Festival Noord om te bevestigen"), "Festival Noord");
    expect((remove as HTMLButtonElement).disabled).toBe(false);
    await user.click(remove);
    expect(await screen.findByText("Lijst van projecten")).toBeTruthy();
    expect(calls.filter((c) => c.name === "delete-project")).toEqual([{ name: "delete-project", body: { projectId: "p1", name: "Festival Noord" } }]);
  });

  it("archiveren: ook dan eerst de naam, en geen delete-project", async () => {
    const { calls, user } = open("planner");
    await user.click(await screen.findByRole("button", { name: "Meer" }));
    await user.click(await screen.findByRole("menuitem", { name: "Project verwijderen" }));
    const remove = screen.getByRole("button", { name: "Verwijderen" });
    expect((remove as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getByLabelText("Typ Festival Noord om te bevestigen"), "Festival Noord");
    await user.click(remove);
    expect(await screen.findByText("Het project staat in het archief.")).toBeTruthy();
    expect(calls.some((c) => c.name === "delete-project")).toBe(false);
  });

  it("staat de instelling uit, dan staat het er niet", async () => {
    const off = open("planner", 0);
    await off.user.click(await screen.findByRole("button", { name: "Meer" }));
    expect(await screen.findByRole("menuitem", { name: "Archiveren" })).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: "Project verwijderen" })).toBeNull();
  });
});
