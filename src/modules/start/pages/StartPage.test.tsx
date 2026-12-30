// The tip to link the agenda on the Startpunt, once after an invitation (O.32, B.31).
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import "~/core/i18n/start";
import { CalendarTip } from "./StartPage";

function openTip(state: unknown) {
  const router = createMemoryRouter(
    [
      { path: "/start", Component: CalendarTip },
      { path: "/instellingen/agenda-koppeling", element: <main data-page="H6" /> },
    ],
    { initialEntries: [{ pathname: "/start", state }] },
  );
  render(<RouterProvider router={router} />);
  return { router, user: userEvent.setup() };
}

describe("de tip voor de agenda", () => {
  it("staat er na een uitnodiging, met een link naar Agenda koppelen", () => {
    openTip({ calendarTip: true });
    expect(screen.getByText("Koppel je agenda")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Agenda koppelen" }).getAttribute("href")).toBe("/instellingen/agenda-koppeling");
  });

  it("staat er niet zonder uitnodiging", () => {
    openTip(null);
    expect(screen.queryByText("Koppel je agenda")).toBeNull();
  });

  it("Later laat hem gaan", async () => {
    const { router, user } = openTip({ calendarTip: true });
    await user.click(screen.getByRole("button", { name: "Later" }));
    expect(screen.queryByText("Koppel je agenda")).toBeNull();
    expect(router.state.location.state).toBeNull();
  });
});
