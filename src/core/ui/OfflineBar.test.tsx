import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "~/core/i18n/app";
import { OfflineBar } from "./OfflineBar";

afterEach(() => vi.restoreAllMocks());

describe("OfflineBar (O.39)", () => {
  it("shows only without a connection, under the top bar of 56, in the primary text", () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const { container } = render(<OfflineBar />);
    expect(container.querySelector("[data-offline]")).toBeNull();
    online.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    const bar = screen.getByRole("status");
    expect(bar.className).toContain("top-14");
    expect(bar.className).toContain("text-text-primary");
    expect(bar.className).not.toMatch(/(^| )text-text( |$)/);
  });
});
