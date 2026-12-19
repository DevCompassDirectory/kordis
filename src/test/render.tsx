// Rendering for component tests: inside a router, because a primitive may render a Link.
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";

export function renderUi(ui: ReactElement) {
  const user = userEvent.setup();
  return { user, ...render(<MemoryRouter>{ui}</MemoryRouter>) };
}

/** The one focus class of core/ui/focus.ts is on this element. */
export function hasFocusRing(element: Element): boolean {
  return element.className.includes("focus-visible:outline-focus-ring") ||
    element.className.includes("has-[:focus-visible]:outline-focus-ring");
}
