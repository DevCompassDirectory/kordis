// MultiPicker (O.49b): choosing with the keys, taking away with Backspace and with the cross.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Field, MultiPicker } from "~/core/ui";

const options = [
  { value: "a", label: "Anna Bakker", note: "vrij op 1 van 1" },
  { value: "t", label: "Tom Smit" },
  { value: "r", label: "Ruben Kok" },
];

function open(start: string[] = []) {
  const changes = vi.fn();
  function Box() {
    const [value, setValue] = useState(start);
    return (
      <Field label="Namen">
        <MultiPicker name="n" value={value} onChange={(v) => { changes(v); setValue(v); }} options={options} noneText="Niemand" allText="Iedereen al" />
      </Field>
    );
  }
  render(<Box />);
  return { changes, user: userEvent.setup(), field: screen.getByRole("combobox", { name: "Namen" }) };
}

it("finds on the beginning of any word, moves with the arrows and chooses with Enter", async () => {
  const { changes, user, field } = open();
  await user.type(field, "smi");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.keyboard("{Enter}");
  expect(changes).toHaveBeenLastCalledWith(["t"]);
  await user.keyboard("{ArrowDown}{Enter}");
  expect(changes).toHaveBeenLastCalledWith(["t", "r"]);
  await user.type(field, "zzz");
  expect(screen.getByText("Niemand")).toBeInTheDocument();
});

it("Backspace in an empty field takes the last one away, the cross takes that one, Escape closes the list", async () => {
  const { changes, user, field } = open(["a", "t", "r"]);
  await user.click(field);
  expect(screen.getByText("Iedereen al")).toBeInTheDocument();
  await user.keyboard("{Backspace}");
  expect(changes).toHaveBeenLastCalledWith(["a", "t"]);
  await user.click(screen.getByRole("button", { name: "Anna Bakker weghalen" }));
  expect(changes).toHaveBeenLastCalledWith(["t"]);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("listbox")).toBeNull();
});
