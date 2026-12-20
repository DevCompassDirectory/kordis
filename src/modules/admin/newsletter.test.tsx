// T7 Nieuwsbrief (step B.8, ARCHITECTUUR 3.53), with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminNewsletterPage from "~/modules/admin/pages/AdminNewsletterPage";
import { fakeSupabase } from "~/test/fakeSupabase";

const user = { id: "u1", email: "pascal@kordis.nl" };
type Args = { p_state: string; p_before?: string; p_search?: string };

function sub(email: string, at: string, source = "blog") {
  return { email, source, requested_at: at, confirmed_at: at, unsubscribed_at: null, at };
}

function open(list: (args: Args) => unknown, counts: unknown = { subscribed: 2, pending: 1, unsubscribed: 3 }) {
  const calls: Args[] = [];
  fakeSupabase({
    user,
    rpc: {
      admin_step: "ok",
      admin_newsletter_counts: counts,
      admin_newsletter: (args: Args) => {
        calls.push(args);
        return list(args);
      },
    },
  });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/nieuwsbrief", Component: AdminNewsletterPage }] }], {
    initialEntries: ["/beheer/nieuwsbrief"],
  });
  render(<RouterProvider router={router} />);
  return calls;
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T7 Nieuwsbrief (B.8)", () => {
  it("shows the three numbers and the addresses per tab, with where and when", async () => {
    const calls = open((args) =>
      args.p_state === "subscribed"
        ? { rows: [sub("lid@test.nl", "2026-12-18T10:00:00+01:00", "post")], more: false }
        : args.p_state === "unsubscribed"
          ? { rows: [{ ...sub("weg@test.nl", "2026-12-19T10:00:00+01:00", "account"), unsubscribed_at: "2026-12-19T10:00:00+01:00" }], more: false }
          : { rows: [], more: false },
    );
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Nieuwsbrief" }).getAttribute("aria-current")).toBe("page");
    await waitFor(() => expect(document.querySelector('[data-count="unsubscribed"]')!.textContent).toContain("3"));
    const row = await waitFor(() => {
      const el = document.querySelector('[data-subscription="lid@test.nl"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    expect(row.textContent).toContain("Bevestigd op 18-12-2026");
    expect(row.textContent).toContain("via een artikel");
    await userEvent.click(screen.getByRole("tab", { name: "Afgemeld" }));
    const gone = await waitFor(() => {
      const el = document.querySelector('[data-subscription="weg@test.nl"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    expect(gone.textContent).toContain("Afgemeld op 19-12-2026");
    expect(document.querySelector('[data-subscription="lid@test.nl"]')).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: "Wacht op bevestiging" }));
    expect(await screen.findByText("Hier staat nog niemand.")).toBeTruthy();
    expect(calls.map((c) => c.p_state)).toEqual(["subscribed", "unsubscribed", "pending"]);
  });

  it("searches an address, and says when there is none", async () => {
    const calls = open((args) => (args.p_search === "lid" ? { rows: [sub("lid@test.nl", "2026-12-18T10:00:00+01:00")], more: false } : { rows: [], more: false }));
    await userEvent.type(await screen.findByLabelText("Adres"), " lid ");
    await userEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    await waitFor(() => expect(document.querySelector('[data-subscription="lid@test.nl"]')).not.toBeNull());
    expect(calls.at(-1)).toMatchObject({ p_state: "subscribed", p_search: "lid" });
    await userEvent.clear(screen.getByLabelText("Adres"));
    await userEvent.type(screen.getByLabelText("Adres"), "niemand");
    await userEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    expect(await screen.findByText("Geen adres gevonden.")).toBeTruthy();
  });

  it("shows fifty, then more, and offers no way to subscribe anyone", async () => {
    const first = Array.from({ length: 50 }, (_, i) => sub(`lezer${i}@test.nl`, `2026-12-${String(20 - Math.floor(i / 10)).padStart(2, "0")}T10:${String(i).padStart(2, "0")}:00+01:00`));
    const calls = open((args) => (args.p_before ? { rows: [sub("laatste@test.nl", "2026-11-01T10:00:00+01:00")], more: false } : { rows: first, more: true }));
    await waitFor(() => expect(document.querySelectorAll("[data-subscription]").length).toBe(50));
    await userEvent.click(screen.getByRole("button", { name: "Meer" }));
    await waitFor(() => expect(document.querySelectorAll("[data-subscription]").length).toBe(51));
    expect(calls.at(-1)!.p_before).toBe(first[49]!.at);
    const buttons = screen.getAllByRole("button").map((b) => b.textContent);
    expect(buttons.some((label) => /inschrijven|afmelden|toevoegen|versturen/i.test(label ?? ""))).toBe(false);
  });
});
