// Registering (step 0.5): C2, C3 and C4, with a pretend function and a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultMode } from "~shared/../register-account/handle.ts";
import { countryCode, numberFields } from "~shared/registration.ts";
import { inviteKey, registrationMode } from "~/core/auth/registration";
import { resetSessionForTest } from "~/core/auth/session";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import ChooseAccountPage from "./ChooseAccountPage";
import ConfirmEmailPage from "./ConfirmEmailPage";
import RegisterPage from "./RegisterPage";

type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;

function fakeSupabase(options: { resend?: "ok" | "tooMany" } = {}) {
  let listener: Listener = () => undefined;
  const calls = { resend: [] as string[], verify: [] as string[] };
  const user = { id: "u1", email: "mark@dewit.nl" };
  const empty = { select: () => empty, eq: () => empty, then: (done: (v: unknown) => unknown) => done({ data: [], error: null }) };
  setSupabaseForTest({
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (callback: Listener) => {
        listener = callback;
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      verifyOtp: async ({ token_hash }: { token_hash: string }) => {
        calls.verify.push(token_hash);
        if (token_hash !== "geldig-token-123") return { data: {}, error: { status: 403, code: "otp_expired" } };
        setTimeout(() => listener("SIGNED_IN", { user }), 0);
        return { data: { user }, error: null };
      },
      resend: async ({ email }: { email: string }) => {
        calls.resend.push(email);
        return options.resend === "tooMany" ? { error: { status: 429, code: "over_email_send_rate_limit" } } : { error: null };
      },
    },
    from: () => empty,
  } as unknown as KordisClient);
  return calls;
}

/** The function register-account, answering as the real one does. */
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

const validInvite = (body: Record<string, unknown>) =>
  body.action === "check"
    ? body.invite === "goed-token-0123456789"
      ? { ok: true, data: { email: "mark@dewit.nl", kind: "company", pilot: true } }
      : body.invite === "kennis-token-0123456789"
        ? { ok: true, data: { email: "mark@dewit.nl", kind: "sole_trader", pilot: false } }
      : body.invite === "oud-token-0123456789"
        ? { ok: false, error: { code: "token_expired" } }
        : { ok: false, error: { code: "token_invalid" } }
    : { ok: true, data: {} };

function open(path: string, state?: unknown) {
  window.history.replaceState(null, "", path);
  const [pathname, search = ""] = path.split("?");
  const router = createMemoryRouter(
    [
      { path: "/registreren", Component: ChooseAccountPage },
      { path: "/registreren/:type", Component: RegisterPage },
      { path: "/e-mail-bevestigen", Component: ConfirmEmailPage },
      { path: "/inloggen", element: <main data-page="C1" /> },
      { path: "/start", element: <main data-page="E1" /> },
    ],
    { initialEntries: [{ pathname: pathname!, search: search ? `?${search}` : "", state }] },
  );
  const view = render(<RouterProvider router={router} />);
  return { router, view, user: userEvent.setup() };
}

async function fillCompany(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Voornaam"), "Mark");
  await user.type(screen.getByLabelText("Achternaam"), "de Wit");
  await user.type(screen.getByLabelText("Wachtwoord"), "Paars tapijt op de bühne 7");
  await user.type(screen.getByLabelText("Bedrijfsnaam"), "De Wit Producties");
  await user.type(screen.getByLabelText("KvK-nummer"), "12345678");
  await user.click(screen.getByLabelText("Ik ga akkoord met de voorwaarden en heb de privacyverklaring gelezen."));
  await user.click(screen.getByLabelText("Namens De Wit Producties ga ik akkoord met de verwerkersovereenkomst."));
  await user.click(screen.getByLabelText("Ik ga akkoord met de pilotafspraak."));
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  sessionStorage.clear();
  document.body.innerHTML = "";
});

describe("the country decides which number is asked (the check of step 0.5)", () => {
  it("asks per country what C3 3 says", () => {
    expect(numberFields("NL").map((f) => f.label)).toEqual(["auth.register.number.kvk"]);
    expect(numberFields("BE").map((f) => f.label)).toEqual(["auth.register.number.kbo"]);
    expect(numberFields("DE").map((f) => [f.label, f.required])).toEqual([
      ["auth.register.number.ust", true],
      ["auth.register.number.tradeRegister", false],
    ]);
    expect(numberFields("other").map((f) => f.label)).toEqual(["auth.register.number.other", "auth.register.number.vat"]);
    expect(countryCode.other).toBe("ZZ");
  });

  it("changes the fields in the form when the country changes", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    const { user } = open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    await screen.findByLabelText("KvK-nummer");
    const select = screen.getByLabelText("Land van vestiging");
    const pick = (label: string) => user.selectOptions(select, within(select).getByRole("option", { name: label }));
    await pick("Belgie");
    expect(screen.getByLabelText("Ondernemingsnummer")).toBeTruthy();
    expect(screen.queryByLabelText("KvK-nummer")).toBeNull();
    expect(screen.getByText(/De vragen van het dossier volgen de Nederlandse regels/)).toBeTruthy();
    await pick("Duitsland");
    expect(screen.getByLabelText("Btw-nummer (USt-IdNr)")).toBeTruthy();
    expect(screen.getByLabelText(/Nummer in het Handelsregister/)).toBeTruthy();
    await pick("Een ander land");
    expect(screen.getByLabelText("Registratienummer van je onderneming")).toBeTruthy();
    expect(screen.getByLabelText(/^Btw-nummer/)).toBeTruthy();
  });

  it("says what a KvK-nummer is before anything is sent", async () => {
    fakeSupabase();
    const bodies = fakeFunction(validInvite);
    const { user } = open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    await screen.findByLabelText("KvK-nummer");
    await fillCompany(user);
    await user.clear(screen.getByLabelText("KvK-nummer"));
    await user.type(screen.getByLabelText("KvK-nummer"), "1234");
    await user.click(screen.getByRole("button", { name: "Account maken" }));
    expect(await screen.findByText("Een KvK-nummer heeft acht cijfers.")).toBeTruthy();
    expect(bodies.filter((b) => b.action === "register")).toHaveLength(0);
  });
});

describe("C3 with an invitation", () => {
  it("takes the token out of the address, fixes the address, and sends the form to register-account", async () => {
    fakeSupabase();
    const bodies = fakeFunction(validInvite);
    const { router, user } = open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    const email = (await screen.findByLabelText("E-mailadres")) as HTMLInputElement;
    expect(window.location.search).toBe("");
    expect(sessionStorage.getItem(inviteKey)).toBe("goed-token-0123456789");
    await waitFor(() => expect(email.value).toBe("mark@dewit.nl"));
    expect(email.disabled || email.readOnly).toBe(true);
    expect(screen.getByText("Dit is het adres van je uitnodiging.")).toBeTruthy();
    await fillCompany(user);
    await user.click(screen.getByRole("button", { name: "Account maken" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/e-mail-bevestigen"));
    expect(bodies.at(-1)).toMatchObject({
      action: "register",
      kind: "company",
      invite: "goed-token-0123456789",
      email: "mark@dewit.nl",
      country: "NL",
      registrationNumber: "12345678",
      acceptTerms: true,
      acceptDpa: true,
      acceptPilot: true,
    });
  });

  it("asks for every acceptance", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    const { user } = open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    await screen.findByLabelText("KvK-nummer");
    await user.click(screen.getByRole("button", { name: "Account maken" }));
    expect(await screen.findAllByText("Zonder dit akkoord kunnen we geen account maken.")).toHaveLength(3);
  });

  it("keeps what was typed when it fails halfway, except the password", async () => {
    fakeSupabase();
    fakeFunction((body) => (body.action === "check" ? validInvite(body) : { ok: false, error: { code: "unavailable" } }));
    const { user } = open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    await screen.findByLabelText("KvK-nummer");
    await fillCompany(user);
    await user.click(screen.getByRole("button", { name: "Account maken" }));
    expect(await screen.findByText(/Het account is niet gemaakt/)).toBeTruthy();
    expect((screen.getByLabelText("Bedrijfsnaam") as HTMLInputElement).value).toBe("De Wit Producties");
    expect((screen.getByLabelText("Wachtwoord") as HTMLInputElement).value).toBe("");
  });

  it("says so when the invitation expired", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    open("/registreren/bedrijf?uitnodiging=oud-token-0123456789");
    expect(await screen.findByRole("heading", { name: "Deze uitnodiging is verlopen" })).toBeTruthy();
  });

  it("shows the pilot agreement under its box", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    open("/registreren/bedrijf?uitnodiging=goed-token-0123456789");
    await screen.findByLabelText("KvK-nummer");
    expect(document.querySelector("[data-pilot-agreement]")?.textContent).toContain("Je doet mee aan de besloten pilot");
  });
});

describe("during the pilot", () => {
  it("is invite only, as register-account is", () => {
    expect(registrationMode).toBe(defaultMode);
  });

  it("shows no form without an invitation, on C2 and on C3, but the way to the sign-up", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    for (const path of ["/registreren", "/registreren/bedrijf", "/registreren/zzp", "/registreren/bedrijf?uitnodiging=verzonnen-token-123"]) {
      const { view } = open(path);
      expect(await screen.findByRole("heading", { name: "Kordis werkt nu op uitnodiging" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Account maken" })).toBeNull();
      expect(screen.getByRole("link", { name: "Meld je aan als pilot" }).getAttribute("href")).toBe("/pilot");
      view.unmount();
      sessionStorage.clear();
    }
  });
});

describe("with an invitation to meet from a company", () => {
  it("opens the form for a zzp'er, also from the company address, without the pilot agreement", async () => {
    fakeSupabase();
    fakeFunction(validInvite);
    open("/registreren/bedrijf?uitnodiging=kennis-token-0123456789");
    expect(await screen.findByRole("heading", { name: "Maak je account als zzp'er" })).toBeTruthy();
    expect((screen.getByLabelText("E-mailadres") as HTMLInputElement).value).toBe("mark@dewit.nl");
    expect(screen.queryByLabelText("Ik ga akkoord met de pilotafspraak.")).toBeNull();
    expect(screen.queryByText("Kordis werkt nu op uitnodiging")).toBeNull();
    sessionStorage.clear();
  });
});

describe("C4 E-mail bevestigen", () => {
  it("shows the address, and sends the mail again once a minute", async () => {
    const calls = fakeSupabase();
    const { user } = open("/e-mail-bevestigen", { email: "mark@dewit.nl" });
    expect(screen.getByText("We hebben een mail gestuurd naar mark@dewit.nl. Open de link in die mail.")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Stuur de mail opnieuw" });
    await user.click(button);
    expect(calls.resend).toEqual(["mark@dewit.nl"]);
    expect(await screen.findByText(/De mail is opnieuw verstuurd\. Over (60|59) seconden/)).toBeTruthy();
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("confirms with the link, also on another device, takes the token out and goes to the start", async () => {
    const calls = fakeSupabase();
    sessionStorage.setItem(inviteKey, "goed-token-0123456789");
    const { router } = open("/e-mail-bevestigen?token_hash=geldig-token-123");
    expect(await screen.findByText("Je e-mailadres is bevestigd.")).toBeTruthy();
    expect(calls.verify).toEqual(["geldig-token-123"]);
    expect(window.location.search).toBe("");
    await waitFor(() => expect(router.state.location.pathname).toBe("/start"), { timeout: 3000 });
    expect(sessionStorage.getItem(inviteKey)).toBeNull();
  });

  it("says when the link expired", async () => {
    fakeSupabase();
    open("/e-mail-bevestigen?token_hash=verlopen-token-1", { email: "mark@dewit.nl" });
    expect(await screen.findByRole("heading", { name: "Deze link werkt niet meer" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Stuur de mail opnieuw" })).toBeTruthy();
  });

  it("goes to Inloggen without a link and without an address", async () => {
    fakeSupabase();
    const { router } = open("/e-mail-bevestigen");
    await waitFor(() => expect(router.state.location.pathname).toBe("/inloggen"));
  });
});
