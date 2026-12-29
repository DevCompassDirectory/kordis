// Choosing in a Select in a test (O.8): the Select is a button with a menu, no longer a native select.
import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

/** Opens the Select and clicks the option with this label. */
export async function pickOption(user: Pick<UserEvent, "click">, select: HTMLElement, label: string | RegExp): Promise<void> {
  await user.click(select);
  const list = screen.getByRole("listbox");
  await user.click(within(list).getByRole("option", { name: label }));
}

/** The label of the chosen option of a Select, as the button shows it. */
export function chosenOption(select: HTMLElement): string {
  return select.textContent ?? "";
}

/** The labels of all options of a Select, in order: opens the menu, reads it and closes it with a second click. */
export async function optionLabels(user: Pick<UserEvent, "click">, select: HTMLElement): Promise<string[]> {
  await user.click(select);
  const labels = within(screen.getByRole("listbox"))
    .getAllByRole("option")
    .map((option) => option.textContent ?? "");
  await user.click(select);
  return labels;
}
