// Tekenen (step 2.12, ARCHITECTUUR 3.73): D3 with the link, the same in the app, and G2, with a pretend
// Supabase and pretend functions. That a signature never changes and that a document is signed only when
// everyone signed, is checked in the database (N149 to N158).
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppLayout from "~/app/AppLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import { CommitRecords } from "~/core/patterns";
import SignAppPage from "~/modules/signing/pages/SignAppPage";
import SigningPage from "~/modules/signing/pages/SigningPage";
import SignLinkPage from "~/modules/signing/pages/SignLinkPage";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import { renderUi } from "~/test/render";

const TOKEN = "token-voor-sven-0123456789abcdef";
const HASH = "d".repeat(64);

const doc = (extra: Record<string, unknown> = {}) => ({
  requestId: "r1",
  documentId: "doc1",
  kind: "standing_agreement",
  title: "Vaste afspraak Geluid",
  orgName: "Podium Noord",
  projectName: null,
  agreementName: "Geluid",
  bodyMd: "# Vaste afspraak Geluid\n\n## 1. Partijen\n\nPodium Noord en Sven Rigging. <script>alert(1)</script>",
  fileHash: HASH,
  status: "awaiting_signature",
  signerName: "Sven de Vries",
  signerEmail: "sven@rigging.nl",
  expiresAt: "2099-07-01T10:00:00Z",
  askedAt: "2099-06-01T10:00:00Z",
  signedAt: null,
  declinedAt: null,
  withdrawnAt: null,
  hasSignedCopy: false,
  signers: [
    {
      requestId: "r0",
      name: "Petra Planner",
      signedAt: "2099-06-01T10:05:00Z",
      declinedAt: null,
    },
    {
      requestId: "r1",
      name: "Sven de Vries",
      signedAt: null,
      declinedAt: null,
    },
  ],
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

const openLink = (extra: Record<string, unknown> = {}) => ({
  ok: true,
  data: { state: "open", signing: doc(extra), fileUrl: "https://files/s.pdf" },
});

function open(
  path: string,
  {
    rpc = {} as Record<string, unknown>,
    user = { id: "u1", email: "sven@rigging.nl" } as {
      id: string;
      email: string;
    } | null,
  } = {},
) {
  const fake = fakeSupabase({
    user,
    tables: {
      org_members: [membership("a", "Sven Rigging", "sole_trader", "owner")],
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
    rpc: { admin_step: "none", signing_waiting: 0, ...rpc },
  });
  const router = createMemoryRouter(
    [
      { path: "/ondertekenen/:token", Component: SignLinkPage },
      {
        Component: AppLayout,
        children: [
          { path: "/ondertekenen", Component: SigningPage },
          { path: "/ondertekenen/document/:id", Component: SignAppPage },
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

describe("D3 tekenen met de link", () => {
  it("wie het vraagt, de tekst zelf en wie er tekent staan voor het formulier; HTML in de tekst draait nooit", async () => {
    functions(() => openLink());
    open(`/ondertekenen/${TOKEN}`, { user: null });
    expect(
      await screen.findByRole("heading", {
        name: "Podium Noord vraagt je om te tekenen",
      }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "1. Partijen" })).toBeTruthy();
    expect(document.querySelector("[data-sign-text] script")).toBeNull();
    expect(screen.getByText(/<script>/)).toBeTruthy();
    // A long word, such as the kenmerk of the dossier, breaks inside the card instead of widening a phone.
    expect(document.querySelector("[data-sign-text] [data-sign-body]")!.className).toContain("[overflow-wrap:anywhere]");
    // Wie er tekent: per person a line with the name and, beside it, signed with the day or not yet.
    const signers = [...document.querySelectorAll("[data-signers] [data-list-lead]")].map((row) => row.closest("li")!.textContent);
    expect(signers).toEqual([expect.stringContaining("Petra Planner"), expect.stringContaining("Sven de Vries")]);
    expect(signers[0]).toContain("Getekend op 01-06-2099");
    expect(signers[1]).toContain("Nog niet getekend");
    expect(document.body.textContent!.indexOf("1. Partijen")).toBeLessThan(document.body.textContent!.indexOf("Akkoord en tekenen"));
  });

  it("ondertekenen vraagt het vinkje, zegt wat er wordt vastgelegd, en stuurt naam en kenmerk met het token", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    let signed = false;
    const calls = functions((name) => {
      if (name === "submit-signature") {
        signed = true;
        return {
          ok: true,
          data: { signedAt: "2099-06-02T09:00:00Z", complete: true },
        };
      }
      return signed ? openLink({ status: "signed", signedAt: "2099-06-02T09:00:00Z" }) : openLink();
    });
    const { user } = open(`/ondertekenen/${TOKEN}`, { user: null });
    await screen.findByRole("button", { name: "Akkoord en tekenen" });
    expect(document.querySelector("[data-record='name']")!.textContent).toBe("Je naam: Sven de Vries");
    expect(document.querySelector("[data-record='email']")!.textContent).toBe("Je e-mailadres: sven@rigging.nl");
    expect(screen.getByText("Het adres van je verbinding")).toBeTruthy();
    expect(screen.getByText("Het kenmerk van het document")).toBeTruthy();
    // O.34: what is recorded stands in one line that opens, closed until he opens it.
    const what = document.querySelector("[data-sign-what] details")!;
    expect(what.hasAttribute("open")).toBe(false);
    expect(what.querySelector("summary")!.textContent).toBe("Wat er wordt vastgelegd");
    expect(what.querySelector("[data-record='name']")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    expect(await screen.findByText("Vink aan dat je het document hebt gelezen.")).toBeTruthy();
    expect(calls.some((c) => c.name === "submit-signature")).toBe(false);
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    expect(await screen.findByText("Je hebt getekend")).toBeTruthy();
    expect(calls.find((c) => c.name === "submit-signature")!.body).toEqual({
      token: TOKEN,
      action: "sign",
      name: "Sven de Vries",
      documentHash: HASH,
    });
    expect(screen.getByRole("button", { name: "Document bewaren" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Akkoord en tekenen" })).toBeNull();
  });

  it("in E: de kop met wie vraagt, een kolom in het smalle frame, en de titel in de tab (O.34)", async () => {
    functions(() => openLink());
    open(`/ondertekenen/${TOKEN}`, { user: null });
    await screen.findByRole("heading", { name: "Podium Noord vraagt je om te tekenen" });
    expect(document.title).toBe("Podium Noord vraagt je om te tekenen | Kordis");
    expect(document.querySelector("[data-sign-head] [data-pill]")!.textContent).toBe("Vaste afspraak");
    expect(document.querySelector("main")!.className).toContain("max-w-[640px]");
    expect(document.querySelector("[data-link-card]")).toBeNull();
    // Who signs, then the text, then the form: one column.
    const [signers, body, form] = ["[data-signers]", "[data-sign-text]", "[data-sign-form]"].map((s) => document.querySelector(s)!) as [Element, Element, Element];
    expect(signers.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(body.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ondertekenen" })).toBeNull();
  });

  it("een opdrachtbevestiging tekent met Ondertekenen, een vaste afspraak met Akkoord en tekenen", async () => {
    functions(() => openLink({ kind: "agreement", projectName: "Andre Rieu" }));
    open(`/ondertekenen/${TOKEN}`, { user: null });
    expect(await screen.findByRole("button", { name: "Ondertekenen" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Akkoord en tekenen" })).toBeNull();
  });

  it("niet onderaan geweest: de eerste klik vraagt of hij het heeft gelezen", async () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    const calls = functions((name) =>
      name === "submit-signature"
        ? {
            ok: true,
            data: { signedAt: "2099-06-02T09:00:00Z", complete: false },
          }
        : openLink(),
    );
    const { user } = open(`/ondertekenen/${TOKEN}`, { user: null });
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    expect(await screen.findByText("Je bent nog niet onderaan het document geweest. Heb je het gelezen?")).toBeTruthy();
    expect(calls.some((c) => c.name === "submit-signature")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    await waitFor(() => expect(calls.some((c) => c.name === "submit-signature")).toBe(true));
  });

  it("een veranderd document wordt geweigerd met wat hij moet doen", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    functions((name) => (name === "submit-signature" ? { ok: false, error: { code: "conflict", reason: "changed" } } : openLink()));
    const { user } = open(`/ondertekenen/${TOKEN}`, { user: null });
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    expect(await screen.findByText("Het document is veranderd sinds je het opende. Laad de pagina opnieuw.")).toBeTruthy();
  });

  it("ik teken niet, met een reden die leeg mag blijven", async () => {
    let declined = false;
    const calls = functions((name) => {
      if (name === "submit-signature") {
        declined = true;
        return { ok: true, data: { declined: true } };
      }
      return openLink(declined ? { declinedAt: "2099-06-02T09:00:00Z" } : {});
    });
    const { user } = open(`/ondertekenen/${TOKEN}`, { user: null });
    await user.click(await screen.findByRole("button", { name: "Ik teken niet" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Reden/), "Eerst bellen");
    await user.click(within(dialog).getByRole("button", { name: "Ik teken niet" }));
    expect(await screen.findByText("Je hebt niet getekend. Podium Noord krijgt een bericht.")).toBeTruthy();
    expect(calls.find((c) => c.name === "submit-signature")!.body).toEqual({
      token: TOKEN,
      action: "decline",
      reason: "Eerst bellen",
    });
  });

  it("een verlopen of ingetrokken link toont niets van het document", async () => {
    functions(() => ({
      ok: true,
      data: { state: "expired", sender: "Podium Noord" },
    }));
    open(`/ondertekenen/${TOKEN}`, { user: null });
    await waitFor(() => expect(document.querySelector("[data-link-state='expired']")).toBeTruthy());
    expect(document.body.textContent).not.toMatch(/Partijen/);
    document.body.innerHTML = "";
    functions(() => openLink({ status: "withdrawn", withdrawnAt: "2099-06-02T09:00:00Z" }));
    open(`/ondertekenen/${TOKEN}`, { user: null });
    expect(await screen.findByText("Dit document is ingetrokken. Er valt niets meer te tekenen.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Akkoord en tekenen" })).toBeNull();
  });
});

describe("tekenen in de app", () => {
  it("je eigen verzoek: tekenen met de sessie, zonder token", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const calls = functions(() => ({
      ok: true,
      data: { signedAt: "2099-06-02T09:00:00Z", complete: false },
    }));
    const { user } = open("/ondertekenen/document/r1", {
      rpc: { signing_document: { ...doc(), mine: true } },
    });
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Akkoord en tekenen" }));
    await waitFor(() =>
      expect(calls.find((c) => c.name === "submit-signature")?.body).toEqual({
        requestId: "r1",
        action: "sign",
        name: "Sven de Vries",
        documentHash: HASH,
      }),
    );
  });

  it("wie vroeg: wie tekende, de reden van wie niet tekent, en herinneren", async () => {
    const calls = functions(() => ({ ok: true, data: { mailed: true } }));
    const { user } = open("/ondertekenen/document/r1", {
      rpc: {
        signing_document: {
          ...doc({
            declinedAt: "2099-06-02T09:00:00Z",
            declineReason: "Eerst bellen",
          }),
          mine: false,
          canRemind: true,
        },
      },
    });
    expect(await screen.findByText("Sven de Vries tekent niet.")).toBeTruthy();
    expect(screen.getByText("Reden: Eerst bellen")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Akkoord en tekenen" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Herinner" }));
    await waitFor(() =>
      expect(calls.at(-1)).toEqual({
        name: "remind-signature",
        body: { requestId: "r1" },
      }),
    );
    expect(await screen.findByText("Herinnering verstuurd aan Sven de Vries.")).toBeTruthy();
  });
});

describe("G2 Te ondertekenen", () => {
  const row = (id: string, extra: Record<string, unknown> = {}) => ({
    requestId: id,
    kind: "agreement",
    title: `Opdrachtbevestiging ${id}`,
    from: "Podium Noord",
    projectName: "Festival Noord",
    agreementName: null,
    askedAt: "2099-06-01T10:00:00Z",
    expiresAt: "2099-07-01T10:00:00Z",
    status: "awaiting_signature",
    ...extra,
  });

  it("opent op Wacht op mij met het aantal, en noemt het andere bedrijf", async () => {
    open("/ondertekenen", {
      rpc: {
        my_signing: {
          mine: [row("r1"), row("r2")],
          others: [row("r3", { from: "Sven de Vries" })],
          signed: [],
          otherOrg: "Licht BV",
        },
        signing_waiting: 2,
      },
    });
    expect(await screen.findByText("Opdrachtbevestiging r1")).toBeTruthy();
    expect(screen.getByText("2 wachten op jou")).toBeTruthy();
    expect(screen.getByText("Bij Licht BV wacht ook iets op je handtekening.")).toBeTruthy();
    expect(screen.getAllByText("Lezen en tekenen")).toHaveLength(2);
    expect(screen.queryByText("Opdrachtbevestiging r3")).toBeNull();
    const link = screen.getByText("Opdrachtbevestiging r1").closest("a")!;
    expect(link.getAttribute("href")).toBe("/ondertekenen/document/r1");
  });

  it("het getal in het menu komt uit signing_waiting", async () => {
    open("/ondertekenen", {
      rpc: {
        my_signing: {
          mine: [row("r1")],
          others: [],
          signed: [],
          otherOrg: null,
        },
        signing_waiting: 3,
      },
    });
    const item = await screen.findByRole("link", { name: /Te ondertekenen/ });
    await waitFor(() => expect(item.textContent).toMatch(/3/));
  });

  it("niets te tekenen", async () => {
    open("/ondertekenen", {
      rpc: { my_signing: { mine: [], others: [], signed: [], otherOrg: null } },
    });
    expect(await screen.findByText("Er wacht niets op je handtekening.")).toBeTruthy();
  });
});

describe("CommitRecords", () => {
  it("zegt uit het register wat er bij tekenen wordt vastgelegd", () => {
    renderUi(<CommitRecords action="document.sign" />);
    const items = [...document.querySelectorAll("[data-record]")].map((li) => li.getAttribute("data-record"));
    expect(items).toEqual(["name", "email", "timestamp", "ip", "hash"]);
  });
});
