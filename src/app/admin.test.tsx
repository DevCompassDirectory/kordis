// Who may enter the admin (step B.1, ARCHITECTUUR 3.46). The check of the BOUWPLAN: an ordinary user
// gets the same page as for an address that does not exist.
import { render, screen, waitFor, within } from "@testing-library/react";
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

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  localStorage.clear();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("the admin (B.1)", () => {
  it("an ordinary user, and someone without a session, get the page of an address that does not exist", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    // The same session for all three, so the button below I1 is the same.
    localStorage.setItem("sb-abcdef-auth-token", "{}");
    fakeSupabase({ user });
    const unknown = open("/bestaat-niet");
    await screen.findByText("Deze pagina bestaat niet");
    const expected = unknown();
    document.body.innerHTML = "";

    fakeSupabase({ user, rpc: { is_kordis_admin: false } });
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

  it("the admin of Kordis sees the shell of the admin, with its own menu and the way back", async () => {
    fakeSupabase({ user, rpc: { is_kordis_admin: true } });
    open("/beheer");
    const nav = await screen.findByRole("navigation", { name: "Menu van het beheer" });
    expect(within(nav).getByRole("link", { name: "Aanmeldingen" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "Naar je startpunt" }).getAttribute("href")).toBe("/start");
    expect(screen.getByRole("heading", { level: 1, name: "Beheer" })).toBeTruthy();
    await waitFor(() => expect(screen.getByText("Nog geen onderdelen")).toBeTruthy());
    expect(document.querySelector("[data-switcher]")).toBeNull();
  });
});
