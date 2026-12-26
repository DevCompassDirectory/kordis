import { act, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BlockBoundary, OfflineBar } from "~/core/ui";
import { renderUi } from "~/test/render";
import { Forbidden } from "./Forbidden";

describe("Forbidden (I2)", () => {
  it("names the owner when the role does not allow it", () => {
    renderUi(
      <Forbidden
        startHref="/start"
        reason={{
          kind: "role",
          orgName: "Lichtwerk",
          ownerName: "Sanne de Vries",
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Hier kun je niet bij" }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Dit is voor de eigenaar van Lichtwerk. Dat is Sanne de Vries.",
      ),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar je startpunt" })
        .getAttribute("href"),
    ).toBe("/start");
  });

  it("offers to switch when the page belongs to the other company", async () => {
    const onSwitch = vi.fn();
    const { user } = renderUi(
      <Forbidden
        startHref="/start"
        reason={{
          kind: "otherOrg",
          orgName: "Lichtwerk",
          activeOrgName: "Mark de Wit",
          onSwitch,
        }}
      />,
    );
    expect(
      screen.getByText(
        "Deze pagina hoort bij Lichtwerk. Je werkt nu voor Mark de Wit.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Wissel naar Lichtwerk" }),
    );
    expect(onSwitch).toHaveBeenCalledOnce();
  });

  it("links to Modules en abonnement for hiring and for a module that is off", () => {
    const { unmount } = renderUi(
      <Forbidden
        startHref="/start"
        reason={{ kind: "hiring", modulesHref: "/instellingen/modules" }}
      />,
    );
    expect(screen.getByText(/Zelf mensen inhuren/)).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Naar Modules en abonnement" })
        .getAttribute("href"),
    ).toBe("/instellingen/modules");
    unmount();
    renderUi(
      <Forbidden
        startHref="/start"
        reason={{
          kind: "module",
          moduleName: "Planning",
          modulesHref: "/instellingen/modules",
        }}
      />,
    );
    expect(
      screen.getByText("Dit hoort bij Planning, en die staat niet aan."),
    ).toBeTruthy();
  });
});

function Broken(): never {
  throw new Error("kapot");
}

describe("BlockBoundary", () => {
  it("keeps an error inside the block, and the rest of the page works", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const onError = vi.fn();
    renderUi(
      <>
        <p>De rest</p>
        <BlockBoundary title="Dit deel kon niet laden" onError={onError}>
          <Broken />
        </BlockBoundary>
      </>,
    );
    expect(screen.getByText("De rest")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain(
      "Dit deel kon niet laden",
    );
    expect(
      screen.getByRole("button", { name: "Probeer het opnieuw" }),
    ).toBeTruthy();
    expect(onError).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });
});

describe("OfflineBar", () => {
  it("shows while there is no connection and goes away when it is back", () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    renderUi(<OfflineBar />);
    expect(screen.queryByRole("status")).toBeNull();
    online.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(screen.getByRole("status").textContent).toBe(
      "Je bent offline. Wat je nu doet, wordt niet opgeslagen.",
    );
    online.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    expect(screen.queryByRole("status")).toBeNull();
    online.mockRestore();
  });
});
