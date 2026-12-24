// F5 Beschikbaarheid (step 3.1, ARCHITECTUUR 3.82), inside the shell of the app, with a pretend Supabase.
// Today is Wednesday 3 March 2027 in these tests.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { addDays } from "~/core/i18n/format";
import { groupRules } from "~/modules/passport/availability";
import { monthWeeks, tapDay } from "~/modules/passport/calendar";
import AvailabilityPage from "~/modules/passport/pages/AvailabilityPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "mark@dewitlicht.nl" };

type Day = { day: string; jobs: string[]; blocked: boolean; held: unknown[]; rule: boolean; is_available: boolean };

/** What my_availability answers: free, except the days the test gives. */
function month(special: Record<string, Partial<Day>> = {}) {
  return ({ from_day, to_day }: { from_day: string; to_day: string }) => {
    const days: Day[] = [];
    for (let day = from_day; day <= to_day; day = addDays(day, 1))
      days.push({ day, jobs: [], blocked: false, held: [], rule: false, is_available: true, ...special[day] });
    return days;
  };
}

function open({ days = month(), blocks = [] as Array<Record<string, unknown>>, rules = [] as Array<Record<string, unknown>> } = {}) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")],
      availability_blocks: blocks,
      availability_rules: rules,
      profiles: [{ id: "u1", busy_from_hours: 0, hold_days: 14 }],
    },
    rpc: { admin_step: "none", my_availability: days },
  });
  const router = createMemoryRouter([{ Component: AppLayout, children: [{ path: "/beschikbaarheid", Component: AvailabilityPage }] }], {
    initialEntries: ["/beschikbaarheid"],
  });
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
}

const dayButton = (day: string) => document.querySelector<HTMLButtonElement>(`button[data-day="${day}"]`)!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-03-03T10:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

describe("F5 Beschikbaarheid (3.1)", () => {
  it("empty: his jobs are in it on their own, and he need not do anything", async () => {
    open();
    expect(await screen.findByText("Je klussen in Kordis staan er vanzelf in. Kan je verder altijd, dan hoef je hier niets te doen.")).toBeTruthy();
    expect(screen.getByText("Een opdrachtgever in je netwerk ziet alleen of je beschikbaar bent of niet. Nooit waarom, en nooit voor wie je dan werkt.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "maart 2027" })).toBeTruthy();
    // The past cannot be blocked, and there is no month before this one.
    expect(dayButton("2027-03-02").disabled).toBe(true);
    expect(screen.getByRole("button", { name: "Vorige maand" })).toBeDisabled();
  });

  it("blocks a week of holiday in three taps", async () => {
    const fake = open();
    await screen.findByRole("heading", { name: "maart 2027" });
    await fake.user.click(dayButton("2027-03-15"));
    await fake.user.click(dayButton("2027-03-21"));
    expect(screen.getByText("Gekozen: 15-03-2027 tot en met 21-03-2027")).toBeTruthy();
    await fake.user.click(screen.getByRole("button", { name: "Blokkeren" }));
    await waitFor(() => expect(fake.writes.some((w) => w.table === "availability_blocks" && w.action === "insert")).toBe(true));
    expect(fake.writes.find((w) => w.table === "availability_blocks")!.rows).toEqual({
      profile_id: "u1",
      starts_on: "2027-03-15",
      ends_on: "2027-03-21",
      hours: null,
      reason: null,
    });
  });

  it("the second tap before the first swaps them, and one day can be blocked with hours and a note", async () => {
    const fake = open();
    await screen.findByRole("heading", { name: "maart 2027" });
    await fake.user.click(dayButton("2027-03-10"));
    await fake.user.click(dayButton("2027-03-08"));
    expect(screen.getByText("Gekozen: 08-03-2027 tot en met 10-03-2027")).toBeTruthy();
    await fake.user.click(dayButton("2027-03-12"));
    expect(screen.getByText("Gekozen: 12-03-2027")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Uren per dag/), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText(/Notitie/), { target: { value: "Tandarts" } });
    expect(screen.getByText("Alleen voor jou. Niemand anders ziet dit.")).toBeTruthy();
    await fake.user.click(screen.getByRole("button", { name: "Blokkeren" }));
    await waitFor(() => expect(fake.writes.find((w) => w.table === "availability_blocks")?.rows).toMatchObject({ starts_on: "2027-03-12", ends_on: "2027-03-12", hours: 3, reason: "Tandarts" }));
  });

  it("a block on a day with a job: the job stays, and the panel says so", async () => {
    const fake = open({ days: month({ "2027-03-18": { jobs: ["Podium Noord"], is_available: false } }) });
    await screen.findByRole("heading", { name: "maart 2027" });
    expect(dayButton("2027-03-18")).toHaveAccessibleName("do 18 mrt: Klus bij Podium Noord");
    await fake.user.click(dayButton("2027-03-17"));
    await fake.user.click(dayButton("2027-03-19"));
    expect(screen.getByText("Op deze dag heb je een klus bij Podium Noord. De klus blijft staan.")).toBeTruthy();
  });

  it("a day says what it holds: blocked, held for an inquiry, a fixed rule", async () => {
    open({
      days: month({
        "2027-03-22": { blocked: true, rule: true, is_available: false },
        "2027-03-24": { held: [{ orgName: "Podium Noord", until: "2027-03-08" }], is_available: false },
      }),
    });
    await screen.findByRole("heading", { name: "maart 2027" });
    expect(dayButton("2027-03-22")).toHaveAccessibleName("ma 22 mrt: Geblokkeerd, Vaste regel");
    expect(dayButton("2027-03-24")).toHaveAccessibleName("wo 24 mrt: Vastgehouden voor Podium Noord tot 08-03-2027");
    expect(dayButton("2027-03-25")).toHaveAccessibleName("do 25 mrt: Vrij");
  });

  it("removes a block at once, without a question", async () => {
    const fake = open({ blocks: [{ id: "b1", starts_on: "2027-08-01", ends_on: "2027-08-31", hours: null, reason: "Vakantie" }] });
    const list = (await screen.findByText("Van 01-08-2027 tot en met 31-08-2027 niet")).closest("li")!;
    expect(within(list).getByText("Vakantie")).toBeTruthy();
    await fake.user.click(within(list).getByRole("button", { name: "Verwijderen" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(fake.writes.some((w) => w.table === "availability_blocks" && w.action === "delete")).toBe(true));
  });

  it("adds a fixed rule for days of the week, and asks for at least one day", async () => {
    const fake = open();
    await screen.findByRole("heading", { name: "maart 2027" });
    const card = screen.getByText("Vaste regels").closest("section, div[class]")!.parentElement!;
    await fake.user.click(within(card).getByRole("button", { name: "Regel toevoegen" }));
    const buttons = within(card).getAllByRole("button", { name: "Regel toevoegen" });
    await fake.user.click(buttons[buttons.length - 1]!);
    expect(await screen.findByText("Kies minstens een dag.")).toBeTruthy();
    await fake.user.click(screen.getByRole("checkbox", { name: "maandag" }));
    await fake.user.click(screen.getByRole("checkbox", { name: "dinsdag" }));
    await fake.user.click(buttons[buttons.length - 1]!);
    await waitFor(() => expect(fake.writes.some((w) => w.table === "availability_rules")).toBe(true));
    expect(fake.writes.find((w) => w.table === "availability_rules")!.rows).toEqual([
      { profile_id: "u1", weekday: 1, is_available: false, valid_from: "2027-03-03", valid_until: null },
      { profile_id: "u1", weekday: 2, is_available: false, valid_from: "2027-03-03", valid_until: null },
    ]);
  });

  it("a period in the form for a rule becomes a block", async () => {
    const fake = open();
    await screen.findByRole("heading", { name: "maart 2027" });
    await fake.user.click(screen.getByRole("button", { name: "Regel toevoegen" }));
    await fake.user.click(screen.getByRole("radio", { name: /Of in een periode/ }));
    expect(screen.getByText("Een periode komt bij je blokkades te staan.")).toBeTruthy();
    fireEvent.change(document.querySelector("input[name=from]")!, { target: { value: "2027-08-01" } });
    fireEvent.change(document.querySelector("input[name=to]")!, { target: { value: "2027-08-31" } });
    const buttons = screen.getAllByRole("button", { name: "Regel toevoegen" });
    await fake.user.click(buttons[buttons.length - 1]!);
    await waitFor(() => expect(fake.writes.find((w) => w.table === "availability_blocks")?.rows).toMatchObject({ starts_on: "2027-08-01", ends_on: "2027-08-31", hours: null }));
    expect(fake.writes.some((w) => w.table === "availability_rules")).toBe(false);
  });

  it("shows a rule of several days as one line, and its settings save on their own", async () => {
    const fake = open({
      rules: [
        { id: "r1", weekday: 2, valid_from: "2027-01-01", valid_until: null },
        { id: "r2", weekday: 1, valid_from: "2027-01-01", valid_until: null },
      ],
    });
    expect(await screen.findByText("Elke maandag en dinsdag niet")).toBeTruthy();
    const hold = screen.getByLabelText(/Hoe lang ik dagen vasthoud/);
    fireEvent.change(hold, { target: { value: "70" } });
    expect(await screen.findByText("Kies een getal van 1 tot en met 60.")).toBeTruthy();
    fireEvent.change(hold, { target: { value: "10" } });
    await waitFor(() => expect(fake.writes.find((w) => w.table === "profiles")?.rows).toEqual({ hold_days: 10 }), { timeout: 3000 });
    expect(await screen.findByText("Opgeslagen")).toBeTruthy();
  });
});

describe("the month and the rules", () => {
  it("weeks start on Monday, and a tap after a whole period starts again", () => {
    const weeks = monthWeeks("2027-03");
    expect(weeks[0]!.slice(0, 2)).toEqual(["2027-03-01", "2027-03-02"]);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(tapDay({ from: "2027-03-01", to: "2027-03-05" }, "2027-03-09")).toEqual({ from: "2027-03-09", to: null });
  });

  it("days of the week with the same period are one rule, Monday first", () => {
    const rules = groupRules([
      { id: "a", weekday: 0, valid_from: "2027-01-01", valid_until: null },
      { id: "b", weekday: 3, valid_from: "2027-01-01", valid_until: null },
      { id: "c", weekday: 5, valid_from: "2027-02-01", valid_until: "2027-06-30" },
    ]);
    expect(rules).toEqual([
      { ids: ["a", "b"], weekdays: [3, 0], validFrom: "2027-01-01", validUntil: null },
      { ids: ["c"], weekdays: [5], validFrom: "2027-02-01", validUntil: "2027-06-30" },
    ]);
  });
});
