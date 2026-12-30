// C2 after the pilot (O.30): the two cards and the line for the zzp'er who hires or supplies crew.
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetSessionForTest } from "~/core/auth/session";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import ChooseAccountPage from "./ChooseAccountPage";

vi.mock("~/core/auth/registration", async (original) => ({ ...(await original<object>()), registrationMode: "open" }));

function open() {
  setSupabaseForTest({
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    },
  } as unknown as KordisClient);
  const router = createMemoryRouter([{ path: "/registreren", Component: ChooseAccountPage }], { initialEntries: ["/registreren"] });
  return render(<RouterProvider router={router} />);
}

afterEach(() => {
  resetSessionForTest();
  setSupabaseForTest(undefined);
  document.body.innerHTML = "";
});

describe("C2 after the pilot", () => {
  it("shows two cards with the price of the tiers, and a free zzp'er without a promise", () => {
    const { container } = open();
    const cards = container.querySelectorAll("[data-choice]");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent("Vanaf € 29 per maand, zonder btw");
    expect(cards[1]).toHaveTextContent("Gratis");
    expect(container.textContent).not.toMatch(/49,50|blijft zo|altijd/);
    expect(screen.getByRole("link", { name: "Bedrijf" }).getAttribute("href")).toBe("/registreren/bedrijf");
    expect(screen.getByRole("link", { name: "Zzp'er" }).getAttribute("href")).toBe("/registreren/zzp");
  });

  it("says that whoever hires or supplies crew starts as a zzp'er", () => {
    const { container } = open();
    expect(container.querySelector("[data-choose-crew]")?.textContent).toBe(
      "Huur je als zzp'er ook zelf mensen in, of lever je crew? Begin als zzp'er. Zelf mensen inhuren en Crew leveren zet je later aan in Instellingen.",
    );
  });

  it("has a title in the tab and no shadow on the card", () => {
    const { container } = open();
    expect(document.title).toBe("Wat past bij jou? | Kordis");
    expect(container.querySelector("[data-auth-card]")?.className).not.toMatch(/shadow/);
  });
});
