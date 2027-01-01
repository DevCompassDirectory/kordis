// J1 Dagen en shifts (P.7, O.47a, ARCHITECTUUR 3.94, 3.184), inside the shell of the app, with a pretend Supabase and pretend functions.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import ProjectDaysTab, { dayRuns } from "~/modules/projects/pages/ProjectDaysTab";
import ProjectPage from "~/modules/projects/pages/ProjectPage";
import {
  periodDays,
  planningTotals,
  type Planning,
} from "~/modules/projects/planning";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const project = {
  id: "p1",
  org_id: "a",
  name: "Festival Noord",
  reference: null,
  starts_on: "2099-06-10",
  ends_on: "2099-06-12",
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

const roleRow = (id: string, name: string) => ({
  id,
  name,
  headcount: 2,
  hired: 0,
  starts_on: "2099-06-10",
  ends_on: "2099-06-12",
  country_code: "NL",
  certificates: [],
  answered: 11,
  proposals: 0,
  questions: 0,
  has_invites: false,
});

const shift = (
  id: string,
  day: string,
  name: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  day,
  name,
  startsAt: `${day}T06:00:00Z`,
  endsAt: `${day}T15:00:00Z`,
  updatedAt: `${day}T00:00:00Z`,
  needs: [{ roleId: "r1", count: 4, inquired: 0 }],
  people: [],
  ...extra,
});

const plan = (shifts: unknown[], extra: Record<string, unknown> = {}) => ({
  projectId: "p1",
  startsOn: "2099-06-10",
  endsOn: "2099-06-12",
  confirmedAt: null,
  open: true,
  changedSinceConfirm: false,
  shifts,
  ...extra,
});

function functions(
  answer: (name: string, body: Record<string, unknown>) => unknown,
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
      return new Response(JSON.stringify(answer(name, body)));
    }),
  );
  return calls;
}

const person = (group: string, name: string, extra: Record<string, unknown> = {}) => ({ group, id: name, name, last: false, signed: false, bookingId: null, ...extra });

function open(planning: unknown, roles = [roleRow("r1", "stagehand")], impact: unknown[] = []) {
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
    rpc: {
      admin_step: "none",
      project_detail: [project],
      project_planning: planning,
      change_impact: impact,
      project_roles_overview: roles,
      recent_shift_names: [{ name: "Opbouw", startsAt: "07:30", endsAt: "16:30" }],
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
            children: [{ path: "dagen", Component: ProjectDaysTab }],
          },
          { path: "/projecten/:id/bewerken", Component: () => <p>bewerken</p> },
        ],
      },
    ],
    { initialEntries: ["/projecten/p1/dagen"] },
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

describe("J1 Dagen", () => {
  it("empty days that follow each other are one run; one empty day between work stays its own", () => {
    const work = new Set(["2099-06-01", "2099-06-03", "2099-06-07"]);
    const days = ["2099-06-01", "2099-06-02", "2099-06-03", "2099-06-04", "2099-06-05", "2099-06-06", "2099-06-07"];
    expect(dayRuns(days, (d) => !work.has(d))).toEqual([["2099-06-01"], ["2099-06-02"], ["2099-06-03"], ["2099-06-04", "2099-06-05", "2099-06-06"], ["2099-06-07"]]);
    expect(dayRuns([], () => true)).toEqual([]);
  });

  it("counts days, shifts and places, and every day of the period stands there", () => {
    expect(periodDays("2099-06-10", "2099-06-12")).toEqual([
      "2099-06-10",
      "2099-06-11",
      "2099-06-12",
    ]);
    const totals = planningTotals(
      plan([
        shift("s1", "2099-06-10", "Opbouw"),
        shift("s2", "2099-06-10", "Show"),
      ]) as Planning,
    );
    expect(totals).toMatchObject({ days: 1, shifts: 2, slots: 8 });
  });

  it("a new project: every day stands there, closed, and a shift can be added", async () => {
    const { user } = open(plan([]));
    // Three empty days in a row are one row; open, each day stands with Shift op deze dag.
    expect(await screen.findByText("wo 10 tot vr 12 jun")).toBeTruthy();
    expect(screen.getByText("Geen werk op 3 dagen")).toBeTruthy();
    expect(document.querySelectorAll("details[open]")).toHaveLength(0);
    await user.click(screen.getByText("wo 10 tot vr 12 jun"));
    expect(screen.getByText("donderdag 11 juni")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Shift toevoegen op donderdag 11 juni" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Shift toevoegen" })).toBeTruthy();
    const steps = screen.getByRole("navigation", { name: "Stappen van dit project" });
    expect(within(steps).getByRole("link", { name: /Opzet/ }).getAttribute("href")).toBe("/projecten/p1/rollen");
  });

  it("without a role on the project there is no shift to add, and it says why", async () => {
    open(plan([]), []);
    expect(await screen.findByText(/Er zijn nog geen rollen/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Shift/ })).toBeNull();
  });

  it("the tabs are the four steps, then Kosten, Chat and Historie; no tab Dagen, Rollen or Mensen", async () => {
    open(plan([]));
    const tabs = await screen.findByRole("navigation", {
      name: "Stappen van dit project",
    });
    expect(
      within(tabs)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Opzet", "Uitvragen", "Inplannen", "Dossiers", "Kosten", "Chat", "Historie"]);
    expect(
      within(tabs).getByRole("link", { name: "Chat" }).getAttribute("href"),
    ).toBe("/projecten/p1/chat");
  });

  const day = (date: string) => document.querySelector(`[data-day="${date}"]`) as HTMLElement;
  const saves = (calls: ReturnType<typeof functions>) => calls.filter((c) => c.name === "save-shift").map((c) => c.body);
  const booked = { id: "a1", kind: "booking", roleId: "r1", state: "accepted", name: "Sven de Vries" };

  it("a shift shows its times, its numbers and how many stand, never a price", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw", { people: [booked] })]));
    expect(await screen.findByText("08:00 tot 17:00")).toBeTruthy();
    expect(screen.getByText("1 shift · 1 van 4 staan")).toBeTruthy();
    expect(screen.getByText("1/4")).toBeTruthy();
    expect((screen.getByLabelText("Aantal stagehand") as HTMLInputElement).value).toBe("4");
    expect(screen.getByText("van de rol: 2")).toBeTruthy();
    // Inplannen counts the places that are open (O.46).
    expect(within(screen.getByRole("link", { name: /Inplannen/ })).getByLabelText("3 open plekken").textContent).toBe("3");
    expect(document.body.textContent).not.toMatch(/€/);
  });

  it("adds one shift on more days at once, past midnight, with the number of the role to start from", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftIds: ["s8", "s9"], mailed: 0 } }));
    const { user } = open(plan([]));
    await user.click(await screen.findByRole("button", { name: "Shift toevoegen op donderdag 11 juni" }));
    const form = await screen.findByRole("dialog");
    await user.type(within(form).getByLabelText(/Naam van de shift/), "Afbouw");
    const start = within(form).getByLabelText("Begin");
    const end = within(form).getByLabelText("Eind");
    await user.clear(start);
    await user.type(start, "18:00");
    await user.clear(end);
    await user.type(end, "02:00");
    expect(within(form).getByText(/Eindigt de volgende dag/)).toBeTruthy();
    const count = within(form).getByLabelText("Aantal stagehand") as HTMLInputElement;
    expect(count.value).toBe("2");
    await user.clear(count);
    await user.type(count, "3");
    await user.click(within(form).getByRole("checkbox", { name: "vr 12 jun" }));
    await user.click(within(form).getByRole("button", { name: "Shift toevoegen op 2 dagen" }));
    await waitFor(() =>
      expect(saves(calls)).toEqual([
        {
          projectId: "p1",
          days: ["2099-06-11", "2099-06-12"],
          name: "Afbouw",
          startsAt: "18:00",
          endsAt: "02:00",
          needs: [{ roleId: "r1", count: 3 }],
        },
      ]),
    );
    expect(await screen.findByText("De shift staat op 2 dagen.")).toBeTruthy();
  });

  it("a name used before fills in the name and the times", async () => {
    const { user } = open(plan([]));
    await user.click(await screen.findByRole("button", { name: "Shift toevoegen" }));
    const form = await screen.findByRole("dialog");
    await user.click(await within(form).findByRole("button", { name: "Opbouw" }));
    expect((within(form).getByLabelText(/Naam van de shift/) as HTMLInputElement).value).toBe("Opbouw");
    expect((within(form).getByLabelText("Begin") as HTMLInputElement).value).toBe("07:30");
    // No day yet: nothing to add.
    expect(within(form).getByText("Kies minstens een dag.")).toBeTruthy();
    expect((within(form).getByRole("button", { name: "Shift toevoegen" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("the same shift does not come twice: the form says where it stands and goes there", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftIds: ["s9"], mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await user.click(await screen.findByRole("button", { name: "Shift toevoegen op woensdag 10 juni" }));
    const form = await screen.findByRole("dialog");
    await user.type(within(form).getByLabelText(/Naam van de shift/), "opbouw");
    expect(within(form).getByText("Opbouw, 08:00 tot 17:00, staat al op wo 10 jun.")).toBeTruthy();
    expect((within(form).getByRole("button", { name: "Shift toevoegen" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(within(form).getByRole("button", { name: "Naar de shift op woensdag 10 juni" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(within(day("2099-06-10")).getByLabelText("Aantal stagehand"));
    expect(calls).toHaveLength(0);
  });

  it("refuses an end equal to the begin, in the form", async () => {
    const calls = functions(() => ({ ok: true, data: {} }));
    const { user } = open(plan([]));
    await user.click(await screen.findByRole("button", { name: "Shift toevoegen op woensdag 10 juni" }));
    const form = await screen.findByRole("dialog");
    await user.type(within(form).getByLabelText(/Naam van de shift/), "Show");
    const end = within(form).getByLabelText("Eind");
    await user.clear(end);
    await user.type(end, "08:00");
    await user.click(within(form).getByRole("button", { name: "Shift toevoegen" }));
    expect(await within(form).findByText("Het eind is gelijk aan het begin. Kies een ander eind.")).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it("plus on the shift saves by itself, and several clicks are one change", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftId: "s1", mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await screen.findByText("08:00 tot 17:00");
    const more = within(day("2099-06-10")).getByRole("button", { name: "Een meer" });
    await user.click(more);
    await user.click(more);
    await waitFor(() => expect(saves(calls)).toHaveLength(1), { timeout: 2000 });
    expect(saves(calls)[0]).toMatchObject({ shiftId: "s1", name: "Opbouw", startsAt: "08:00", needs: [{ roleId: "r1", count: 6 }] });
  });

  it("a number that is not saved comes back, with a message", async () => {
    functions(() => ({ ok: false, error: { code: "internal" } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await screen.findByText("08:00 tot 17:00");
    await user.click(within(day("2099-06-10")).getByRole("button", { name: "Een meer" }));
    expect(await screen.findByText(/Het aantal is niet opgeslagen/, undefined, { timeout: 2000 })).toBeTruthy();
    expect((screen.getByLabelText("Aantal stagehand") as HTMLInputElement).value).toBe("4");
  });

  it("fewer places than people asks first; Annuleren leaves the number, and a role with people stays on", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftId: "s1", mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", { needs: [{ roleId: "r1", count: 2, yes: 1 }], people: [booked] })]));
    const count = (await screen.findByLabelText("Aantal stagehand")) as HTMLInputElement;
    const fewer = within(day("2099-06-10")).getByRole("button", { name: "Een minder" });
    await user.click(fewer);
    const ask = await screen.findByRole("dialog", { name: "Minder plekken voor stagehand?" });
    expect(within(ask).getByText(/rekenen 2 mensen op een plek/)).toBeTruthy();
    await user.click(within(ask).getByRole("button", { name: "Annuleren" }));
    await waitFor(() => expect(count.value).toBe("2"));
    expect(calls).toHaveLength(0);
    // To nothing with someone on it: first Inplannen.
    await user.clear(count);
    await user.type(count, "0");
    expect(await screen.findByRole("dialog", { name: "Er staan nog mensen op deze rol" })).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it("another role goes on the shift, next to what stands there", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftId: "s1", mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]), [roleRow("r1", "stagehand"), roleRow("r2", "rigger")]);
    await user.click(await screen.findByRole("button", { name: "Rol op deze shift" }));
    const dialog = await screen.findByRole("dialog");
    // The only one left is ticked already, with the number of the role.
    expect(within(dialog).queryByRole("checkbox", { name: "stagehand" })).toBeNull();
    expect((within(dialog).getByRole("checkbox", { name: "rigger" }) as HTMLInputElement).checked).toBe(true);
    await user.click(within(dialog).getByRole("button", { name: "Op de shift zetten" }));
    await waitFor(() =>
      expect(saves(calls)[0]).toMatchObject({
        needs: [
          { roleId: "r1", count: 4 },
          { roleId: "r2", count: 2 },
        ],
      }),
    );
    expect(await screen.findByText("rigger staat op Opbouw. Vraag er mensen voor in Uitvragen.")).toBeTruthy();
  });

  it("copies the shifts of a day; a day that has them all is off", async () => {
    const calls = functions(() => ({ ok: true, data: { made: 1, mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw"), shift("s2", "2099-06-11", "Opbouw")]));
    await user.click(await screen.findByRole("button", { name: "Shifts van woensdag 10 juni kopiëren naar andere dagen" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("4 × stagehand")).toBeTruthy();
    expect((within(dialog).getByRole("checkbox", { name: /do 11 jun/ }) as HTMLInputElement).disabled).toBe(true);
    await user.click(within(dialog).getByRole("checkbox", { name: "vr 12 jun" }));
    await user.click(within(dialog).getByRole("button", { name: "Kopiëren naar 1 dag" }));
    await waitFor(() => expect(calls.find((c) => c.name === "copy-shifts")?.body).toEqual({ shiftIds: ["s1"], days: ["2099-06-12"] }));
    expect(await screen.findByText(/1 shift toegevoegd op vr 12 jun/)).toBeTruthy();
  });

  it("Shift wijzigen: another day or time shows first whom it touches, and Terug keeps what was filled in", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 2 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", { people: [booked] })]), undefined, [
      person("worker", "Sven de Vries", { signed: true }),
      person("no", "Fleur de Jong"),
      person("staff", "Mila Jansen"),
    ]);
    await user.click(await screen.findByRole("button", { name: "Opbouw op woensdag 10 juni wijzigen" }));
    const form = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    fireEvent.change(within(form).getByLabelText("Dag"), { target: { value: "2099-06-12" } });
    fireEvent.change(within(form).getByLabelText("Begin"), { target: { value: "09:00" } });
    await user.click(within(form).getByRole("button", { name: "Bekijk wat er verandert" }));
    let look = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    expect(await within(look).findByText("Staan erop: opnieuw vragen")).toBeTruthy();
    expect(within(look).getByText("Zeiden nee: ook vragen")).toBeTruthy();
    expect(within(look).getByText("Al getekend")).toBeTruthy();
    expect(within(look).getByText("Opbouw, vr 12 jun, 09:00 tot 17:00")).toBeTruthy();
    expect(calls).toHaveLength(0);
    await user.click(within(look).getByRole("button", { name: "Terug" }));
    const again = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    expect((within(again).getByLabelText("Dag") as HTMLInputElement).value).toBe("2099-06-12");
    await user.click(within(again).getByRole("button", { name: "Bekijk wat er verandert" }));
    look = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    await user.type(await within(look).findByLabelText("Bericht erbij (mag leeg blijven)"), "De vergunning schuift op");
    await user.click(within(look).getByRole("button", { name: "Wijzigen en 2 mensen vragen" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "change-schedule")?.body).toEqual({
        projectId: "p1",
        moves: [{ shiftId: "s1", day: "2099-06-12", name: "Opbouw", startsAt: "09:00", endsAt: "17:00" }],
        drops: [],
        startsOn: "2099-06-10",
        endsOn: "2099-06-12",
        cancel: [],
        note: "De vergunning schuift op",
      }),
    );
    expect(await screen.findByText("Gewijzigd. 3 mensen krijgen bericht.")).toBeTruthy();
  });

  it("another day without anyone on it saves at once", async () => {
    const calls = functions(() => ({ ok: true, data: { shiftId: "s1", mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await user.click(await screen.findByRole("button", { name: "Opbouw op woensdag 10 juni wijzigen" }));
    const form = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    fireEvent.change(within(form).getByLabelText("Dag"), { target: { value: "2099-06-11" } });
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(saves(calls)[0]).toMatchObject({ shiftId: "s1", day: "2099-06-11", needs: [{ roleId: "r1", count: 4 }] }));
  });

  it("the window also comes when someone only said no", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 1 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]), undefined, [person("no", "Fleur de Jong")]);
    await user.click(await screen.findByRole("button", { name: "Opbouw op woensdag 10 juni wijzigen" }));
    const form = await screen.findByRole("dialog", { name: "Shift wijzigen" });
    fireEvent.change(within(form).getByLabelText("Dag"), { target: { value: "2099-06-11" } });
    await user.click(within(form).getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("Zeiden nee: ook vragen")).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it("Shift weghalen names whose whole job drops, apart, and sends that job along", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 2 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw", { people: [booked] })]), undefined, [
      person("worker", "Noor van Dijk", { last: true, bookingId: "b9" }),
      person("worker", "Sven de Vries", { bookingId: "b1" }),
    ]);
    await user.click(await screen.findByRole("button", { name: "Opbouw op woensdag 10 juni wijzigen" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Shift weghalen" }));
    const look = await screen.findByRole("dialog", { name: "Shift weghalen" });
    const whole = (await within(look).findByText("Hele klus vervalt")).parentElement!;
    expect(within(whole).getByText("Noor van Dijk")).toBeTruthy();
    await user.click(within(look).getByRole("button", { name: "Laten vervallen en 2 mensen berichten" }));
    await waitFor(() => expect(calls.find((c) => c.name === "change-schedule")?.body).toMatchObject({ drops: ["s1"], moves: [], cancel: ["b9"] }));
  });

  it("a day moves outside the period, not onto its own double; a refusal says why", async () => {
    const calls = functions(() => ({ ok: false, error: { code: "conflict", reason: "started" } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw"), shift("s2", "2099-06-11", "Opbouw")]));
    await user.click(await screen.findByRole("button", { name: "woensdag 10 juni verplaatsen" }));
    const step = await screen.findByRole("dialog", { name: "woensdag 10 juni verplaatsen" });
    expect(within(step).getByText("Deze dag valt buiten de periode. Het project loopt dan van do 11 tot za 13 jun 2099.")).toBeTruthy();
    const next = within(step).getByRole("button", { name: "Bekijk wat er verandert" }) as HTMLButtonElement;
    fireEvent.change(within(step).getByLabelText("Naar welke dag"), { target: { value: "2099-06-11" } });
    expect(next.disabled).toBe(true);
    expect(within(step).getByText(/staat al op do 11 jun/)).toBeTruthy();
    fireEvent.change(within(step).getByLabelText("Naar welke dag"), { target: { value: "2099-06-13" } });
    await user.click(next);
    const look = await screen.findByRole("dialog", { name: "Dag verplaatsen" });
    expect(await within(look).findByText(/Er gaat geen bericht uit/)).toBeTruthy();
    await user.click(within(look).getByRole("button", { name: "Verplaatsen" }));
    await waitFor(() => expect(calls[0]?.body).toMatchObject({ moves: [{ shiftId: "s1", day: "2099-06-13" }], startsOn: "2099-06-11", endsOn: "2099-06-13" }));
    expect(await within(look).findByText(/is al begonnen/)).toBeTruthy();
  });

  it("the last day drops and the project gets shorter; an empty day in the middle stays; a day comes on", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: 0 } }));
    const { user } = open(plan([shift("s1", "2099-06-10", "Opbouw")]));
    await user.click(await screen.findByText("do 11 tot vr 12 jun"));
    await user.click(screen.getByRole("button", { name: "donderdag 11 juni laten vervallen" }));
    expect(await screen.findByText(/Deze dag is al leeg/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "vrijdag 12 juni laten vervallen" }));
    const look = await screen.findByRole("dialog", { name: "Dag laten vervallen" });
    expect(within(look).getByText("De dag is weg")).toBeTruthy();
    await user.click(await within(look).findByRole("button", { name: "Laten vervallen" }));
    await waitFor(() => expect(calls[0]?.body).toMatchObject({ drops: [], moves: [], startsOn: "2099-06-10", endsOn: "2099-06-11" }));
    await user.click(await screen.findByRole("button", { name: "Dag toevoegen" }));
    const add = await screen.findByRole("dialog", { name: "Dag toevoegen" });
    await user.click(within(add).getByRole("radio", { name: /dinsdag 9 juni/ }));
    await user.click(within(add).getByRole("button", { name: "Toevoegen" }));
    await waitFor(() => expect(calls[1]?.body).toMatchObject({ startsOn: "2099-06-09", endsOn: "2099-06-12" }));
  });

  it("without a subscription: readable, nothing to change", async () => {
    open(plan([shift("s1", "2099-06-10", "Opbouw")], { open: false }));
    expect(await screen.findByText("08:00 tot 17:00")).toBeTruthy();
    expect(screen.getByText("4 × stagehand")).toBeTruthy();
    expect(screen.getByText("Je kunt de dagen lezen. Aanpassen kan weer als je abonnement loopt.")).toBeTruthy();
    expect(within(day("2099-06-10")).queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Shift toevoegen" })).toBeNull();
  });
});
