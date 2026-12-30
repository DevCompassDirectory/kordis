import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { Band } from "./Band";

describe("Band", () => {
  it("has the title as a heading, the facts as a list and the action", () => {
    renderUi(
      <Band as="h1" from="Dijkman Events" title="Podiumbouwer" facts={["Bevestigd", "Eindhoven"]} action={<button type="button">Naar Inplannen</button>} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Podiumbouwer" })).toBeTruthy();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Bevestigd", "Eindhoven"]);
    expect(screen.getByRole("button", { name: "Naar Inplannen" })).toBeTruthy();
  });

  it("is an h2 without a list when there are no facts", () => {
    renderUi(<Band title="Festival Zuid heeft nog 6 open plekken." />);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
