// Collega uitnodigen as a medewerker (H3 4, step P.8): Eigen personeel opens the dialog with the role chosen, and
// the roles on the work go along to invite-member. Only for a medewerker.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { ToastProvider } from "~/core/ui";
import { InviteMember } from "~/modules/settings/components/team/InviteMember";

const invite = vi.hoisted(() => vi.fn(async () => ({ ok: true as const, data: null })));
vi.mock("~/core/auth/team", async (actual) => ({ ...(await actual<typeof import("~/core/auth/team")>()), inviteMember: invite }));

function open(path: string) {
  setSupabaseForTest({
    rpc: async (name: string) => ({
      data:
        name === "work_roles_overview"
          ? [
              { id: "r1", name: "Heftruckchauffeur", example_key: null, certificates: [], used_on: 0, has_answers: false },
              { id: "r2", name: "Rigger", example_key: null, certificates: [], used_on: 0, has_answers: false },
            ]
          : null,
      error: null,
    }),
  } as unknown as KordisClient);
  const router = createMemoryRouter(
    [
      {
        path: "/instellingen/team",
        Component: () => (
          <QueryClientProvider client={new QueryClient()}>
            <ToastProvider>
              <InviteMember orgId="a" onInvited={() => undefined} />
            </ToastProvider>
          </QueryClientProvider>
        ),
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { router, user: userEvent.setup() };
}

afterEach(() => {
  setSupabaseForTest(undefined);
  invite.mockClear();
  document.body.innerHTML = "";
});

describe("Collega uitnodigen als medewerker", () => {
  it("opent vanuit Eigen personeel met Medewerker gekozen en stuurt de rollen mee", async () => {
    const { user, router } = open("/instellingen/team?uitnodigen=medewerker");
    expect(await screen.findByText(/Een medewerker is bij jullie in dienst/)).toBeTruthy();
    expect(router.state.location.search).toBe("");
    await user.type(screen.getByLabelText("E-mailadres van je collega"), "kim@podium.nl");
    await user.click(await screen.findByRole("checkbox", { name: "Rigger" }));
    await user.click(screen.getByRole("button", { name: "Uitnodiging versturen" }));
    await waitFor(() => expect(invite).toHaveBeenCalledWith("a", "kim@podium.nl", "employee", ["r2"]));
  });

  it("vraagt geen rollen op het werk bij een planner", async () => {
    const { user } = open("/instellingen/team");
    await user.click(screen.getByRole("button", { name: "Collega uitnodigen" }));
    expect(screen.queryByText("Rollen op het werk")).toBeNull();
    expect(screen.queryByText(/Een medewerker is bij jullie in dienst/)).toBeNull();
  });
});
