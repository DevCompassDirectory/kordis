// The shell of the app (step 0.6): the session, the company you work for, the rail and the guards.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { returnKey } from "~/core/auth/returnTo";
import { resetSessionForTest } from "~/core/auth/session";
import { storageKey } from "~/core/auth/activeParty";
import { setSupabaseForTest } from "~/core/data/supabase";
import { fakeSupabase, membership } from "~/test/fakeSupabase";
import AppLayout from "./AppLayout";
import { RequireModule } from "./guards/RequireModule";
import { RequireParty } from "./guards/RequireParty";
import { RequireRole } from "./guards/RequireRole";

const user = { id: "u1", email: "sanne@stagelight.nl" };

function open(path: string, page: React.ReactNode = <p>inhoud</p>) {
  const router = createMemoryRouter(
    [
      { path: "/inloggen", element: <main data-page="C1" /> },
      {
        Component: AppLayout,
        children: [
          { path: "/start", element: <div data-page="start">{page}</div> },
          { path: "/paspoort", element: <div data-page="passport" /> },
          { path: "/instellingen/team", element: <RequireRole permission="team.manage">{page}</RequireRole> },
          { path: "/projecten", element: <RequireParty kinds={["company"]}>{page}</RequireParty> },
          {
            path: "/planning",
            element: (
              <RequireModule module="planning" moduleName="Planning">
                {page}
              </RequireModule>
            ),
          },
        ],
      },
      { path: "*", element: <Outlet /> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { router, user: userEvent.setup() };
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  sessionStorage.clear();
  localStorage.clear();
  document.body.innerHTML = "";
});

describe("the session", () => {
  it("sends someone without a session to Inloggen, and remembers the page", async () => {
    fakeSupabase({ user: null });
    const { router } = open("/projecten");
    await waitFor(() => expect(router.state.location.pathname).toBe("/inloggen"));
    expect(sessionStorage.getItem(returnKey)).toBe("/projecten");
    expect(router.state.location.state).toBeNull();
  });

  it("says the session expired when it ends while you are in the app", async () => {
    const fake = fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] } });
    const { router } = open("/start");
    await screen.findByRole("navigation", { name: "Menu" });
    fake.signOut();
    await waitFor(() => expect(router.state.location.pathname).toBe("/inloggen"));
    expect(router.state.location.state).toEqual({ expired: true });
  });
});

describe("the rail", () => {
  it("shows the company, the role, the parts that exist, and no switch with one company", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] } });
    open("/start");
    const nav = await screen.findByRole("navigation", { name: "Menu" });
    expect(within(nav).getByRole("link", { name: "Startpunt" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "Projecten" }).getAttribute("href")).toBe("/projecten");
    expect(within(nav).getByRole("link", { name: "Dossiers" }).getAttribute("href")).toBe("/dossiers");
    expect(within(nav).getByRole("link", { name: "Agenda" }).getAttribute("href")).toBe("/agenda");
    // Meldingen is behind the bell since O.38, Instellingen at the bottom of the menu.
    expect(within(nav).queryByRole("link", { name: /^Meldingen/ })).toBeNull();
    expect(within(nav).getAllByRole("link").at(-1)).toHaveTextContent("Instellingen");
    const switcher = document.querySelector('[data-switcher="single"]')!;
    expect(switcher.textContent).toContain("Stagelight BV");
    expect(switcher.textContent).toContain("Eigenaar");
    expect(switcher.querySelector("button")).toBeNull();
  });

  it("shows Beheer only to the admin of Kordis, also before the code; anyone else sees nothing", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] }, rpc: { admin_step: "verify" } });
    open("/start");
    const nav = await screen.findByRole("navigation", { name: "Menu" });
    expect((await within(nav).findByRole("link", { name: "Beheer" })).getAttribute("href")).toBe("/beheer");
    document.body.innerHTML = "";
    resetSessionForTest();
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] }, rpc: { admin_step: "none" } });
    open("/start");
    const other = await screen.findByRole("navigation", { name: "Menu" });
    await within(other).findByRole("link", { name: "Startpunt" });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(within(other).queryByRole("link", { name: "Beheer" })).toBeNull();
  });

  it("switches to another company: forgets what was read and goes to its start", async () => {
    fakeSupabase({
      user,
      tables: { org_members: [membership("a1", "Stagelight BV", "company", "planner"), membership("z22", "Mark de Wit Licht", "sole_trader")] },
    });
    // The owner's own company would count first; the one remembered wins.
    localStorage.setItem(storageKey, "a1");
    const { router, user: u } = open("/start");
    await screen.findByText("Stagelight BV");
    await u.click(screen.getByRole("button", { name: /Je werkt nu voor Stagelight BV/ }));
    await u.click(screen.getByRole("menuitem", { name: "Wissel naar Mark de Wit Licht" }));
    expect(localStorage.getItem(storageKey)).toBe("z22");
    await waitFor(() => expect(document.querySelector("[data-switcher]")?.textContent).toContain("Mark de Wit Licht"));
    // The start of a sole trader is the passport (step 1.2).
    expect(router.state.location.pathname).toBe("/paspoort");
    // A sole trader's own business shows no role.
    expect(document.querySelector("[data-switcher]")?.textContent).not.toContain("Eigenaar");
  });

  it("collapses to the icons, with the names still there for a screen reader", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] } });
    const { user: u } = open("/start");
    await screen.findByRole("navigation", { name: "Menu" });
    await u.click(screen.getByRole("button", { name: "Menu inklappen" }));
    expect(document.querySelector("[data-rail]")?.getAttribute("data-rail")).toBe("collapsed");
    expect(screen.getByRole("link", { name: "Startpunt" })).toBeTruthy();
    await u.click(screen.getByRole("button", { name: "Menu uitklappen" }));
    expect(document.querySelector("[data-rail]")?.getAttribute("data-rail")).toBe("open");
  });
});

describe("the guards", () => {
  it("sends a sole trader from a page of a company to his own start", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("z1", "Mark de Wit Licht", "sole_trader")] } });
    const { router } = open("/projecten");
    await waitFor(() => expect(router.state.location.pathname).toBe("/paspoort"));
  });

  it("shows I2 with the owner when the role may not", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company", "planner")] }, rpc: { org_owner_name: "Sanne Lens" } });
    open("/instellingen/team");
    expect(await screen.findByText("Dit is voor de eigenaar van Stagelight BV. Dat is Sanne Lens.")).toBeTruthy();
    expect(screen.queryByText("inhoud")).toBeNull();
  });

  it("lets the owner in", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] } });
    open("/instellingen/team");
    expect(await screen.findByText("inhoud")).toBeTruthy();
  });

  it("shows I2 with the module when it is not on", async () => {
    fakeSupabase({ user, tables: { org_members: [membership("a1", "Stagelight BV", "company")] } });
    open("/planning");
    expect(await screen.findByText(/Planning/)).toBeTruthy();
    expect(screen.queryByText("inhoud")).toBeNull();
  });
});
