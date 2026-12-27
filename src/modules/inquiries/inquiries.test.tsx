// The inquiry outside the asks module (ARCHITECTUUR 3.76, U.8): E13 at the company, D4 with the link, and the
// addresses of E14 and E15 that were mailed and now send on to the project. The answer of the zzp'er (D4, F7, F8)
// is in askAnswer.test.tsx; that a held day is busy for another company is checked in the database (N175).
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import InquiriesPage from "~/modules/inquiries/pages/InquiriesPage";
import InquiryLinkPage from "~/modules/inquiries/pages/InquiryLinkPage";
import InquiryRedirectPage from "~/modules/inquiries/pages/InquiryRedirectPage";
import MyInquiriesPage from "~/modules/inquiries/pages/MyInquiriesPage";
import MyInquiryPage from "~/modules/inquiries/pages/MyInquiryPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";

const TOKEN = "token-voor-sven-0123456789abcdef";

const item = (extra: Record<string, unknown> = {}) => ({
  id: "it1",
  projectId: "p1",
  projectName: "Festival Noord",
  roleId: "r1",
  roleName: "Rigger",
  startsOn: "2099-06-11",
  endsOn: "2099-06-13",
  places: 2,
  countryCode: "NL",
  place: "Stadspark, Groningen",
  projectStartsOn: "2099-06-11",
  ...extra,
});

const mine = (extra: Record<string, unknown> = {}, items: Array<Record<string, unknown>> = [{ ...item(), agreements: [{ id: "sa1", name: "Rigging 2099", from: "2099-01-01" }], response: null }]) => ({
  id: "inq1",
  title: "Zomer",
  message: null,
  state: "sent",
  sentAt: "2099-02-27T10:00:00Z",
  closedAt: null,
  feedbackBy: "2099-12-30",
  orgName: "Podium Noord",
  senderName: "Petra Jansen",
  holdDays: 14,
  holdUntil: "2099-12-30",
  items,
  ...extra,
});

function functions(answer: (name: string, body: Record<string, unknown>) => unknown) {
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

function open(
  path: string,
  {
    kind = "sole_trader" as "company" | "sole_trader",
    rpc = {} as Record<string, unknown>,
    inquiries = [] as Array<Record<string, unknown>>,
    user = { id: "u1", email: "sven@rigging.nl" } as { id: string; email: string } | null,
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", kind === "company" ? "Podium Noord" : "Sven Rigging", kind, kind === "company" ? "planner" : "owner")],
      organizations: [{ id: "a", free_dossiers_used: 0 }],
      inquiries,
      org_entitlements: [{ org_id: "a", module_key: "core", is_active: true, source: "pilot", valid_until: "2099-12-31" }],
    },
    rpc: { admin_step: "none", ...rpc },
  });
  const router = createMemoryRouter(
    [
      { path: "/uitvraag/:token", Component: InquiryLinkPage },
      { path: "/inloggen", Component: () => <p>inloggen</p> },
      {
        Component: AppLayout,
        children: [
          { path: "/uitvragen", Component: InquiriesPage },
          { path: "/uitvragen/nieuw", Component: InquiryRedirectPage },
          { path: "/uitvragen/:id/bewerken", Component: InquiryRedirectPage },
          { path: "/uitvragen/:id", Component: InquiryRedirectPage },
          { path: "/projecten/:id/uitvragen", Component: () => <p>uitvragen van het project</p> },
          { path: "/mijn-uitvragen", Component: MyInquiriesPage },
          { path: "/mijn-uitvragen/:id", Component: MyInquiryPage },
          { path: "/projecten/:id/inhuren", Component: () => <p>inhuren</p> },
        ],
      },
    ],
    { initialEntries: [path] },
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

describe("D4 de uitvraag met de link", () => {
  it("ingelogd als de persoon voor wie hij is: door naar de uitvraag in de app", async () => {
    functions(() => ({ ok: true, data: { state: "open", status: "mine", email: "sven@rigging.nl", inquiryId: "inq1", inquiry: mine() } }));
    const { router } = open(`/uitvraag/${TOKEN}`, { rpc: { my_inquiry: mine() } });
    await waitFor(() => expect(router.state.location.pathname).toBe("/mijn-uitvragen/inq1"));
  });

  it("een ingetrokken link toont niets van de uitvraag", async () => {
    functions(() => ({ ok: true, data: { state: "revoked", inquiryId: null, orgName: "Podium Noord" } }));
    open(`/uitvraag/${TOKEN}`, { user: null });
    expect(await screen.findByText(/Podium Noord/)).toBeTruthy();
    expect(screen.queryByText("Festival Noord")).toBeNull();
  });
});

describe("E13 bij het bedrijf", () => {
  it("E13: een uitvraag waarvan de termijn voorbij is staat bovenaan", async () => {
    const base = { title: null, state: "sent", createdAt: "2099-01-01T10:00:00Z", sentAt: "2099-01-02T10:00:00Z", closedAt: null, lines: 1, people: 3, answered: 1, places: 2, assigned: 0, toAssign: 0, from: "2099-06-11", to: "2099-06-13" };
    open("/uitvragen", {
      kind: "company",
      rpc: { inquiry_overview: [{ ...base, id: "i1", projectId: "p1", title: "Later", feedbackBy: "2099-12-30" }, { ...base, id: "i2", projectId: "p2", title: "Voorbij", feedbackBy: "2000-01-01" }] },
    });
    expect(await screen.findByText("Voorbij")).toBeTruthy();
    const text = document.body.textContent!;
    expect(text.indexOf("Voorbij")).toBeLessThan(text.indexOf("Later"));
    expect(screen.getByText("De termijn is voorbij. De toezeggingen gelden niet meer.")).toBeTruthy();
  });

  it("E13: geen eigen knop, en Naar Uitvragen opent Uitvragen van het project bij die uitvraag", async () => {
    const base = { title: "Zomer", state: "sent", createdAt: "2099-01-01T10:00:00Z", sentAt: "2099-01-02T10:00:00Z", closedAt: null, lines: 1, people: 3, answered: 1, places: 2, assigned: 0, toAssign: 0, from: "2099-06-11", to: "2099-06-13", feedbackBy: "2099-12-30" };
    const { user, router } = open("/uitvragen", { kind: "company", rpc: { inquiry_overview: [{ ...base, id: "i1", projectId: "p1" }] } });
    expect(await screen.findByText("Zomer")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Uitvraag maken" })).toBeNull();
    await user.click(screen.getByText("Zomer"));
    await user.click(screen.getByRole("link", { name: "Naar Uitvragen" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"));
    expect(router.state.location.search).toBe("?uitvraag=i1");
  });
});

describe("de adressen van E14 en E15 die gemaild zijn (U.8)", () => {
  it("/uitvragen/:id en /uitvragen/:id/bewerken gaan naar Uitvragen van het project", async () => {
    for (const path of ["/uitvragen/i1", "/uitvragen/i1/bewerken"]) {
      const { router } = open(path, { kind: "company", inquiries: [{ id: "i1", project_id: "p1" }] });
      await waitFor(() => expect(router.state.location.pathname).toBe("/projecten/p1/uitvragen"));
      expect(router.state.location.search).toBe("?uitvraag=i1");
      document.body.innerHTML = "";
    }
  });

  it("/uitvragen/nieuw en een uitvraag die er niet is, gaan naar Uitvragen (E13)", async () => {
    for (const path of ["/uitvragen/nieuw", "/uitvragen/weg"]) {
      const { router } = open(path, { kind: "company", rpc: { inquiry_overview: [] } });
      await waitFor(() => expect(router.state.location.pathname).toBe("/uitvragen"));
      document.body.innerHTML = "";
    }
  });
});
