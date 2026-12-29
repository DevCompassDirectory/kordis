// T4 Bezoek (step B.3, T04, ARCHITECTUUR 3.48), with a pretend Supabase: every block on its own.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminVisitsPage from "~/modules/admin/pages/AdminVisitsPage";
import { fakeSupabase } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "pascal@kordis.nl" };

const blocks = {
  totals: { views: 120, views_before: 100, visits: 40, visits_before: 50, pilot: 3, pilot_before: 3, newsletter: 2, newsletter_before: 0 },
  days: [
    { day: "2026-12-18", views: 10 },
    { day: "2026-12-19", views: 0 },
    { day: "2026-12-20", views: 25 },
  ],
  pages: [
    { path: "/", views: 60, share: 50 },
    { path: "/blog/klus-in-duitsland", views: 30, share: 25 },
  ],
  referrers: [
    { host: null, visits: 20 },
    { host: "google.com", visits: 15 },
  ],
  devices: { mobile: 30, desktop: 90 },
  cta: [{ path: "/", place: "home-hero", clicks: 4 }],
};

function open(answer: (args: { p_block: keyof typeof blocks; p_days: number }) => unknown) {
  const fake = fakeSupabase({ user, rpc: { admin_step: "ok", admin_visits: answer } });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/bezoek", Component: AdminVisitsPage }] }], {
    initialEntries: ["/beheer/bezoek"],
  });
  render(<RouterProvider router={router} />);
  return fake;
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T4 Bezoek (B.3)", () => {
  it("shows the four numbers with the change, the line, the pages with titles, the origins and the devices", async () => {
    open((args) => blocks[args.p_block]);
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Bezoek" }).getAttribute("aria-current")).toBe("page");
    const views = await waitFor(() => {
      const found = document.querySelector('[data-total="views"]');
      expect(found).not.toBeNull();
      return found!;
    });
    expect(views.textContent).toContain("120");
    expect(views.textContent).toContain("20 meer dan de periode ervoor");
    expect(document.querySelector('[data-total="visits"]')!.textContent).toContain("10 minder dan de periode ervoor");
    expect(document.querySelector('[data-total="pilot"]')!.textContent).toContain("Even veel als de periode ervoor");
    expect(screen.getByText(/Een schatting/)).toBeTruthy();
    expect(screen.getByRole("img", { name: "Lijngrafiek van de bekeken pagina's per dag" })).toBeTruthy();
    expect(await screen.findByText("Een klus in Duitsland: wat je vooraf regelt")).toBeTruthy();
    expect(screen.getByText("Direct")).toBeTruthy();
    expect(screen.getByText("25%")).toBeTruthy();
    expect(screen.getByText("home-hero")).toBeTruthy();
  });

  it("a block that fails says so and can try again; the rest stays", async () => {
    let failing = true;
    open((args) => {
      if (args.p_block === "referrers" && failing) throw new Error("kapot");
      return blocks[args.p_block];
    });
    const referrers = await waitFor(() => {
      const found = document.querySelector('[data-visit-block="referrers"] [data-state="failed"]');
      expect(found).not.toBeNull();
      return found!;
    });
    await waitFor(() => expect(document.querySelector('[data-total="views"]')).not.toBeNull());
    expect(document.querySelector('[data-total="views"]')).toBeTruthy();
    failing = false;
    await userEvent.click(within(referrers as HTMLElement).getByRole("button"));
    expect(await screen.findByText("google.com")).toBeTruthy();
  });

  it("asks the chosen period, and says there is nothing yet", async () => {
    const fake = open((args) =>
      args.p_block === "totals" ? { ...blocks.totals } : args.p_block === "devices" ? { mobile: 0, desktop: 0 } : args.p_block === "days" ? [{ day: "2026-12-20", views: 0 }] : [],
    );
    await pickOption(userEvent, await screen.findByLabelText("Periode"), "7 dagen");
    await waitFor(() => expect(fake.calls.some((c) => c.name === "admin_visits" && (c.args as { p_days: number }).p_days === 7)).toBe(true));
    expect((await screen.findAllByText("Er is nog geen bezoek geteld in deze periode.")).length).toBeGreaterThanOrEqual(4);
  });

  it("a block whose data cannot be drawn fails in its own place, not the whole page", async () => {
    open((args) => (args.p_block === "days" ? [{ day: "2026-11-21T00:00:00+01:00", views: 3 }] : blocks[args.p_block]));
    await waitFor(() => expect(document.querySelector('[data-visit-block="days"]')!.textContent).toContain("Dit kon niet"));
    expect(document.querySelector('[data-total="views"]')).toBeTruthy();
  });
});
