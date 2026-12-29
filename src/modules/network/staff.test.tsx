// J6 Eigen personeel (step P.8, ARCHITECTUUR 3.99), inside the shell of the app, with a pretend Supabase. That the
// planner never gets the rate from the database is checked there (N527 to N529); here the page shows the rate only
// to the owner and writes roles and rate to their tables.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import NetworkPage from "~/modules/network/pages/NetworkPage";
import StaffPage from "~/modules/network/pages/StaffPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const lars = {
  id: "m1",
  profileId: "p1",
  name: "Lars Visser",
  roles: [{ id: "r1", name: "Heftruckchauffeur" }],
  certificates: {
    shared: true,
    expired: false,
    expiring: false,
    missing: true,
  },
  upcoming: 2,
  next: {
    day: "2027-01-08",
    shiftName: "Opbouw",
    projectId: "pr1",
    projectName: "Zomerfestival",
  },
  rate: { rateCents: 2850, validFrom: "2026-12-01" },
};
const noor = {
  ...lars,
  id: "m2",
  profileId: "p2",
  name: "Noor Smit",
  roles: [],
  certificates: {
    shared: false,
    expired: false,
    expiring: false,
    missing: false,
  },
  upcoming: 0,
  next: null,
  rate: null,
};
const overview = (isOwner: boolean) => ({
  open: true,
  isOwner,
  members: [lars, { ...noor }].map((m) => ({
    ...m,
    rate: isOwner ? m.rate : null,
  })),
  invitations: [
    {
      tokenId: "t1",
      email: "kim@podium.nl",
      sentAt: "2026-12-20T10:00:00Z",
      roles: [{ id: "r1", name: "Heftruckchauffeur" }],
    },
  ],
  earlier: [{ id: "m9", name: "Piet Mol", since: "2026-11-01T10:00:00Z" }],
});
const member = (isOwner: boolean) => ({
  id: "m1",
  orgId: "a",
  profileId: "p1",
  name: "Lars Visser",
  active: true,
  since: "2026-10-01T10:00:00Z",
  isOwner,
  open: true,
  roles: [
    {
      id: "r1",
      name: "Heftruckchauffeur",
      certificates: [{ typeKey: "forklift", name: "Heftruckcertificaat" }],
    },
  ],
  certificates: [
    { typeKey: "vca_basis", name: "VCA Basis", validUntil: "2099-01-01" },
  ],
  shifts: [],
  rates: isOwner
    ? [{ id: "x1", rateCents: 2850, validFrom: "2026-12-01" }]
    : null,
});

function open(path: string, role: "owner" | "planner" | "project_lead") {
  const isOwner = role === "owner";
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
      network_overview: [],
      staff_overview: overview(isOwner),
      staff_member: member(isOwner),
      work_roles_overview: [
        {
          id: "r1",
          name: "Heftruckchauffeur",
          example_key: null,
          certificates: [],
          used_on: 0,
          has_answers: false,
        },
        {
          id: "r2",
          name: "Rigger",
          example_key: null,
          certificates: [],
          used_on: 0,
          has_answers: false,
        },
      ],
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          { path: "/netwerk", Component: NetworkPage },
          { path: "/netwerk/personeel", Component: StaffPage },
          {
            path: "/berichten/:soort/:id",
            Component: () => <p>gesprek geopend</p>,
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("Eigen personeel (J6)", () => {
  it("toont de eigenaar het interne uurtarief, met rollen, certificaten, uitgenodigd en eerder", async () => {
    open("/netwerk/personeel", "owner");
    await screen.findByText("Lars Visser");
    expect(
      screen.getByText("Heftruckchauffeur", {
        selector: "[data-role-labels] *",
      }),
    ).toBeTruthy();
    expect(
      document.querySelector('[data-certificate-flag="missing"]'),
    ).toBeTruthy();
    expect(
      document.querySelector('[data-certificate-flag="not_shared"]'),
    ).toBeTruthy();
    expect(screen.getByText("Nog geen rol")).toBeTruthy();
    expect(document.querySelectorAll("[data-staff-rate]")).toHaveLength(2);
    expect(screen.getByText(/28,50 per uur/)).toBeTruthy();
    expect(screen.getByText("Intern uurtarief")).toBeTruthy();
    const invited = document.querySelector(
      "[data-staff-invited]",
    ) as HTMLElement;
    expect(within(invited).getByText("kim@podium.nl")).toBeTruthy();
    expect(
      within(invited).getByText("Uitnodiging beheren bij Team en rollen"),
    ).toBeTruthy();
    expect(screen.getAllByText("Medewerker uitnodigen").length).toBeGreaterThan(
      0,
    );
  });

  it("zet de waarden onder de naam als de kolommen niet passen naast het menu, zonder een leeg uurtarief", async () => {
    open("/netwerk/personeel", "owner");
    const lars = await screen.findByText("Lars Visser");
    // Below lg (1100 pixels) the List stacks every row: the values under the name, one per line, without dots.
    const list = lars.closest("[data-list]") as HTMLElement;
    expect(list.dataset.listStack).toBe("lg");
    const values = list.querySelector("[data-list-secondary]") as HTMLElement;
    expect(values.className).toContain("flex-col");
    expect(values.innerHTML).not.toContain("content-['·']");
    expect(screen.getByText("Nog geen rol")).toBeTruthy();
    expect(screen.getByText(/28,50 per uur/)).toBeTruthy();
    // An empty rate says nothing under the name: it stands only in its column, from lg.
    const none = screen.getByText("Niet ingevuld");
    expect(none.className).toContain("max-lg:hidden");
  });

  it("toont de planner nooit een uurtarief, ook niet in het paneel", async () => {
    open("/netwerk/personeel?medewerker=m1", "planner");
    await screen.findByText("Lars Visser", {
      selector: "[data-staff] , [data-staff] *",
    });
    await screen.findByText("Heftruckcertificaat", { exact: false });
    expect(document.querySelector("[data-staff-rate]")).toBeNull();
    expect(document.querySelector("[data-staff-rate-panel]")).toBeNull();
    expect(screen.queryByText("Intern uurtarief")).toBeNull();
    expect(screen.queryByText(/per uur/)).toBeNull();
    expect(screen.queryByText("Medewerker uitnodigen")).toBeNull();
    expect(
      screen.queryByText("Uitnodiging beheren bij Team en rollen"),
    ).toBeNull();
  });

  it("Bericht sturen in het paneel opent een gesprek tussen collega's in Berichten (P.14)", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    const fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            ok: true,
            data: { conversationId: "k1", created: true },
          }),
        ),
    );
    vi.stubGlobal("fetch", fetch);
    const { user } = open("/netwerk/personeel?medewerker=m1", "planner");
    // The panel is a SidePanel over the list; Bericht sturen stands in its foot.
    await waitFor(() => {
      if (!document.querySelector("[data-staff-panel]"))
        throw new Error("no panel");
    });
    const panel = screen.getByRole("dialog", { name: "Lars Visser" });
    await user.click(
      within(panel).getByRole("button", { name: "Bericht sturen" }),
    );
    expect(await screen.findByText("gesprek geopend")).toBeTruthy();
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/start-conversation$/);
    expect(JSON.parse(String(init.body))).toEqual({
      orgId: "a",
      kind: "colleague",
      withId: "p1",
    });
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("geeft een projectleider geen tabs en geen personeel", async () => {
    const { calls } = open("/netwerk", "project_lead");
    await screen.findByRole("heading", { name: "Netwerk" });
    expect(screen.queryByRole("link", { name: "Eigen personeel" })).toBeNull();
    expect(calls.some((c) => c.name === "staff_overview")).toBe(false);
  });

  it("legt de rollen van een medewerker vast in member_work_roles", async () => {
    const { user, writes } = open(
      "/netwerk/personeel?medewerker=m1",
      "planner",
    );
    await user.click(
      await screen.findByRole("button", { name: "Rollen kiezen" }),
    );
    await user.click(await screen.findByRole("checkbox", { name: "Rigger" }));
    await user.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() =>
      expect(
        writes.some(
          (w) => w.table === "member_work_roles" && w.action === "upsert",
        ),
      ).toBe(true),
    );
    const upsert = writes.find(
      (w) => w.table === "member_work_roles" && w.action === "upsert",
    )!;
    expect(upsert.rows).toEqual([
      { org_id: "a", org_member_id: "m1", work_role_id: "r2" },
    ]);
  });

  it("laat de eigenaar een uurtarief vastleggen vanaf een dag", async () => {
    const { user, writes } = open("/netwerk/personeel?medewerker=m1", "owner");
    await user.click(
      await screen.findByRole("button", { name: "Uurtarief wijzigen" }),
    );
    await user.type(screen.getByLabelText("Bedrag per uur"), "31,00");
    await user.click(
      screen.getAllByRole("button", { name: "Opslaan" }).at(-1)!,
    );
    await waitFor(() =>
      expect(writes.some((w) => w.table === "member_rates")).toBe(true),
    );
    const rate = writes.find((w) => w.table === "member_rates")!.rows as Record<
      string,
      unknown
    >;
    expect(rate).toMatchObject({
      org_id: "a",
      org_member_id: "m1",
      rate_cents: 3100,
    });
  });
});
