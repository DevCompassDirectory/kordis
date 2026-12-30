// D1 Uitnodiging accepteren (step 0.7), with a pretend accept-org-invite and a pretend Supabase.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { storageKey } from "~/core/auth/activeParty";
import { inviteKey } from "~/core/auth/registration";
import { readReturn } from "~/core/auth/returnTo";
import { resetSessionForTest } from "~/core/auth/session";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import InvitePage from "./InvitePage";

const TOKEN = "uitnodiging-anna-0123456789abcdef";
const open = {
  state: "open",
  purpose: "org_invite",
  email: "anna@a.nl",
  expiresAt: "2027-01-03T10:00:00Z",
  role: "planner",
  orgName: "De Wit Licht",
  inviterName: "Mark de Wit",
  hasAccount: false,
};

type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;

function fakeSupabase(signedIn: { id: string; email: string } | null = null) {
  let listener: Listener = () => undefined;
  const signIns: string[] = [];
  const empty = { select: () => empty, eq: () => empty, in: () => empty, then: (done: (v: unknown) => unknown) => done({ data: [], error: null }) };
  setSupabaseForTest({
    auth: {
      getSession: async () => ({ data: { session: signedIn ? { user: signedIn, access_token: "jwt" } : null } }),
      onAuthStateChange: (callback: Listener) => {
        listener = callback;
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      signInWithPassword: async ({ email }: { email: string }) => {
        signIns.push(email);
        const user = { id: "new-user", email };
        setTimeout(() => listener("SIGNED_IN", { user }), 0);
        return { data: { user, session: { user } }, error: null };
      },
      signOut: async () => {
        setTimeout(() => listener("SIGNED_OUT", null), 0);
        return { error: null };
      },
    },
    from: () => empty,
  } as unknown as KordisClient);
  return { signIns };
}

function fakeFunction(answer: (body: Record<string, unknown>) => unknown) {
  const bodies: Array<Record<string, unknown>> = [];
  vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      bodies.push(body);
      return new Response(JSON.stringify(answer(body)));
    }),
  );
  return bodies;
}

const viewing =
  (view: unknown, other: (body: Record<string, unknown>) => unknown = () => ({ ok: true, data: {} })) =>
  (body: Record<string, unknown>) =>
    body.action === "view" ? { ok: true, data: view } : other(body);

function openPage() {
  const router = createMemoryRouter(
    [
      { path: "/uitnodiging/:token", Component: InvitePage },
      { path: "/registreren/:type", element: <main data-page="C3" /> },
      { path: "/inloggen", element: <main data-page="C1" /> },
      { path: "/start", element: <main data-page="E1" /> },
    ],
    { initialEntries: [`/uitnodiging/${TOKEN}`] },
  );
  render(<RouterProvider router={router} />);
  return { router, user: userEvent.setup() };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe("D1 voor een collega", () => {
  it("zonder account: zien, dan een account op de pagina, en daarna in de omgeving van het bedrijf", async () => {
    const { signIns } = fakeSupabase();
    const bodies = fakeFunction(viewing(open, () => ({ ok: true, data: { orgId: "org-1", signIn: true, email: "anna@a.nl" } })));
    const { router, user } = openPage();
    expect(await screen.findByRole("heading", { name: "Mark de Wit nodigt je uit bij De Wit Licht" })).toBeTruthy();
    expect(screen.getByText("Je krijgt toegang als Planner.")).toBeTruthy();
    expect(screen.getByText("Je maakt projecten, huurt mensen in en rondt dossiers af en legt ze vast.")).toBeTruthy();
    // Toegang, never rol (B.31).
    expect(document.querySelector("[data-invite-access]")?.textContent).not.toMatch(/\brol\b/i);
    // The action in the bar of the app, under the content on a wide screen (O.31).
    const bar = document.querySelector("[data-sticky-wide]");
    expect(bar?.getAttribute("data-sticky-wide")).toBe("static");
    expect(bar?.textContent).toContain("Toegang als Planner bij De Wit Licht");
    expect(bar?.querySelector("button")?.textContent).toBe("Dit is niet voor mij");
    expect(screen.getByText(/Deze link is geldig tot/)).toBeTruthy();
    expect(bodies[0]).toEqual({ action: "view", token: TOKEN });
    expect(document.title).toBe("Mark de Wit nodigt je uit bij De Wit Licht | Kordis");

    await user.click(screen.getByRole("button", { name: "Accepteren" }));
    expect(screen.getByText("Je e-mailadres is anna@a.nl.")).toBeTruthy();
    await user.type(screen.getByLabelText("Voornaam"), "Anna");
    await user.type(screen.getByLabelText("Achternaam"), "Bos");
    await user.type(screen.getByLabelText("Wachtwoord"), "Paars tapijt op de bühne 7");
    await user.click(screen.getByRole("button", { name: "Maak een account en ga verder" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/start"));
    // The Startpunt shows the tip to link the agenda once (B.31).
    expect(router.state.location.state).toEqual({ calendarTip: true });
    expect(bodies.at(-1)).toEqual({ action: "accept", token: TOKEN, firstName: "Anna", lastName: "Bos", password: "Paars tapijt op de bühne 7" });
    expect(signIns).toEqual(["anna@a.nl"]);
    expect(window.localStorage.getItem(storageKey)).toBe("org-1");
  });

  it("een medewerker ziet dat hij direct op shifts kan, en zijn rollen op het werk", async () => {
    fakeSupabase();
    fakeFunction(viewing({ ...open, role: "employee", workRoles: ["Heftruckchauffeur", "Podiumbouwer"] }));
    openPage();
    expect(await screen.findByText("Je krijgt toegang als Medewerker.")).toBeTruthy();
    expect(screen.getByText(/De Wit Licht kan je na het accepteren direct op shifts zetten\./)).toBeTruthy();
    expect(screen.getByText("Je rollen op het werk")).toBeTruthy();
    const pills = [...document.querySelectorAll("[data-invite-roles] [data-pill]")].map((n) => n.textContent);
    expect(pills).toEqual(["Heftruckchauffeur", "Podiumbouwer"]);
  });

  it("een crewlid ziet wie hem toevoegt en dat een andere leverancier dit niet ziet", async () => {
    fakeSupabase();
    fakeFunction(viewing({ ...open, role: "crew", workRoles: [] }));
    openPage();
    expect(await screen.findByText("Je krijgt toegang als Crewlid.")).toBeTruthy();
    expect(screen.getByText("Werk je ook voor een andere leverancier? Die ziet niet wat je via De Wit Licht doet.")).toBeTruthy();
    expect(screen.getByText(/De Wit Licht levert crew aan andere bedrijven/)).toBeTruthy();
    expect(document.querySelector("[data-invite-roles]")).toBeNull();
  });

  it("met een account maar niet ingelogd: eerst inloggen, en dan terug op dezelfde link", async () => {
    fakeSupabase();
    fakeFunction(viewing({ ...open, hasAccount: true }));
    const { router, user } = openPage();
    await user.click(await screen.findByRole("button", { name: "Accepteren" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/inloggen"));
    expect(readReturn()).toBe(`/uitnodiging/${TOKEN}`);
  });

  it("ingelogd met het juiste account accepteert hij met een klik", async () => {
    fakeSupabase({ id: "anna-1", email: "anna@a.nl" });
    const bodies = fakeFunction(viewing({ ...open, hasAccount: true }, () => ({ ok: true, data: { orgId: "org-1", signIn: false } })));
    const { router, user } = openPage();
    await user.click(await screen.findByRole("button", { name: "Accepteren" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/start"));
    expect(bodies.at(-1)).toEqual({ action: "accept", token: TOKEN });
  });

  it("ingelogd met een ander account: voor wie de link is, en wisselen", async () => {
    fakeSupabase({ id: "x", email: "x@x.nl" });
    fakeFunction(viewing(open));
    openPage();
    expect(await screen.findByText("Deze link is voor anna@a.nl. Je bent nu ingelogd als x@x.nl.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Log uit en ga verder als anna@a.nl" })).toBeTruthy();
  });

  it("Dit is niet voor mij trekt de uitnodiging in", async () => {
    fakeSupabase();
    const bodies = fakeFunction(viewing(open));
    const { user } = openPage();
    await user.click(await screen.findByRole("button", { name: "Dit is niet voor mij" }));
    expect(await screen.findByText("De uitnodiging is ingetrokken. Mark de Wit krijgt een bericht.")).toBeTruthy();
    expect(bodies.at(-1)).toEqual({ action: "decline", token: TOKEN });
  });
});

describe("D1 voor een pilotbedrijf", () => {
  it("het welkom, en Maak je account gaat naar C3 met het token alleen in dit tabblad", async () => {
    fakeSupabase();
    fakeFunction(viewing({ state: "open", purpose: "pilot_invite", email: "mark@dewit.nl", expiresAt: "2027-01-03T10:00:00Z" }));
    const { router, user } = openPage();
    expect(await screen.findByRole("heading", { name: "Welkom bij de pilot van Kordis" })).toBeTruthy();
    expect(screen.getByText("Voor een bedrijf kost het in die tijd niets. Voor een zzp'er is Kordis gratis.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Maak je account" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/registreren/bedrijf"));
    expect(router.state.location.search).toBe("");
    expect(window.sessionStorage.getItem(inviteKey)).toBe(TOKEN);
  });
});

describe("D1 in de standen van een link", () => {
  it("de controle van het BOUWPLAN: een token voor een ander doel opent niets", async () => {
    fakeSupabase();
    fakeFunction(viewing({ state: "invalid" }));
    openPage();
    expect(await screen.findByRole("heading", { name: "Deze link werkt niet" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Accepteren" })).toBeNull();
  });

  it("verlopen noemt wie hem stuurde en vraagt een nieuwe link", async () => {
    fakeSupabase();
    const bodies = fakeFunction(viewing({ state: "expired", purpose: "org_invite", inviterName: "Mark de Wit" }));
    const { user } = openPage();
    await user.click(await screen.findByRole("button", { name: "Vraag een nieuwe link" }));
    expect(await screen.findByText(/Je verzoek is verstuurd/)).toBeTruthy();
    expect(bodies.at(-1)).toEqual({ action: "request", token: TOKEN });
  });

  it("gebruikt, ingetrokken en geblokkeerd", async () => {
    const views: Array<[unknown, string]> = [
      [{ state: "used", purpose: "org_invite", usedAt: "2026-12-19T09:00:00Z" }, "Deze link is al gebruikt"],
      [{ state: "revoked", purpose: "org_invite", inviterName: "Mark de Wit" }, "Deze link is ingetrokken"],
      [{ state: "blocked" }, "Deze link is geblokkeerd"],
    ];
    for (const [view, title] of views) {
      fakeSupabase();
      fakeFunction(viewing(view));
      const { router } = openPage();
      expect(await screen.findByRole("heading", { name: title })).toBeTruthy();
      router.dispose();
      document.body.innerHTML = "";
    }
    expect(screen.queryByText(/de uitnodiging geaccepteerd/)).toBeNull();
  });

  it("mislukt het laden, dan opnieuw proberen", async () => {
    fakeSupabase();
    let first = true;
    fakeFunction((body) => {
      if (first) {
        first = false;
        return { ok: false, error: { code: "unavailable" } };
      }
      return viewing(open)(body);
    });
    const { user } = openPage();
    await user.click(await screen.findByRole("button", { name: "Probeer het opnieuw" }));
    expect(await screen.findByRole("heading", { name: "Mark de Wit nodigt je uit bij De Wit Licht" })).toBeTruthy();
  });
});
