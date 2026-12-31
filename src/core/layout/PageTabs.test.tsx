import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { PageTabs } from "./PageTabs";

function show(current?: string) {
  const router = createMemoryRouter(
    [
      {
        path: "*",
        element: (
          <PageTabs
            label="Stappen"
            current={current}
            tabs={[
              { key: "ask", label: "Uitvragen", href: "/p/uitvragen" },
              { key: "team", label: "Inplannen", href: "/p/team", count: 6, countLabel: "6 open plekken" },
              { key: "chat", label: "Chat", href: "/p/chat", count: 0, countLabel: "0 ongelezen berichten", separated: true },
            ]}
          />
        ),
      },
    ],
    { initialEntries: ["/p/team/diep"] },
  );
  render(<RouterProvider router={router} />);
}

describe("PageTabs", () => {
  it("shows a number with what it means, and nothing at zero", () => {
    show();
    expect(within(screen.getByRole("link", { name: /Inplannen/ })).getByLabelText("6 open plekken").textContent).toBe("6");
    expect(screen.getByRole("link", { name: /Chat/ }).textContent).toBe("Chat");
  });

  it("marks the tab you are on as a white block, also on a deeper page", () => {
    show("team");
    const on = screen.getByRole("link", { name: /Inplannen/ });
    expect(on).toHaveAttribute("aria-current", "page");
    expect(on.className).toContain("bg-surface ");
    expect(on.className).toContain("border-b-interactive");
    expect(screen.getByRole("link", { name: "Uitvragen" })).not.toHaveAttribute("aria-current", "page");
  });
});
