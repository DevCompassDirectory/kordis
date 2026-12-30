// The pages of logging in (step 0.4), with a client that only pretends to be Supabase.
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberReturn, safeReturn } from "~/core/auth/returnTo";
import { resetSessionForTest } from "~/core/auth/session";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import ForgotPasswordPage from "./ForgotPasswordPage";
import LoginPage from "./LoginPage";
import ResetPasswordPage from "./ResetPasswordPage";

type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;

function fakeAuth(options: { tooMany?: boolean; signedIn?: boolean } = {}) {
  const accounts = new Map([["mark@dewit.nl", { id: "u1", password: "een lange zin om te raden" }]]);
  let listener: Listener = () => undefined;
  const calls = { reset: [] as string[], signOut: [] as unknown[], update: [] as string[] };
  const user = { id: "u1", email: "mark@dewit.nl" };
  const auth = {
    getSession: async () => ({ data: { session: options.signedIn ? { user, access_token: "t" } : null } }),
    onAuthStateChange: (callback: Listener) => {
      listener = callback;
      return { data: { subscription: { unsubscribe: () => undefined } } };
    },
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      if (options.tooMany) return { data: { user: null }, error: { status: 429, code: "over_request_rate_limit" } };
      const account = accounts.get(email);
      // Supabase answers the same for an unknown address and a wrong password.
      if (!account || account.password !== password) return { data: { user: null }, error: { status: 400, code: "invalid_credentials" } };
      setTimeout(() => listener("SIGNED_IN", { user }), 0);
      return { data: { user }, error: null };
    },
    resetPasswordForEmail: async (email: string) => {
      calls.reset.push(email);
      return { data: {}, error: null };
    },
    verifyOtp: async ({ token_hash }: { token_hash: string }) => {
      if (token_hash !== "geldig-token-123") return { data: {}, error: { status: 403, code: "otp_expired" } };
      setTimeout(() => listener("PASSWORD_RECOVERY", { user }), 0);
      return { data: { user }, error: null };
    },
    updateUser: async ({ password }: { password: string }) => {
      calls.update.push(password);
      return { data: { user }, error: null };
    },
    signOut: async (scope: unknown) => {
      calls.signOut.push(scope);
      return { error: null };
    },
  };
  const empty = { select: () => empty, eq: () => empty, then: (done: (v: unknown) => unknown) => done({ data: [], error: null }) };
  setSupabaseForTest({ auth, from: () => empty } as unknown as KordisClient);
  return calls;
}

function open(path: string, state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: "/inloggen", Component: LoginPage },
      { path: "/wachtwoord-vergeten", Component: ForgotPasswordPage },
      { path: "/wachtwoord-herstellen", Component: ResetPasswordPage },
      { path: "/start", element: <main data-page="E1" /> },
      { path: "/projecten/:id", element: <main data-page="E4" /> },
      { path: "/e-mail-bevestigen", element: <main data-page="C4" /> },
    ],
    { initialEntries: [{ pathname: path.split("?")[0]!, search: path.includes("?") ? `?${path.split("?")[1]}` : "", state }] },
  );
  const view = render(<RouterProvider router={router} />);
  return { router, view, user: userEvent.setup() };
}

async function logIn(user: ReturnType<typeof userEvent.setup>, email: string, password: string) {
  await user.type(screen.getByLabelText("E-mailadres"), email);
  await user.type(screen.getByLabelText("Wachtwoord"), password);
  await user.click(screen.getByRole("button", { name: "Inloggen" }));
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  sessionStorage.clear();
  localStorage.clear();
  document.body.innerHTML = "";
});

describe("C1 Inloggen", () => {
  it("gives the same message for an unknown address and a wrong password", async () => {
    fakeAuth();
    const first = open("/inloggen");
    await logIn(first.user, "bestaat@niet.nl", "een lange zin om te raden");
    const unknown = (await screen.findByRole("alert")).outerHTML;
    first.view.unmount();
    const second = open("/inloggen");
    await logIn(second.user, "mark@dewit.nl", "fout wachtwoord hier");
    const wrong = (await screen.findByRole("alert")).outerHTML;
    expect(wrong).toBe(unknown);
    expect(wrong).toContain("Het e-mailadres of het wachtwoord klopt niet.");
  });

  it("goes back to the page someone opened, and forgets it", async () => {
    fakeAuth();
    rememberReturn("/projecten/abc123");
    const { router, user } = open("/inloggen");
    await logIn(user, "mark@dewit.nl", "een lange zin om te raden");
    await waitFor(() => expect(router.state.location.pathname).toBe("/projecten/abc123"));
    expect(sessionStorage.getItem("kordis-return")).toBeNull();
  });

  it("goes to the start without a page to go back to", async () => {
    fakeAuth();
    const { router, user } = open("/inloggen");
    await logIn(user, "mark@dewit.nl", "een lange zin om te raden");
    await waitFor(() => expect(router.state.location.pathname).toBe("/start"));
  });

  it("sends on at once when someone is already logged in", async () => {
    fakeAuth({ signedIn: true });
    const { router } = open("/inloggen");
    await waitFor(() => expect(router.state.location.pathname).toBe("/start"));
  });

  it("says how long to wait after too many attempts", async () => {
    fakeAuth({ tooMany: true });
    const { user } = open("/inloggen");
    await logIn(user, "mark@dewit.nl", "een lange zin om te raden");
    expect((await screen.findByRole("alert")).textContent).toContain("Te veel pogingen. Probeer het over 5 minuten opnieuw.");
  });

  it("says so when the session ended, and when someone came from a link", () => {
    fakeAuth();
    const { view } = open("/inloggen", { expired: true });
    expect(screen.getByText("Je bent uitgelogd. Log opnieuw in, dan ga je terug naar waar je was.")).toBeTruthy();
    view.unmount();
    rememberReturn("/klus/abcdefgh12345678");
    open("/inloggen");
    expect(screen.getByText("Log in, dan ga je terug naar de link die je opende.")).toBeTruthy();
  });

  it("marks the fields for a password manager", () => {
    fakeAuth();
    open("/inloggen");
    expect(screen.getByLabelText("E-mailadres").getAttribute("autocomplete")).toBe("username");
    expect(screen.getByLabelText("Wachtwoord").getAttribute("autocomplete")).toBe("current-password");
  });
});

describe("the frame of the pages (O.30)", () => {
  it("names the page in the tab, and asks the question as text with only the action as a link", async () => {
    fakeAuth();
    open("/inloggen");
    expect(document.title).toBe("Inloggen | Kordis");
    const link = screen.getByRole("link", { name: "Meld je aan als pilot" });
    expect(link.getAttribute("href")).toBe("/pilot");
    expect(link.parentElement?.textContent).toBe("Nog geen account? Kordis werkt nu met uitgenodigde bedrijven. Meld je aan als pilot");
    expect(document.querySelector("[data-auth-card]")?.className).not.toMatch(/shadow/);
  });
});

describe("the page to go back to", () => {
  it("only takes a path of the app or a link page", () => {
    expect(safeReturn("/projecten/abc123")).toBe("/projecten/abc123");
    expect(safeReturn("/klus/abcdefgh12345678?stap=2")).toBe("/klus/abcdefgh12345678?stap=2");
    for (const bad of ["//evil.example/x", "https://evil.example", "/\\evil.example", "/blog", "/inloggen", "javascript:alert(1)", "", null]) {
      expect(safeReturn(bad)).toBeNull();
    }
  });
});

describe("C5 Wachtwoord vergeten", () => {
  it("shows the same confirmation for an address with and without an account", async () => {
    const calls = fakeAuth();
    const first = open("/wachtwoord-vergeten");
    await first.user.type(screen.getByLabelText("E-mailadres"), "mark@dewit.nl");
    await first.user.click(screen.getByRole("button", { name: "Stuur de link" }));
    const known = (await screen.findByRole("status")).closest("[data-page]")!.outerHTML;
    first.view.unmount();
    const second = open("/wachtwoord-vergeten");
    await second.user.type(screen.getByLabelText("E-mailadres"), "bestaat@niet.nl");
    await second.user.click(screen.getByRole("button", { name: "Stuur de link" }));
    const unknown = (await screen.findByRole("status")).closest("[data-page]")!.outerHTML;
    expect(unknown).toBe(known);
    expect(calls.reset).toEqual(["mark@dewit.nl", "bestaat@niet.nl"]);
  });

  it("fills in the address that was typed on Inloggen", () => {
    fakeAuth();
    open("/wachtwoord-vergeten", { email: "mark@dewit.nl" });
    expect((screen.getByLabelText("E-mailadres") as HTMLInputElement).value).toBe("mark@dewit.nl");
  });
});

describe("C6 Wachtwoord herstellen", () => {
  it("shows no form for a link that is missing, expired or used", async () => {
    fakeAuth();
    const first = open("/wachtwoord-herstellen");
    expect(screen.getByRole("heading", { name: "Deze link werkt niet meer" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Vraag een nieuwe link" }).getAttribute("href")).toBe("/wachtwoord-vergeten");
    first.view.unmount();
    open("/wachtwoord-herstellen?token_hash=verlopen-token-1");
    expect(await screen.findByRole("heading", { name: "Deze link werkt niet meer" })).toBeTruthy();
  });

  it("takes the token out of the address bar, saves, ends the other sessions and goes on", async () => {
    const calls = fakeAuth();
    const replace = vi.spyOn(window.history, "replaceState");
    const { router, user } = open("/wachtwoord-herstellen?token_hash=geldig-token-123");
    const field = await screen.findByLabelText("Nieuw wachtwoord");
    expect(replace.mock.calls.at(-1)?.[2]).toBe("/wachtwoord-herstellen");
    // The account for a password manager, next to the new password.
    await waitFor(() => expect((document.querySelector('input[autocomplete="username"]') as HTMLInputElement).value).toBe("mark@dewit.nl"));
    await user.type(field, "kort");
    await user.click(screen.getByRole("button", { name: "Wachtwoord opslaan" }));
    expect(await screen.findByText("Kies een wachtwoord van minstens twaalf tekens.")).toBeTruthy();
    await user.clear(field);
    await user.type(field, "Paars tapijt op de bühne 7");
    expect(screen.getByText("Dit wachtwoord is sterk genoeg.")).toBeTruthy();
    await act(async () => {
      await user.click(screen.getByRole("button", { name: "Wachtwoord opslaan" }));
    });
    await waitFor(() => expect(router.state.location.pathname).toBe("/start"));
    expect(calls.update).toEqual(["Paars tapijt op de bühne 7"]);
    expect(calls.signOut).toEqual([{ scope: "others" }]);
    replace.mockRestore();
  });

  it("refuses a password that is easy to guess", async () => {
    const calls = fakeAuth();
    const { user } = open("/wachtwoord-herstellen?token_hash=geldig-token-123");
    const field = await screen.findByLabelText("Nieuw wachtwoord");
    await user.type(field, "wachtwoord12345");
    await user.click(screen.getByRole("button", { name: "Wachtwoord opslaan" }));
    expect(await screen.findAllByText("Dit wachtwoord is makkelijk te raden. Maak het langer of gebruik een zin.")).not.toHaveLength(0);
    expect(calls.update).toEqual([]);
  });
});
