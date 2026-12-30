// Mijn crew with a zzp'er (J13, step P.13b) and Beschikbaarheid (J15), inside the shell of the app with a pretend
// Supabase and pretend edge functions. That crew_availability gives no reason and no hours, and only deployment with
// this supplier, is checked in supabase/tests; here: Iemand nieuw as zzp'er goes to invite-connection with the roles,
// his invitation waits with Herinner and Intrekken, and the grid holds forty people and a month with the four words,
// the links of Ingezet and the totals per day and role, without a time anywhere.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import RequireCrewSupply from "~/app/guards/RequireCrewSupply";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { dayOfWeek } from "~/core/i18n/format";
import { movePeriod, periodDays, periodFromRequest, periodOf } from "~/modules/crew/availabilityPeriod";
import CrewAvailabilityPage from "~/modules/crew/pages/CrewAvailabilityPage";
import CrewMemberPage from "~/modules/crew/pages/CrewMemberPage";
import CrewPage from "~/modules/crew/pages/CrewPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { optionLabels, pickOption } from "~/test/pickOption";

const member = (i: number, over: Record<string, unknown> = {}) => ({
  id: `c${i}`,
  kind: i % 2 === 0 ? "employee" : "worker",
  memberRole: i % 2 === 0 ? "crew" : null,
  name: `Crewlid ${String(i).padStart(2, "0")}`,
  email: null,
  businessName: null,
  invited: false,
  invitedAt: null,
  roles: i % 3 === 0 ? [{ id: "r2", name: "Rigger" }] : [{ id: "r1", name: "Stagehand" }],
  certificates: { shared: false },
  nextDay: null,
  addedAt: "2026-12-01T09:00:00+01:00",
  ...over,
});

const forty = Array.from({ length: 40 }, (_, i) => member(i + 1));

/** Per member per day: c1 is deployed on a request, c2 on an own project, c3 busy, c4 unknown, the rest can. */
function availability(args: unknown) {
  const { p_from, p_to } = args as { p_from: string; p_to: string };
  const rows: Array<Record<string, unknown>> = [];
  for (const m of forty) {
    for (let d = new Date(`${p_from}T00:00:00Z`); d.toISOString().slice(0, 10) <= p_to; d.setUTCDate(d.getUTCDate() + 1)) {
      const day = d.toISOString().slice(0, 10);
      const answer = m.id === "c1" || m.id === "c2" ? "deployed" : m.id === "c3" ? "busy" : m.id === "c4" ? "unknown" : "can";
      rows.push({ crew_member_id: m.id, day, answer, request_id: m.id === "c1" ? "q1" : null, project_id: m.id === "c2" ? "p9" : null });
    }
  }
  return rows;
}

function open(path: string, rpc: Record<string, unknown> = {}, tables: Record<string, Array<Record<string, unknown>>> = {}) {
  const m = membership("s", "Crew Compagnie", "company", "planner");
  const fake = fakeSupabase({
    user: { id: "u1", email: "sanne@crew.nl" },
    tables: {
      org_members: [{ ...m, organizations: { ...m.organizations, can_supply_crew: true, crew_supply_since: "2026-12-01T09:00:00+00:00" } }],
      organizations: [{ id: "s", free_dossiers_used: 0 }],
      org_entitlements: [{ org_id: "s", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
      ...tables,
    },
    rpc: {
      admin_step: "none",
      crew_list: { open: true, members: [], invitations: [] },
      crew_requests_for_supplier: [],
      work_roles_overview: [{ id: "r1", name: "Stagehand", example_key: null, certificates: [], used_on: 0, has_answers: false }],
      certificate_types: [],
      ...rpc,
    },
  });
  const router = createMemoryRouter(
    [
      {
        Component: AppLayout,
        children: [
          {
            Component: RequireCrewSupply,
            children: [
              { path: "/crew", Component: CrewPage },
              { path: "/crew/beschikbaarheid", Component: CrewAvailabilityPage },
              { path: "/crew/:id", Component: CrewMemberPage },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { ...fake, router, user: userEvent.setup() };
}

function edge(answer: unknown = { ok: true, data: {} }) {
  const sent: Array<{ name: string; body: unknown }> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      sent.push({ name: url.split("/").pop()!, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify(answer));
    }),
  );
  return sent;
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

describe("Mijn crew met een zzp'er (J13, P.13b)", () => {
  it("Iemand nieuw as zzp'er sends the kennismaking through invite-connection, with his roles", async () => {
    const sent = edge({ ok: true, data: { connectionId: "x1", email: "zoe@zelf.nl" } });
    const { user } = open("/crew");
    await user.click((await screen.findAllByRole("button", { name: "Crewlid toevoegen" }))[0]!);
    const form = await waitFor(() => {
      const el = document.querySelector("#add-crew-member");
      if (!el) throw new Error("no form");
      return el as HTMLElement;
    });
    await user.click(within(form).getByRole("radio", { name: /Iemand nieuw/ }));
    await user.click(within(form).getByRole("radio", { name: /Zzp'er met een eigen onderneming/ }));
    expect(within(form).getByText("Kordis vraagt dit niet na. Kies wat klopt.")).toBeTruthy();
    await user.type(within(form).getByRole("textbox", { name: /Naam/ }), "Zoë Zelf");
    await user.type(within(form).getByRole("textbox", { name: /E-mailadres/ }), "zoe@zelf.nl");
    await user.click(await within(form).findByRole("checkbox", { name: "Stagehand" }));
    await user.click(within(form).getByRole("button", { name: "Uitnodiging versturen" }));
    await waitFor(() => expect(sent.find((s) => s.name === "invite-connection")).toBeTruthy());
    expect(sent.find((s) => s.name === "invite-member")).toBeUndefined();
    expect(sent.find((s) => s.name === "invite-connection")!.body).toEqual({
      orgId: "s",
      side: "hiring_org",
      email: "zoe@zelf.nl",
      name: "Zoë Zelf",
      crewRoles: ["r1"],
    });
  });

  it("J13 (U.6): per crewlid whether he consented to sharing; someone in service follows the choice per client", async () => {
    open("/crew", {
      crew_list: { open: true, members: [member(1, { name: "Zoë Zelf", shared: true }), member(2, { name: "Jan Dienst", shared: null })], invitations: [] },
    });
    expect(await screen.findByText(/Een zzp'er kiest zelf of zijn naam en beschikbaarheid gedeeld worden/)).toBeTruthy();
    expect(document.querySelector('[data-crew-share="yes"]')?.textContent).toBe("Stemde in");
    expect(document.querySelector('[data-crew-share="employee"]')?.textContent).toBe("Volgt jouw keuze");
  });

  it("a zzp'er already in the network is sent to Uit je netwerk", async () => {
    edge({ ok: false, error: { code: "conflict", reason: "connected" } });
    const { user } = open("/crew");
    await user.click((await screen.findAllByRole("button", { name: "Crewlid toevoegen" }))[0]!);
    const form = await waitFor(() => document.querySelector("#add-crew-member") as HTMLElement);
    await user.click(within(form).getByRole("radio", { name: /Iemand nieuw/ }));
    await user.click(within(form).getByRole("radio", { name: /Zzp'er met een eigen onderneming/ }));
    await user.type(within(form).getByRole("textbox", { name: /Naam/ }), "Zoë Zelf");
    await user.type(within(form).getByRole("textbox", { name: /E-mailadres/ }), "zoe@zelf.nl");
    await user.click(within(form).getByRole("button", { name: "Uitnodiging versturen" }));
    expect(await within(form).findByText("Deze zzp'er staat al in je netwerk. Kies hem bij Uit je netwerk.")).toBeTruthy();
  });

  it("his invitation waits under Uitnodigingen die openstaan: Herinner is invite-connection with the relation, Intrekken ends the kennismaking", async () => {
    const sent = edge({ ok: true, data: { connectionId: "x1", email: "zoe@zelf.nl" } });
    const invited = member(1, {
      name: "Zoë Zelf",
      email: "zoe@zelf.nl",
      invited: true,
      invitedAt: "2026-12-20T10:00:00+01:00",
      roles: [{ id: "r9", name: "Lichttechnicus" }],
    });
    const { user, calls } = open(
      "/crew",
      { crew_list: { open: true, members: [member(2), invited], invitations: [] }, revoke_connection_invite: "ok" },
      {
        crew_members: [
          { id: "c1", connection_id: "x1", org_id: "s", removed_at: null },
          { id: "c2", connection_id: null, org_id: "s", removed_at: null },
        ],
      },
    );
    const pending = await waitFor(() => {
      const el = document.querySelector("[data-pending-invitations]");
      if (!el) throw new Error("no invitations");
      return el as HTMLElement;
    });
    // An accordion item (ARCHITECTUUR 3.102): closed the name, the kind and when it went; open the rest.
    const item = within(pending).getByText("Zoë Zelf").closest("li")!;
    expect(item.querySelector("details")).toBeTruthy();
    expect(within(item).getByText(/Zzp'er · Verstuurd op/)).toBeTruthy();
    await user.click(within(item).getByText("Zoë Zelf"));
    const line = item.querySelector("[data-pending]") as HTMLElement;
    expect(line.getAttribute("data-kind")).toBe("worker");
    expect(within(line).getByText("zoe@zelf.nl")).toBeTruthy();
    // Not in the list of the crew itself, and his roles are not in the filter on role.
    expect(document.querySelector('[data-crew-row="c1"]')).toBeNull();
    const roleOptions: string[] = [];
    const filter = screen.queryByRole("button", { name: /^Filter/ });
    if (filter) await user.click(filter);
    for (const select of screen.getAllByRole("combobox")) roleOptions.push(...(await optionLabels(user, select)));
    expect(roleOptions).toContain("Stagehand");
    expect(roleOptions).not.toContain("Lichttechnicus");
    await user.click(within(line).getByRole("button", { name: "Herinner" }));
    await waitFor(() => expect(sent.find((s) => s.name === "invite-connection")).toBeTruthy());
    expect(sent.find((s) => s.name === "invite-connection")!.body).toEqual({ connectionId: "x1" });
    await user.click(within(line).getByRole("button", { name: "Uitnodiging intrekken" }));
    await waitFor(() => expect(calls.find((c) => c.name === "revoke_connection_invite")).toBeTruthy());
    expect(calls.find((c) => c.name === "revoke_connection_invite")!.args).toEqual({ p_connection: "x1" });
  });

  it("J14 leads from the coming weeks to Beschikbaarheid of the whole crew", async () => {
    open("/crew/c2", {
      crew_member_detail: {
        id: "c2",
        kind: "employee",
        name: "Crewlid 02",
        invited: false,
        addedAt: "2026-12-01T09:00:00+01:00",
        removedAt: null,
        roles: [],
        certificates: [],
        deployments: [],
      },
      crew_availability: availability,
    });
    const link = await screen.findByRole("link", { name: "Bekijk de beschikbaarheid van je crew" });
    expect(link.getAttribute("href")).toBe("/crew/beschikbaarheid");
  });

  it("has the tabs Crew and Beschikbaarheid", async () => {
    open("/crew");
    const tab = await screen.findByRole("link", { name: "Beschikbaarheid" });
    expect(tab.getAttribute("href")).toBe("/crew/beschikbaarheid");
    expect(within(screen.getByRole("main")).getByRole("link", { name: "Crew" }).getAttribute("href")).toBe("/crew");
  });
});

describe("Beschikbaarheid (J15)", () => {
  it("holds forty people and a month from one call: the four words, Ingezet as a link, the totals, never a time", async () => {
    const { calls } = open(
      "/crew/beschikbaarheid?van=2027-01-01&tot=2027-01-31&aanvraag=q1",
      {
        crew_list: { open: true, members: forty, invitations: [] },
        crew_availability: availability,
        crew_requests_for_supplier: [{ id: "q1", clientName: "Podium Noord", projectName: "Festival", asked: [], waiting: {} }],
      },
      { projects: [{ id: "p9", name: "Eigen show" }] },
    );
    const grid = await waitFor(() => {
      const el = document.querySelector('[data-block="availability-grid"] table');
      if (!el || el.querySelectorAll("tbody tr").length === 0) throw new Error("no grid");
      return el as HTMLElement;
    });
    const availabilityCalls = calls.filter((c) => c.name === "crew_availability");
    expect(availabilityCalls).toHaveLength(1);
    expect(availabilityCalls[0]!.args).toEqual({ p_org: "s", p_from: "2027-01-01", p_to: "2027-01-31" });
    // Forty rows on name, thirty-one days.
    const rows = [...grid.querySelectorAll("tbody tr")];
    expect(rows).toHaveLength(40);
    expect(rows[0]!.querySelector("th")!.textContent).toBe("Crewlid 01");
    expect(grid.querySelectorAll("thead th[data-day]")).toHaveLength(31);
    expect(grid.querySelectorAll("thead th[data-request-day]")).toHaveLength(31);
    // The four words.
    const cell = (id: string, day = "2027-01-15") => grid.querySelector(`[data-crew-row="${id}"] td[data-day="${day}"]`) as HTMLElement;
    expect(cell("c3").textContent).toBe("Bezet");
    expect(cell("c4").textContent).toBe("Onbekend");
    expect(cell("c5").textContent).toBe("Kan");
    await waitFor(() => expect(cell("c1").textContent).toBe("Ingezet bij Podium Noord"));
    expect(within(cell("c1")).getByRole("link").getAttribute("href")).toBe("/aanvragen/q1");
    await waitFor(() => expect(cell("c2").textContent).toBe("Ingezet op Eigen show"));
    expect(within(cell("c2")).getByRole("link").getAttribute("href")).toBe("/projecten/p9/team");
    // Per day and role who can: of c1..c40 those with the role, minus c1 to c4.
    const can = forty.filter((m) => !["c1", "c2", "c3", "c4"].includes(m.id));
    const total = (role: string) => grid.querySelector(`tfoot tr[data-total-role="${role}"] td[data-day="2027-01-15"]`)!.textContent;
    expect(total("r1")).toBe(String(can.filter((m) => m.roles[0]!.id === "r1").length));
    expect(total("r2")).toBe(String(can.filter((m) => m.roles[0]!.id === "r2").length));
    // The line back to the request.
    expect(await screen.findByText("De dagen van de aanvraag van Podium Noord")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Terug naar de aanvraag" }).getAttribute("href")).toBe("/aanvragen/q1");
    // Never a time, never a reason.
    const page = document.querySelector('[data-page="crew-availability"]')!.textContent!;
    expect(page).not.toMatch(/\d{1,2}:\d{2}/);
    expect(page).not.toMatch(/agenda|vakantie|ziek/i);
    // The phone view: per day three short lists.
    const phone = document.querySelector('[data-phone-day="2027-01-15"]') as HTMLElement;
    expect(within(phone.querySelector('[data-list="busy"]') as HTMLElement).getByText("Crewlid 03")).toBeTruthy();
    expect(phone.querySelectorAll("[data-list]")).toHaveLength(3);
  });

  it("filters on role and kind, and moves a week with Volgende", async () => {
    const { user, calls } = open("/crew/beschikbaarheid?van=2027-01-04&tot=2027-01-06", {
      crew_list: { open: true, members: forty, invitations: [] },
      crew_availability: availability,
    });
    const grid = await waitFor(() => {
      const el = document.querySelector('[data-block="availability-grid"] table');
      if (!el || el.querySelectorAll("tbody tr").length === 0) throw new Error("no grid");
      return el as HTMLElement;
    });
    expect(grid.querySelectorAll("thead th[data-day]")).toHaveLength(7);
    expect(grid.querySelectorAll("thead th[data-request-day]")).toHaveLength(3);
    await pickOption(user, screen.getByRole("combobox", { name: "Rol" }), "Rigger");
    await waitFor(() => expect(grid.querySelectorAll("tbody tr")).toHaveLength(forty.filter((m) => m.roles[0]!.id === "r2").length));
    await pickOption(user, screen.getByRole("combobox", { name: "Soort" }), "Zzp'er");
    await waitFor(() => expect(grid.querySelectorAll("tbody tr")).toHaveLength(forty.filter((m) => m.roles[0]!.id === "r2" && m.kind === "worker").length));
    await user.click(screen.getByRole("button", { name: "Volgende" }));
    await waitFor(() =>
      expect(calls.filter((c) => c.name === "crew_availability").map((c) => c.args)).toContainEqual({ p_org: "s", p_from: "2027-01-11", p_to: "2027-01-17" }),
    );
  });

  it("without crew it explains and leads to Mijn crew", async () => {
    open("/crew/beschikbaarheid", { crew_availability: [] });
    expect(await screen.findByText("Nog niemand in je crew")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Naar Mijn crew" }).getAttribute("href")).toBe("/crew");
  });

  it("the period: a week from Monday by default, a month from its first, from a request a week up to seven days", () => {
    const week = periodOf("week", null, "2026-12-26");
    expect(dayOfWeek(week.start)).toBe(1);
    expect(periodDays(week)).toHaveLength(7);
    expect(periodDays(periodOf("month", "2027-02-14"))).toHaveLength(28);
    expect(movePeriod(periodOf("month", "2027-01-31"), 1).start).toBe("2027-02-01");
    expect(periodFromRequest("2027-01-04", "2027-01-10")!.period.view).toBe("week");
    expect(periodFromRequest("2027-01-04", "2027-01-11")!.period.view).toBe("month");
    expect(periodFromRequest("2027-01-11", "2027-01-04")).toBeNull();
    expect(periodFromRequest("gisteren", "2027-01-04")).toBeNull();
  });
});
