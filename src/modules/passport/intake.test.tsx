// F2 Ondernemers-intake (step 1.3, ARCHITECTUUR 3.59), inside the shell of the app, with a pretend Supabase.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import IntakePage from "~/modules/passport/pages/IntakePage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "mark@dewitlicht.nl" };
const questions = [
  { key: "kvk_since", question: { nl: "Sinds wanneer sta je ingeschreven bij de KvK?" }, help: { nl: "Hoe lang je al een onderneming hebt." }, type: "year" },
  { key: "client_count", question: { nl: "Voor hoeveel opdrachtgevers?" }, help: { nl: "Meer dan een." }, type: "single", options: [{ value: "1", label: { nl: "1" } }, { value: "2_3", label: { nl: "2 tot 3" } }] },
  { key: "acquisition", question: { nl: "Hoe kom je aan je opdrachten?" }, help: { nl: "Zelf werk zoeken." }, type: "multiple", options: [{ value: "own_network", label: { nl: "Eigen netwerk" } }, { value: "quotes", label: { nl: "Offertes" } }] },
];
const version = { id: "v1", version: "1.0", questions, is_current: true };
const intake = (id: string, validUntil: string, filledAt: string, answers: Record<string, unknown>) => ({
  id,
  profile_id: "u1",
  answers,
  filled_at: filledAt,
  valid_until: validUntil,
  intake_version_id: "v1",
  intake_versions: version,
});

function open(intakes: Array<Record<string, unknown>> = [], submit: () => unknown = () => [{ outcome: "ok", intake_id: "new", valid_until: addDays(today(), 365) }]) {
  const fake = fakeSupabase({
    user,
    tables: { org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")], intake_versions: [version], profile_intakes: intakes },
    rpc: { admin_step: "none", submit_intake: submit },
  });
  const router = createMemoryRouter(
    [{ Component: AppLayout, children: [{ path: "/paspoort/intake", Component: IntakePage }, { path: "/paspoort", element: <p>paspoort</p> }] }],
    { initialEntries: ["/paspoort/intake"] },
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

describe("F2 Ondernemers-intake (1.3)", () => {
  it("not filled in: the questions with why, and saving needs every answer, jumping to the first empty one", async () => {
    const fake = open();
    expect(await screen.findByText("Nog niet ingevuld")).toBeTruthy();
    expect(screen.getAllByText("Waarom deze vraag")).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Jaar"), { target: { value: "2019" } });
    await fake.user.click(screen.getByRole("button", { name: "Intake vastleggen" }));
    const second = document.querySelector("[data-question=client_count]") as HTMLElement;
    expect(within(second).getByText("Deze vraag is nog niet beantwoord.")).toBeTruthy();
    expect(document.activeElement).toBe(second);
    expect(fake.calls.some((c) => c.name === "submit_intake")).toBe(false);
  });

  it("saves after confirming, says until when, and goes back", async () => {
    const fake = open();
    await screen.findByText("Nog niet ingevuld");
    fireEvent.change(screen.getByLabelText("Jaar"), { target: { value: "2019" } });
    await fake.user.click(screen.getByRole("radio", { name: "2 tot 3" }));
    await fake.user.click(screen.getByRole("checkbox", { name: "Offertes" }));
    await fake.user.click(screen.getByRole("checkbox", { name: "Eigen netwerk" }));
    await fake.user.click(screen.getByRole("button", { name: "Intake vastleggen" }));
    const dialog = await screen.findByRole("dialog", { name: "Intake vastleggen" });
    expect(within(dialog).getByText(/niet meer te wijzigen/)).toBeTruthy();
    await fake.user.click(within(dialog).getByRole("button", { name: "Intake vastleggen" }));
    await screen.findByText(/Je intake is vastgelegd. Hij is geldig tot/);
    expect(fake.calls.find((c) => c.name === "submit_intake")!.args).toEqual({ p_answers: { kvk_since: 2019, client_count: "2_3", acquisition: ["own_network", "quotes"] } });
    await waitFor(() => expect(fake.router.state.location.pathname).toBe("/paspoort"));
    expect(Object.keys(localStorage).some((k) => k.startsWith("kordis.intakeDraft"))).toBe(false);
  });

  it("keeps what was filled in when you leave before saving", async () => {
    const fake = open();
    await screen.findByText("Nog niet ingevuld");
    await fake.user.click(screen.getByRole("radio", { name: "2 tot 3" }));
    expect(JSON.parse(localStorage.getItem("kordis.intakeDraft.u1.1.0")!)).toMatchObject({ answers: { client_count: "2_3" } });
  });

  it("a valid intake is to read, with earlier ones under it; Opnieuw invullen shows the previous answers", async () => {
    const fake = open([
      intake("i2", addDays(today(), 200), "2026-06-01T10:00:00+02:00", { kvk_since: 2019, client_count: "1", acquisition: ["quotes"] }),
      intake("i1", addDays(today(), -165), "2025-06-01T10:00:00+02:00", { kvk_since: 2019, client_count: "1", acquisition: ["own_network"] }),
    ]);
    expect(await screen.findByText(/Ingevuld op 01-06-2026, geldig tot/)).toBeTruthy();
    expect(document.querySelector("[data-block=intake-answers]")!.textContent).toContain("Offertes");
    expect(document.querySelector("[data-form=intake]")).toBeNull();
    expect(screen.getByText("Ingevuld op 01-06-2025, versie 1.0")).toBeTruthy();
    await fake.user.click(screen.getByRole("button", { name: "Opnieuw invullen" }));
    expect(screen.getByText("Op 01-06-2026 antwoordde je: Offertes")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /alles/i })).toBeNull();
    await fake.user.click(screen.getByRole("button", { name: "Intake vastleggen" }));
    expect(within(document.querySelector("[data-question=kvk_since]") as HTMLElement).getByText("Kies Klopt nog of Is veranderd.")).toBeTruthy();
  });

  it("renewing: Klopt nog keeps the old answer, Is veranderd asks the new one, and a new row replaces the old", async () => {
    const fake = open([intake("i2", addDays(today(), 10), "2025-12-31T10:00:00+01:00", { kvk_since: 2019, client_count: "1", acquisition: ["quotes"] })]);
    expect(await screen.findByText(/Je intake verloopt op/)).toBeTruthy();
    const q = (key: string) => document.querySelector(`[data-question=${key}]`) as HTMLElement;
    await fake.user.click(within(q("kvk_since")).getByRole("radio", { name: "Klopt nog" }));
    await fake.user.click(within(q("client_count")).getByRole("radio", { name: "Is veranderd" }));
    expect(within(q("client_count")).getByText("Je nieuwe antwoord")).toBeTruthy();
    await fake.user.click(within(q("client_count")).getByRole("radio", { name: "2 tot 3" }));
    await fake.user.click(within(q("acquisition")).getByRole("radio", { name: "Klopt nog" }));
    await fake.user.click(screen.getByRole("button", { name: "Intake vastleggen" }));
    await fake.user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Intake vastleggen" }));
    await screen.findByText(/Je intake is vastgelegd/);
    expect(fake.calls.find((c) => c.name === "submit_intake")!.args).toEqual({ p_answers: { kvk_since: 2019, client_count: "2_3", acquisition: ["quotes"] } });
  });

  it("says so when the database refuses, and keeps the answers", async () => {
    const fake = open([], () => [{ outcome: "invalid", intake_id: null, valid_until: null }]);
    await screen.findByText("Nog niet ingevuld");
    fireEvent.change(screen.getByLabelText("Jaar"), { target: { value: "2019" } });
    await fake.user.click(screen.getByRole("radio", { name: "1" }));
    await fake.user.click(screen.getByRole("checkbox", { name: "Offertes" }));
    await fake.user.click(screen.getByRole("button", { name: "Intake vastleggen" }));
    await fake.user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Intake vastleggen" }));
    expect(await screen.findByText("Het ligt aan ons of aan de verbinding. Wat je had ingevuld is er nog.")).toBeTruthy();
    expect((screen.getByRole("radio", { name: "1" }) as HTMLInputElement).checked).toBe(true);
  });
});
