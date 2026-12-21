// F6 Mijn voorwaarden (step 1.4, ARCHITECTUUR 3.60), inside the shell of the app, with a pretend Supabase.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { toRow } from "~/core/patterns/terms/termsSchema";
import { emptyTerms } from "~/core/patterns";
import OwnTermsPage from "~/modules/passport/pages/OwnTermsPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const user = { id: "u1", email: "mark@dewitlicht.nl" };
const set = (id: string, name: string, rateCents: number) => ({
  id,
  org_id: "z1",
  name,
  archived_at: null,
  updated_at: "2027-01-02T10:00:00Z",
  created_at: "2027-01-02T10:00:00Z",
  terms_sets: toRow({ ...emptyTerms(), rateCents }),
});

function open({ sets = [] as Array<Record<string, unknown>>, rpc = {} as Record<string, unknown>, thresholds = [] as Array<Record<string, unknown>> } = {}) {
  const fake = fakeSupabase({
    user,
    tables: { org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")], own_terms: sets, legal_thresholds: thresholds },
    rpc: { admin_step: "none", save_own_terms: [{ outcome: "ok", own_terms_id: "new", terms_set_id: "ts" }], own_terms_offered: false, remove_own_terms: "deleted", ...rpc },
  });
  const router = createMemoryRouter(
    [{ Component: AppLayout, children: [{ path: "/paspoort/voorwaarden", Component: OwnTermsPage }, { path: "/paspoort", element: <p>paspoort</p> }] }],
    { initialEntries: ["/paspoort/voorwaarden"] },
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

describe("F6 Mijn voorwaarden (1.4)", () => {
  it("empty: the form with nothing filled in, and only the price and a name are needed", async () => {
    const fake = open();
    expect(await screen.findByText("Leg je prijs en voorwaarden vast")).toBeTruthy();
    expect(screen.getByText(/Dit is je eigen aanbod. Het is nog geen afspraak./)).toBeTruthy();
    const form = document.querySelector("[data-form=own-terms]") as HTMLElement;
    for (const field of form.querySelectorAll<HTMLInputElement>("input[type=text], input:not([type]), textarea")) expect(field.value).toBe("");
    await fake.user.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("Geef deze set een naam.")).toBeTruthy();
    expect(screen.getByText("Vul een bedrag in.")).toBeTruthy();
    expect(fake.calls.some((c) => c.name === "save_own_terms")).toBe(false);
  });

  it("a day price cannot be saved without hours", async () => {
    const fake = open();
    await screen.findByText("Leg je prijs en voorwaarden vast");
    fireEvent.change(screen.getByLabelText(/Naam van deze set/), { target: { value: "Bouwer" } });
    await fake.user.click(screen.getByRole("radio", { name: "per dag" }));
    fireEvent.change(screen.getByLabelText(/Bedrag, zonder btw/), { target: { value: "360" } });
    await fake.user.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText(/Zonder uren is een dagprijs niet te vergelijken/)).toBeTruthy();
    expect(fake.calls.some((c) => c.name === "save_own_terms")).toBe(false);
  });

  it("saves a new set as a new version, says so, and goes back to the passport", async () => {
    const fake = open();
    await screen.findByText("Leg je prijs en voorwaarden vast");
    fireEvent.change(screen.getByLabelText(/Naam van deze set/), { target: { value: " Bouwer " } });
    fireEvent.change(screen.getByLabelText(/Bedrag, zonder btw/), { target: { value: "45" } });
    await fake.user.click(screen.getByRole("button", { name: "Opslaan" }));
    await screen.findByText("Je voorwaarden zijn opgeslagen.");
    const call = fake.calls.find((c) => c.name === "save_own_terms")!.args as Record<string, unknown>;
    expect(call).toMatchObject({ p_org: "z1", p_own_terms: null, p_name: "Bouwer" });
    expect(call.p_terms).toMatchObject({ rate_cents: 4500, rate_unit: "hour", hours_per_day: null });
    await waitFor(() => expect(fake.router.state.location.pathname).toBe("/paspoort"));
  });

  it("lists the sets; choosing one opens it, Set toevoegen starts empty", async () => {
    const fake = open({ sets: [set("a", "Bouwer", 4500), set("b", "Leidinggevende", 5500)] });
    const sets = await screen.findByText("Mijn sets");
    const list = sets.closest("section, div")!.parentElement as HTMLElement;
    expect(within(list).getByText("Leidinggevende")).toBeTruthy();
    expect((screen.getByLabelText(/Naam van deze set/) as HTMLInputElement).value).toBe("Bouwer");
    await fake.user.click(screen.getByRole("button", { name: /Leidinggevende/ }));
    expect((screen.getByLabelText(/Naam van deze set/) as HTMLInputElement).value).toBe("Leidinggevende");
    await fake.user.click(screen.getByRole("button", { name: "Set toevoegen" }));
    expect((screen.getByLabelText(/Naam van deze set/) as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText(/Bedrag, zonder btw/) as HTMLInputElement).value).toBe("");
  });

  it("removing a set that was never offered says it disappears; one that was, that it goes to the archive", async () => {
    const fake = open({ sets: [set("a", "Bouwer", 4500)] });
    await screen.findByText("Mijn sets");
    await fake.user.click(screen.getByRole("button", { name: "Set verwijderen" }));
    const dialog = await screen.findByRole("dialog", { name: "Set Bouwer verwijderen" });
    expect(within(dialog).getByText(/Je hebt hem nog aan niemand aangeboden/)).toBeTruthy();
    await fake.user.click(within(dialog).getByRole("button", { name: "Set verwijderen" }));
    await waitFor(() => expect(fake.calls.some((c) => c.name === "remove_own_terms")).toBe(true));

    document.body.innerHTML = "";
    resetSessionForTest();
    const second = open({ sets: [set("a", "Bouwer", 4500)], rpc: { own_terms_offered: true } });
    await screen.findByText("Mijn sets");
    await second.user.click(screen.getByRole("button", { name: "Set verwijderen" }));
    const archived = await screen.findByRole("dialog", { name: "Set Bouwer verwijderen" });
    expect(within(archived).getByText(/Hij gaat daarom naar je archief/)).toBeTruthy();
  });

  it("the notice at the price comes only with an amount in the database, and the agreements block says there are none yet", async () => {
    const fake = open();
    await screen.findByText("Leg je prijs en voorwaarden vast");
    fireEvent.change(screen.getByLabelText(/Bedrag, zonder btw/), { target: { value: "30" } });
    expect(document.querySelector("[data-presumption]")).toBeNull();
    expect(screen.getByText(/Je hebt nog geen vaste afspraken/)).toBeTruthy();
    document.body.innerHTML = "";
    resetSessionForTest();
    const withLimit = open({ thresholds: [{ amount_cents: 3900, version: "2027", source_url: null, source_note: "Staatscourant", last_checked_at: "2026-12-01" }] });
    await screen.findByText("Leg je prijs en voorwaarden vast");
    fireEvent.change(screen.getByLabelText(/Bedrag, zonder btw/), { target: { value: "30" } });
    expect(await screen.findByText("Deze prijs ligt op of onder de wettelijke grens")).toBeTruthy();
    expect(fake.calls.length + withLimit.calls.length).toBeGreaterThan(0);
  });
});
