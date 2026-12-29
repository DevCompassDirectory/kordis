// T6 Fouten in de app (step B.7, ARCHITECTUUR 3.52), with a pretend Supabase.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AdminLayout from "~/app/AdminLayout";
import { resetSessionForTest } from "~/core/auth/session";
import { setSupabaseForTest } from "~/core/data/supabase";
import AdminErrorsPage, { normalReference } from "~/modules/admin/pages/AdminErrorsPage";
import { fakeSupabase } from "~/test/fakeSupabase";
import { pickOption } from "~/test/pickOption";

const user = { id: "u1", email: "pascal@kordis.nl" };

function row(n: number, extra: Partial<Record<string, unknown>> = {}) {
  return {
    occurred_at: `2026-12-${String(20 - Math.floor(n / 10)).padStart(2, "0")}T10:${String(n % 60).padStart(2, "0")}:00+01:00`,
    reference: `REF${String(n).padStart(5, "0")}`,
    message: `Fout ${n}`,
    stack: null,
    route: "/start",
    release: "abc123",
    browser: "chrome",
    device: "desktop",
    ...extra,
  };
}

type Args = { p_block: string; p_before?: string; p_reference?: string; p_days?: number };

function open(answer: (args: Args) => unknown) {
  const calls: Args[] = [];
  fakeSupabase({
    user,
    rpc: {
      admin_step: "ok",
      admin_errors: (args: Args) => {
        calls.push(args);
        return answer(args);
      },
    },
  });
  const router = createMemoryRouter([{ Component: AdminLayout, children: [{ path: "/beheer/fouten", Component: AdminErrorsPage }] }], {
    initialEntries: ["/beheer/fouten"],
  });
  render(<RouterProvider router={router} />);
  return calls;
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("T6 Fouten in de app (B.7)", () => {
  it("writes a reference as it is stored", () => {
    expect(normalReference(" k7q2 m9xa ")).toBe("K7Q2M9XA");
  });

  it("finds the error with the reference someone passes on, also typed in small letters, and says when there is none", async () => {
    const calls = open((args) =>
      args.p_block === "find"
        ? args.p_reference === "K7Q2M9XA"
          ? [row(1, { reference: "K7Q2M9XA", message: "Not a day: [email]", stack: "at formatDay (LineChart.tsx:12)" })]
          : []
        : { rows: [row(1)], more: false },
    );
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Fouten" }).getAttribute("aria-current")).toBe("page");
    await userEvent.type(screen.getByLabelText("Kenmerk"), "k7q2 m9xa");
    await userEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    const found = await waitFor(() => {
      const el = document.querySelector('[data-error="K7Q2M9XA"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    expect(calls.at(-1)).toMatchObject({ p_block: "find", p_reference: "K7Q2M9XA" });
    expect(found.textContent).toContain("Not a day: [email]");
    expect(found.textContent).toContain("at formatDay (LineChart.tsx:12)");
    await userEvent.clear(screen.getByLabelText("Kenmerk"));
    await userEvent.type(screen.getByLabelText("Kenmerk"), "QQQQQQQQ");
    await userEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    expect(await screen.findByText("Geen fout met dit kenmerk. Een fout blijft negentig dagen bewaard.")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Alle fouten" }));
    expect(await screen.findByRole("tab", { name: "Laatste fouten" })).toBeTruthy();
  });

  it("shows the latest fifty, then more, and says when nothing was caught", async () => {
    const first = Array.from({ length: 50 }, (_, i) => row(i));
    const calls = open((args) => (args.p_before ? { rows: [row(50), row(51)], more: false } : { rows: first, more: true }));
    await waitFor(() => expect(document.querySelectorAll("[data-error]").length).toBe(50));
    await userEvent.click(screen.getByRole("button", { name: "Meer" }));
    await waitFor(() => expect(document.querySelectorAll("[data-error]").length).toBe(52));
    expect(calls.at(-1)!.p_before).toBe(first[49]!.occurred_at);
    expect(screen.queryByRole("button", { name: "Meer" })).toBeNull();
    document.body.innerHTML = "";
    resetSessionForTest();
    open(() => ({ rows: [], more: false }));
    expect(await screen.findByText("Er is nog geen fout opgevangen.")).toBeTruthy();
  });

  it("counts the same error per period, and shows a message only as text", async () => {
    const calls = open((args) =>
      args.p_block === "frequent"
        ? [{ message: '<a href="https://x.nl">klik</a>', route: "/beheer/bezoek", count: args.p_days === 30 ? 9 : 2, last: "2026-12-20T09:00:00+01:00" }]
        : { rows: [], more: false },
    );
    await userEvent.click(await screen.findByRole("tab", { name: "Vaakst" }));
    expect(await screen.findByText("2 keer")).toBeTruthy();
    expect(screen.getByText('<a href="https://x.nl">klik</a>')).toBeTruthy();
    expect(document.querySelector('a[href="https://x.nl"]')).toBeNull();
    await pickOption(userEvent, screen.getByLabelText("Periode"), "30 dagen");
    expect(await screen.findByText("9 keer")).toBeTruthy();
    expect(calls.at(-1)).toMatchObject({ p_block: "frequent", p_days: 30 });
  });
});
