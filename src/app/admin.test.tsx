// Our own admin (steps B.1 and B.2, ARCHITECTUUR 3.46 and 3.47). The check of B.1: an ordinary user gets
// the same page as for an address that does not exist. B.2: the code first, then T1.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminHomePage from "~/modules/admin/pages/AdminHomePage";
import { ErrorBoundary } from "~/root";
import { fakeSupabase } from "~/test/fakeSupabase";
import AdminLayout from "./AdminLayout";

const user = { id: "u1", email: "pascal@kordis.nl" };

function open(path: string) {
  const router = createMemoryRouter(
    [
      {
        id: "root",
        path: "/",
        ErrorBoundary,
        children: [{ Component: AdminLayout, children: [{ path: "beheer", Component: AdminHomePage }] }],
      },
    ],
    { initialEntries: [path] },
  );
  const view = render(<RouterProvider router={router} />);
  return () => view.container.querySelector("main")?.outerHTML ?? "";
}

const application = {
  kind: "application",
  id: "a1",
  name: "Jan Bakker",
  email: "jan@podium.nl",
  company_name: "Podium BV",
  party_kind: "company",
  hires_per_year: "6-20",
  message: "Wij willen meedoen.",
  state: "new",
  handled_note: null,
  created_at: "2026-12-18T09:00:00Z",
  handled_at: null,
};
const question = { ...application, kind: "message", id: "m1", name: "Mila", email: "mila@test.nl", party_kind: null, hires_per_year: null, message: "Een vraag" };

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
});

describe("who may enter the admin (B.1)", () => {
  it("an ordinary user, and someone without a session, get the page of an address that does not exist", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    // The same session for all three, so the button below I1 is the same.
    localStorage.setItem("sb-abcdef-auth-token", "{}");
    fakeSupabase({ user });
    const unknown = open("/bestaat-niet");
    await screen.findByText("Deze pagina bestaat niet");
    const expected = unknown();
    document.body.innerHTML = "";

    fakeSupabase({ user, rpc: { admin_step: "none" } });
    const ordinary = open("/beheer");
    await screen.findByText("Deze pagina bestaat niet");
    expect(ordinary()).toBe(expected);
    document.body.innerHTML = "";
    resetSessionForTest();

    fakeSupabase({ user: null });
    const signedOut = open("/beheer");
    await screen.findByText("Deze pagina bestaat niet");
    expect(signedOut()).toBe(expected);
    expect(document.body.textContent).not.toContain("Beheer");
  });
});

describe("the code from an app (B.2)", () => {
  it("the first time: links an app with the QR code, then lets the admin in", async () => {
    let step = "enroll";
    const verified: unknown[] = [];
    fakeSupabase({
      user,
      rpc: { admin_step: () => step, admin_inbox: [] },
      mfa: {
        listFactors: async () => ({ data: { all: [{ id: "old", status: "unverified" }], totp: [] } }),
        unenroll: async () => ({ error: null }),
        enroll: async () => ({ data: { id: "f1", totp: { qr_code: "data:image/svg+xml;utf-8,<svg/>", secret: "ABCD1234" } }, error: null }),
        challengeAndVerify: async (args: unknown) => (verified.push(args), (step = "ok"), { error: null }),
      },
    });
    open("/beheer");
    expect(await screen.findByRole("img", { name: "QR-code om de app te koppelen" })).toBeTruthy();
    expect(screen.getByText(/ABCD1234/)).toBeTruthy();
    await userEvent.type(screen.getByLabelText(/Code uit de app/), "123 456");
    await userEvent.click(screen.getByRole("button", { name: "Doorgaan" }));
    await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(verified).toEqual([{ factorId: "f1", code: "123456" }]);
  });

  it("afterwards: asks the code, and says so when it is wrong", async () => {
    fakeSupabase({
      user,
      rpc: { admin_step: "verify" },
      mfa: {
        listFactors: async () => ({ data: { all: [], totp: [{ id: "f1", status: "verified" }] } }),
        challengeAndVerify: async () => ({ error: { status: 422, message: "Invalid TOTP code entered" } }),
      },
    });
    open("/beheer");
    await screen.findByText("Typ de code uit je app");
    await userEvent.type(screen.getByLabelText(/Code uit de app/), "000000");
    await userEvent.click(screen.getByRole("button", { name: "Doorgaan" }));
    expect(await screen.findByText("Deze code klopt niet. Typ de code die de app nu toont.")).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Menu van het beheer" })).toBeNull();
  });
});

describe("T1 Aanmeldingen, vragen en klanten (B.2)", () => {
  it("shows applications and questions together, and handles them through the functions", async () => {
    const fake = fakeSupabase({ user, rpc: { admin_step: "ok", admin_inbox: [application, question], admin_set_message: "ok", admin_set_application: "ok" } });
    open("/beheer");
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Aanmeldingen" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "Naar je startpunt" }).getAttribute("href")).toBe("/start");
    expect(await screen.findByText("Jan Bakker")).toBeTruthy();
    expect(screen.getByText("Huurt 6-20 mensen per jaar in")).toBeTruthy();
    expect(screen.getByText("Vraag via Contact")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Antwoorden" })[0]!.getAttribute("href")).toBe("mailto:jan@podium.nl");

    await userEvent.type(screen.getByLabelText(/Notitie/), "Gebeld");
    await userEvent.click(screen.getByRole("button", { name: "Zet op Benaderd" }));
    await userEvent.click(screen.getByRole("button", { name: "Zet op Beantwoord" }));
    await waitFor(() =>
      expect(fake.calls.filter((c) => c.name.startsWith("admin_set"))).toEqual([
        { name: "admin_set_application", args: { p_id: "a1", p_state: "contacted", p_note: "Gebeld" } },
        { name: "admin_set_message", args: { p_id: "m1", p_state: "answered" } },
      ]),
    );
  });

  it("invites from the admin with the session, and shows the link when no mail went out", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { link: "https://k/uitnodiging/t", expiresAt: "x", mailSent: false } })));
    vi.stubGlobal("fetch", fetchMock);
    fakeSupabase({ user, rpc: { admin_step: "ok", admin_inbox: [application] } });
    open("/beheer");
    await userEvent.click(await screen.findByRole("button", { name: "Uitnodigen" }));
    expect(await screen.findByText("https://k/uitnodiging/t")).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://proef.supabase.co/functions/v1/invite-pilot");
    expect(JSON.parse(String(init.body))).toEqual({ email: "jan@podium.nl" });
  });

  it("an empty inbox says what comes; a customer shows modules and users, no dossiers", async () => {
    fakeSupabase({
      user,
      rpc: {
        admin_step: "ok",
        admin_inbox: [],
        admin_customers: [{ org_id: "o1", name: "Stagelight BV", kind: "company", country_code: "NL", registration_number: "12345678", members: 2, created_at: "2026-11-01T10:00:00Z" }],
        admin_customer: {
          name: "Stagelight BV", kind: "company", country_code: "NL", registration_number: "12345678", created_at: "2026-11-01T10:00:00Z", can_host_projects: true,
          entitlements: [{ module_key: "core", source: "pilot", valid_until: "2027-09-30", is_active: true }],
          members: [{ first_name: "Sanne", last_name: "Vos", email: "sanne@stagelight.nl", role: "owner", joined_at: "2026-11-01T10:00:00Z" }],
        },
      },
    });
    open("/beheer");
    expect(await screen.findByText("Niets open")).toBeTruthy();
    await userEvent.click(screen.getByRole("tab", { name: "Klanten" }));
    await userEvent.type(screen.getByLabelText(/Zoek op naam of nummer/), "Stage");
    await userEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    await userEvent.click(await screen.findByRole("button", { name: /Stagelight BV/ }));
    expect(await screen.findByText("Mensen en dossiers, pilot, tot 30-09-2027")).toBeTruthy();
    expect(screen.getByText("sanne@stagelight.nl")).toBeTruthy();
    expect(screen.getByText("De inhoud van dossiers zie je hier niet.")).toBeTruthy();
  });
});
