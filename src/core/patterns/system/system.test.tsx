import { act, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BlockBoundary, OfflineBar } from "~/core/ui";
import { renderUi } from "~/test/render";
import { ErrorMessage } from "./ErrorMessage";
import { Forbidden } from "./Forbidden";
import { NotFound } from "./NotFound";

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
    expect(screen.getByRole("heading", { name: "Hier staat een hek voor" })).toBeTruthy();
    expect(screen.getByText("Dit is voor de eigenaar van Lichtwerk. Dat is Sanne de Vries.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Naar je startpunt" }).getAttribute("href")).toBe("/start");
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
    expect(screen.getByText("Deze pagina hoort bij Lichtwerk. Je werkt nu voor Mark de Wit.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Wissel naar Lichtwerk" }));
    expect(onSwitch).toHaveBeenCalledOnce();
  });

  it("links to Modules en abonnement for hiring and for a module that is off", () => {
    const { unmount } = renderUi(<Forbidden startHref="/start" reason={{ kind: "hiring", modulesHref: "/instellingen/modules" }} />);
    expect(screen.getByText(/Zelf mensen inhuren/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Naar Modules en abonnement" }).getAttribute("href")).toBe("/instellingen/modules");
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
    expect(screen.getByText("Dit hoort bij Planning, en die staat niet aan.")).toBeTruthy();
  });
});

function Broken(): never {
  throw new Error("kapot");
}

describe("the drawings of the system pages (O.29)", () => {
  const links = { signedIn: false, startHref: "/start", homeHref: "/", contactHref: "/contact" };

  it("gives each page its own drawing with a description, and one h1", () => {
    const pages = [
      { ui: <NotFound {...links} />, art: "Een verreiker met een platte band", title: "Deze pagina staat stil" },
      {
        ui: <Forbidden startHref="/start" reason={{ kind: "role", orgName: "Dijkman Events", ownerName: "Ilse Verhoef" }} />,
        art: "Twee dranghekken voor een podium",
        title: "Hier staat een hek voor",
      },
      { ui: <ErrorMessage {...links} reference="K7Q42M9X" onRetry={() => undefined} />, art: "Een spot met een doorgebrande lamp", title: "Even geen licht" },
    ];
    for (const page of pages) {
      const { container, unmount } = renderUi(page.ui);
      expect(screen.getByRole("img", { name: page.art })).toBeTruthy();
      expect(container.querySelectorAll("h1")).toHaveLength(1);
      expect(screen.getByRole("heading", { level: 1, name: page.title })).toBeTruthy();
      expect(container.querySelector("svg text")).toBeNull();
      unmount();
    }
  });

  it("says plainly what is the matter under the joke", () => {
    renderUi(<NotFound {...links} />);
    expect(screen.getByText("Deze pagina bestaat niet. Het adres klopt niet, of de pagina is verplaatst.")).toBeTruthy();
  });

  it("puts Contact as a button next to the main action, and the reference below", () => {
    const { container } = renderUi(<ErrorMessage {...links} reference="K7Q42M9X" onRetry={() => undefined} />);
    expect(screen.getByRole("button", { name: "Probeer het opnieuw" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Contact" }).getAttribute("href")).toBe("/contact");
    const last = container.querySelector("[data-system]")!.lastElementChild!;
    expect(last.textContent).toBe("Kenmerk: K7Q42M9X. Geef dit door als je contact opneemt.");
  });
});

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
    expect(screen.getByRole("alert").textContent).toContain("Dit deel kon niet laden");
    expect(screen.getByRole("button", { name: "Probeer het opnieuw" })).toBeTruthy();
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
    expect(screen.getByRole("status").textContent).toBe("Je bent offline. Wat je nu doet, wordt niet opgeslagen.");
    online.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    expect(screen.queryByRole("status")).toBeNull();
    online.mockRestore();
  });
});
