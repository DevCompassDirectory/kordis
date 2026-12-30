// The states of D00 3, the same on every link page (the check of step 0.7 in the BOUWPLAN).
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { LinkPage, type LinkPageState } from "./LinkPage";

const cases: Array<[LinkPageState, string]> = [
  [{ kind: "expired", sender: "Mark de Wit" }, "Deze link is verlopen"],
  [{ kind: "used", date: "19-12-2026", what: "de uitnodiging geaccepteerd" }, "Deze link is al gebruikt"],
  [{ kind: "revoked", sender: "Mark de Wit" }, "Deze link is ingetrokken"],
  [{ kind: "invalid" }, "Deze link werkt niet"],
  [{ kind: "blocked" }, "Deze link is geblokkeerd"],
  [
    {
      kind: "otherAccount",
      intendedFor: "anna@a.nl",
      signedInAs: "x@x.nl",
      onSwitch: () => undefined,
    },
    "Je bent ingelogd met een ander account",
  ],
  [{ kind: "failed", onRetry: () => undefined }, "Dit kon niet worden geladen"],
];

describe("LinkPage", () => {
  it.each(cases)("toont de stand %o", (state, title) => {
    renderUi(<LinkPage state={state} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(title);
    // O.31: the title of the state is also the title in the tab.
    expect(document.querySelector("title")?.textContent).toBe(`${title} | Kordis`);
    expect(document.querySelector(`[data-link-state="${state.kind}"]`)).not.toBeNull();
  });

  it.each(cases)("de pas aan het keycord alleen als de link niet meer opent: %o", (state) => {
    renderUi(<LinkPage state={state} />);
    const pass = screen.queryByRole("img", { name: "Een pas aan een keycord die scheef aan een hoek hangt" });
    const expected = ["invalid", "expired", "revoked", "blocked"].includes(state.kind);
    expect(pass !== null).toBe(expected);
  });

  it("laadt zonder inhoud, en toont de inhoud alleen als hij open is", () => {
    const { rerender } = renderUi(<LinkPage state={{ kind: "loading" }}>inhoud</LinkPage>);
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.queryByText("inhoud")).toBeNull();
    rerender(<LinkPage state={{ kind: "open" }}>inhoud</LinkPage>);
    expect(screen.getByText("inhoud")).toBeTruthy();
  });

  it("zonder afzender zegt verlopen en ingetrokken hetzelfde als een link die niet bestaat", () => {
    for (const state of [
      { kind: "expired", sender: null },
      { kind: "revoked", sender: null },
    ] as LinkPageState[]) {
      const { unmount } = renderUi(<LinkPage state={state} />);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Deze link werkt niet");
      expect(screen.queryByText(/Mark/)).toBeNull();
      unmount();
    }
  });

  it("vraagt een nieuwe link en zegt dat het verzoek is verstuurd", async () => {
    const onRequest = vi.fn(async () => true);
    const { user } = renderUi(<LinkPage state={{ kind: "expired", sender: "Mark de Wit", onRequest }} />);
    expect(screen.getByText("Mark de Wit stuurde je deze link. Vraag een nieuwe aan, dan krijgt Mark de Wit een bericht.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Vraag een nieuwe link" }));
    expect(onRequest).toHaveBeenCalledOnce();
    expect(await screen.findByText("Je verzoek is verstuurd. Je krijgt een mail zodra er een nieuwe link is.")).toBeTruthy();
  });

  it("ingelogd als een ander biedt aan te wisselen", async () => {
    const onSwitch = vi.fn();
    const { user } = renderUi(
      <LinkPage
        state={{
          kind: "otherAccount",
          intendedFor: "anna@a.nl",
          signedInAs: "x@x.nl",
          onSwitch,
        }}
      />,
    );
    expect(screen.getByText("Deze link is voor anna@a.nl. Je bent nu ingelogd als x@x.nl.")).toBeTruthy();
    await user.click(
      screen.getByRole("button", {
        name: "Log uit en ga verder als anna@a.nl",
      }),
    );
    expect(onSwitch).toHaveBeenCalledOnce();
  });
});
