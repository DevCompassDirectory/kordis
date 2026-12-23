// T2 Meldingen over regels en bronnen (step B.6, ARCHITECTUUR 3.75), with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { reportPage } from "~/core/data/reports";
import { setSupabaseForTest } from "~/core/data/supabase";
import { checkParts, isDue } from "~/modules/admin/components/reports/checkDates";
import AdminReportsPage from "~/modules/admin/pages/AdminReportsPage";
import { fakeSupabase } from "~/test/fakeSupabase";

const report = (extra: Record<string, unknown>) => ({
  id: "rep-1",
  kind: "country_rule",
  country_code: "CH",
  subject: "A1-verklaring",
  version: "1",
  source_url: "https://www.svb.nl/nl/a1",
  page: "/projecten/:id/buitenland",
  message: "De SVB noemt nu een andere termijn.",
  email: "sven@example.nl",
  state: "new",
  answer: null,
  answered_at: null,
  created_at: "2026-12-22T10:00:00+01:00",
  ...extra,
});

const dates = {
  checklist: { version: "2027.1", checked: "2026-12-10" },
  intake: { version: "1.0", checked: "2026-08-01" },
  threshold: null,
  countries: [{ country: "CH", version: "1", checked: "2026-12-10" }],
};

function open(rpc: Record<string, unknown>) {
  const fake = fakeSupabase({ user: { id: "u1", email: "beheer@kordis.test" }, rpc: { admin_step: "ok", admin_check_dates: dates, ...rpc } });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/meldingen", Component: AdminReportsPage }] }], {
    initialEntries: ["/beheer/meldingen"],
  });
  render(<RouterProvider router={router} />);
  return { ...fake, user: userEvent.setup() };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T2 Meldingen (B.6)", () => {
  it("een pagina zonder het nummer van een rij", () => {
    expect(reportPage("/projecten/5b1c2d3e-0000-4000-8000-123456789abc/buitenland")).toBe("/projecten/:id/buitenland");
  });

  it("wat elk kwartaal wordt nagekeken en ouder is dan drie maanden, moet worden nagekeken; het rechtsvermoeden niet", () => {
    const parts = checkParts({ ...dates, threshold: { version: "2026", checked: "2026-01-01" } });
    expect(parts.map((p) => [p.key, isDue(p, "2026-12-23")])).toEqual([
      ["checklist", false],
      ["intake", true],
      ["threshold", false],
      ["country-CH", false],
    ]);
  });

  it("de melding met de regel, het land, de versie, de pagina, wie en wanneer, en Meldingen in het menu", async () => {
    const { calls } = open({ admin_reports: [report({})] });
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Meldingen" }).getAttribute("aria-current")).toBe("page");
    const item = (await screen.findByText("A1-verklaring in Zwitserland")).closest("article")!;
    expect(within(item).getByText("Versie 1")).toBeTruthy();
    expect(within(item).getByText("Op /projecten/:id/buitenland")).toBeTruthy();
    expect(within(item).getByText("De SVB noemt nu een andere termijn.")).toBeTruthy();
    expect(within(item).getByText(/sven@example\.nl op 22-12-2026/)).toBeTruthy();
    expect(calls.find((c) => c.name === "admin_reports")!.args).toEqual({ p_open: true });
  });

  it("Antwoorden stuurt ons antwoord via answer-report; een leeg antwoord niet", async () => {
    const { user } = open({ admin_reports: [report({})] });
    const item = (await screen.findByText("A1-verklaring in Zwitserland")).closest("article")!;
    await user.click(within(item).getByRole("button", { name: "Antwoorden" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/Dit gaat per mail naar sven@example\.nl/)).toBeTruthy();
    const sent: Array<{ name: string; body: unknown }> = [];
    vi.stubEnv("VITE_SUPABASE_URL", "https://proef.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_proef");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        sent.push({ name: url.split("/").pop()!, body: JSON.parse(String(init.body)) });
        return new Response(JSON.stringify({ ok: true, data: { mailed: true } }));
      }),
    );
    await user.click(within(dialog).getByRole("button", { name: "Antwoord versturen" }));
    expect(within(dialog).getByText("Schrijf een antwoord van hooguit 4000 tekens.")).toBeTruthy();
    expect(sent).toHaveLength(0);
    await user.type(within(dialog).getByLabelText("Je antwoord"), "Klopt, er komt een nieuwe versie.");
    await user.click(within(dialog).getByRole("button", { name: "Antwoord versturen" }));
    await waitFor(() => expect(sent).toEqual([{ name: "answer-report", body: { reportId: "rep-1", answer: "Klopt, er komt een nieuwe versie." } }]));
    expect(await screen.findByText("Je antwoord is verstuurd.")).toBeTruthy();
  });

  it("een beantwoorde melding toont ons antwoord en geen knop; zonder open meldingen de lege staat", async () => {
    const { user } = open({
      admin_reports: (args: { p_open: boolean }) =>
        args.p_open ? [] : [report({ state: "answered", answer: "Het klopt nog.", answered_at: "2026-12-23T09:00:00+01:00" })],
    });
    expect(await screen.findByText("Geen open meldingen. Nieuwe meldingen komen hier.")).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Alles" }));
    const item = (await screen.findByText("A1-verklaring in Zwitserland")).closest("article")!;
    expect(within(item).getByText("Het klopt nog.")).toBeTruthy();
    expect(within(item).getByText("Beantwoord")).toBeTruthy();
    expect(within(item).queryByRole("button", { name: "Antwoorden" })).toBeNull();
  });

  it("de controledata: per onderdeel de versie en de datum, Nakijken zonder kleur, en wat er nog niet is", async () => {
    const { user } = open({ admin_reports: [] });
    await user.click(await screen.findByRole("tab", { name: "Controledata" }));
    const intake = (await screen.findByText("Ondernemers-intake")).closest("tr")!;
    expect(within(intake).getByText("Nakijken")).toBeTruthy();
    const threshold = screen.getByText("Rechtsvermoeden").closest("tr")!;
    expect(within(threshold).getByText("Staat nog niet in Kordis")).toBeTruthy();
    expect(within(threshold).getByText("Bij elke indexering van het minimumloon")).toBeTruthy();
    expect(screen.getByText("Landenregels Zwitserland").closest("tr")!.textContent).toContain("10-12-2026");
  });
});
