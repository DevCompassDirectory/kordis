import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setReporting } from "./core/data/reportError";
import { notFound } from "./core/routing/notFound";
import { ErrorBoundary } from "./root";

function Broken(): never {
  throw new Error("kapot bij mark@dewit.nl");
}

function Hidden(): never {
  notFound();
}

function open(path: string) {
  const router = createMemoryRouter(
    [
      {
        id: "root",
        path: "/",
        ErrorBoundary,
        children: [
          { index: true, element: <p>Home</p> },
          { id: "modules/projects/pages/ProjectPage", path: "projecten/:id", Component: Hidden },
          { id: "modules/projects/pages/Broken", path: "kapot", Component: Broken },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  const view = render(<RouterProvider router={router} />);
  const main = () => view.container.querySelector("main")!;
  return { view, main, router };
}

afterEach(() => {
  localStorage.clear();
  setReporting(null);
  vi.restoreAllMocks();
});

describe("the system pages", () => {
  it("gives the same page for an address that does not exist and for a record that may not be seen", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unknown = open("/bestaat-niet").main().outerHTML;
    document.body.innerHTML = "";
    const hidden = open("/projecten/van-een-ander").main().outerHTML;
    expect(hidden).toBe(unknown);
    expect(unknown).toContain('data-page="not-found"');
    expect(unknown).toContain("Deze pagina staat stil");
    expect(unknown).toContain('aria-label="Een verreiker met een platte band"');
    expect(document.title).toBe("Deze pagina bestaat niet | Kordis");
  });

  it("sends you to Home without a session, and to your start with one", () => {
    expect(open("/bestaat-niet").view.getByRole("link", { name: "Naar Home" }).getAttribute("href")).toBe("/");
    document.body.innerHTML = "";
    localStorage.setItem("sb-abcdef-auth-token", "{}");
    expect(open("/bestaat-niet").view.getByRole("link", { name: "Naar je startpunt" }).getAttribute("href")).toBe("/start");
    const main = document.querySelector("main")!;
    expect(main.querySelector('[data-system] a[href="/contact"]')).toBeTruthy();
  });

  it("shows I3 with a reference, and reports it once, cleaned and with the pattern of the page", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    setReporting("https://project.supabase.co");
    const { main } = open("/kapot");
    await act(async () => undefined);
    expect(main().getAttribute("data-page")).toBe("error");
    expect(screen.getByRole("heading", { name: "Even geen licht" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Een spot met een doorgebrande lamp" })).toBeTruthy();
    expect(document.title).toBe("Er ging iets mis | Kordis");
    expect(screen.getByText(/mogelijk niet opgeslagen/)).toBeTruthy();
    const reference = /Kenmerk: ([A-Z0-9]{8})\./.exec(main().textContent ?? "")?.[1];
    expect(reference).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe("https://project.supabase.co/functions/v1/report-error");
    const body = JSON.parse(String((init as RequestInit).body));
    expect(body).toMatchObject({ reference, route: "/modules/projects/pages/Broken", message: "Error: kapot bij [email]" });
    expect(JSON.stringify(body)).not.toContain("/kapot");
  });

  it("never reports a page that does not exist", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    setReporting("https://project.supabase.co");
    open("/bestaat-niet");
    await act(async () => undefined);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("tries again with the button", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({ ...window.location, reload } as Location);
    open("/kapot");
    await userEvent.click(screen.getByRole("button", { name: "Probeer het opnieuw" }));
    expect(reload).toHaveBeenCalled();
  });
});
