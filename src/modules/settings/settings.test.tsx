// Instellingen, Account (H1, step 0.8), with a pretend Supabase.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { ActiveParty } from "~/core/auth/activeParty";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { paths } from "~/core/routing/paths";
import { themeKey } from "~/core/ui";
import { EmailChange } from "~/modules/settings/components/EmailChange";
import { MyParties } from "~/modules/settings/components/MyParties";
import { NameFields } from "~/modules/settings/components/NameFields";
import { PasswordChange } from "~/modules/settings/components/PasswordChange";
import { ThemeChoice } from "~/modules/settings/components/ThemeChoice";
import {
  builtSettings,
  settingsNavigation,
} from "~/modules/settings/settingsNav";

const party = (extra: Partial<ActiveParty> = {}): ActiveParty => ({
  orgId: "o1",
  name: "De Wit Licht",
  kind: "company",
  canHostProjects: true,
  role: "owner",
  entitlements: ["core"],
  ...extra,
});

function fake(updateResult: { error: unknown } = { error: null }) {
  const calls: string[] = [];
  setSupabaseForTest({
    auth: {
      signInWithPassword: async ({ password }: { password: string }) => {
        calls.push("signIn");
        return password === "het-goede-wachtwoord"
          ? { data: { user: { id: "u1" } }, error: null }
          : {
              data: { user: null },
              error: { code: "invalid_credentials", status: 400 },
            };
      },
      updateUser: async () => {
        calls.push("updateUser");
        return { data: {}, error: null };
      },
      signOut: async () => ({ error: null }),
      resend: async () => ({ error: null }),
      refreshSession: async () => ({ data: {}, error: null }),
    },
    rpc: async (name: string) => {
      calls.push(name);
      return { data: true, error: null };
    },
    from: () => ({ update: () => ({ eq: async () => updateResult }) }),
  } as unknown as KordisClient);
  return calls;
}

function show(element: ReactNode) {
  const router = createMemoryRouter(
    [
      { path: "/instellingen", element: <main>{element}</main> },
      { path: "/start", element: <main data-page="E1" /> },
    ],
    { initialEntries: ["/instellingen"] },
  );
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  setSupabaseForTest(undefined);
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("Instellingen (H1)", () => {
  it("the menu follows H1 3, and shows only what is built", () => {
    const all = new Set([
      "settings",
      "settingsOrg",
      "settingsTeam",
      "settingsRoles",
      "settingsModules",
      "settingsNotifications",
      "settingsCalendar",
      "settingsPrivacy",
    ] as const);
    const keys = (p: ActiveParty) =>
      settingsNavigation(p, all).map((item) => item.route);
    expect(keys(party())).toEqual([...all]);
    expect(keys(party({ role: "planner" }))).toEqual([
      "settings",
      "settingsRoles",
      "settingsNotifications",
      "settingsCalendar",
      "settingsPrivacy",
    ]);
    expect(keys(party({ role: "employee" }))).toEqual([
      "settings",
      "settingsNotifications",
      "settingsCalendar",
      "settingsPrivacy",
    ]);
    expect(keys(party({ kind: "sole_trader" }))).not.toContain("settingsTeam");
    expect(keys(party({ kind: "sole_trader", canHostProjects: false }))).not.toContain("settingsRoles");
    expect(keys(party({ kind: "sole_trader", canHostProjects: true }))).toContain("settingsRoles");
    expect(settingsNavigation(party()).map((item) => item.route)).toEqual(["settings", "settingsOrg", "settingsTeam", "settingsRoles", "settingsModules", "settingsNotifications", "settingsCalendar", "settingsPrivacy"]);
    expect(settingsNavigation(party({ role: "planner" })).map((item) => item.route)).toEqual(["settings", "settingsRoles", "settingsNotifications", "settingsCalendar", "settingsPrivacy"]);
    for (const key of builtSettings) expect(paths[key]).toBeDefined();
  });

  it("Klaar wanneer: without the right password the address does not change", async () => {
    const calls = fake();
    let pending: string | null = null;
    show(
      <EmailChange
        email="mark@dewit.nl"
        pending={null}
        onPending={(next) => (pending = next)}
      />,
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "E-mailadres wijzigen" }),
    );
    await userEvent.type(
      screen.getByLabelText("Nieuw e-mailadres"),
      "mark@nieuw.nl",
    );
    await userEvent.type(screen.getByLabelText("Je wachtwoord"), "fout");
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("Dit wachtwoord klopt niet.")).toBeTruthy();
    expect(calls).not.toContain("updateUser");
    await userEvent.type(
      screen.getByLabelText("Je wachtwoord"),
      "het-goede-wachtwoord",
    );
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    await waitFor(() => expect(pending).toBe("mark@nieuw.nl"));
    expect(calls).toContain("updateUser");
  });

  it("a change that waits shows the new address, with resend and cancel", async () => {
    const calls = fake();
    let pending: string | null = "mark@nieuw.nl";
    show(
      <EmailChange
        email="mark@dewit.nl"
        pending={pending}
        onPending={(next) => (pending = next)}
      />,
    );
    expect(
      await screen.findByText(/mark@nieuw.nl is nog niet bevestigd/),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "E-mailadres wijzigen" }),
    ).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Wijziging annuleren" }),
    );
    await waitFor(() => expect(pending).toBeNull());
    expect(calls).toContain("cancel_email_change");
  });

  it("the password: the current one first, then the new one; done says the other devices signed out", async () => {
    const calls = fake();
    show(<PasswordChange email="mark@dewit.nl" />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Wachtwoord wijzigen" }),
    );
    await userEvent.type(screen.getByLabelText("Huidig wachtwoord"), "fout");
    await userEvent.type(
      screen.getByLabelText("Nieuw wachtwoord"),
      "Zomer op het Veld 2027",
    );
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(await screen.findByText("Dit wachtwoord klopt niet.")).toBeTruthy();
    expect(calls).not.toContain("updateUser");
    await userEvent.type(
      screen.getByLabelText("Huidig wachtwoord"),
      "het-goede-wachtwoord",
    );
    await userEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(
      await screen.findByText(/Op andere apparaten ben je uitgelogd/),
    ).toBeTruthy();
  });

  it("a name is saved when the field is left, an empty one is refused at the field", async () => {
    fake();
    show(
      <NameFields
        userId="u1"
        profile={{
          firstName: "Mark",
          lastName: "de Wit",
          email: "mark@dewit.nl",
          phone: null,
        }}
        soleTrader={false}
        onSaved={() => undefined}
      />,
    );
    const first = await screen.findByLabelText("Voornaam");
    await userEvent.clear(first);
    await userEvent.type(first, "Marco");
    await userEvent.tab();
    expect(await screen.findByText("Opgeslagen")).toBeTruthy();
    await userEvent.clear(first);
    await userEvent.tab();
    expect(await screen.findByText("Vul dit in.")).toBeTruthy();
  });

  it("a phone that fails says so at the field; a sole trader reads who sees it", async () => {
    fake({ error: { message: "nee" } });
    show(
      <NameFields
        userId="u1"
        profile={{
          firstName: "Anna",
          lastName: "Jansen",
          email: "anna@a.nl",
          phone: null,
        }}
        soleTrader
        onSaved={() => undefined}
      />,
    );
    expect(
      await screen.findByText(
        "De bedrijven in je netwerk zien dit nummer. Verder niemand.",
      ),
    ).toBeTruthy();
    await userEvent.type(screen.getByLabelText(/Telefoonnummer/), "bel me");
    await userEvent.tab();
    expect(
      await screen.findByText("Gebruik alleen cijfers, spaties, + en -."),
    ).toBeTruthy();
  });

  it("the theme: light, dark, or as the device, kept in this browser", async () => {
    show(
      <>
        <h2 id="t">Weergave</h2>
        <ThemeChoice labelledBy="t" />
      </>,
    );
    expect(
      await screen.findByRole("radiogroup", { name: "Weergave" }),
    ).toBeTruthy();
    await userEvent.click(screen.getByLabelText("Donker"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(themeKey)).toBe("dark");
    await userEvent.click(screen.getByLabelText("Zoals mijn apparaat"));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(themeKey)).toBeNull();
  });

  it("my companies: each with its role, and a button to work for another", async () => {
    const own = party();
    const other = party({ orgId: "o2", name: "Podium Noord", role: "planner" });
    show(<MyParties party={own} parties={[own, other]} />);
    expect(await screen.findByText("Podium Noord")).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await userEvent.click(
      screen.getByRole("button", { name: "Wissel naar Podium Noord" }),
    );
    expect(localStorage.getItem("kordis-org")).toBe("o2");
    expect(document.querySelector('[data-page="E1"]')).toBeTruthy();
  });
});
