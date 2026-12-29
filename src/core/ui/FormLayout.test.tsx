// The layout of the fields (rule 12 of the redesign): a Field fills its cell, a button can stand on the line
// of the field, a label can be for a screen reader only, a suffix never covers the number, and a Select never
// looks locked when it is not.
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { Button } from "./Button";
import { ChoiceGroup } from "./ChoiceGroup";
import { DateInput } from "./DateInput";
import { Field } from "./Field";
import { inputClass } from "./inputStyle";
import { NumberInput } from "./NumberInput";
import { Select } from "./Select";
import { Switch } from "./Switch";
import { TextInput } from "./TextInput";

const noop = () => undefined;

describe("inputClass", () => {
  it("gives the read-only look only to an input and a textarea, never to a select", () => {
    const classes = inputClass.split(" ");
    expect(classes.some((name) => name.startsWith("read-only:"))).toBe(false);
    expect(classes).toContain(
      "[&:is(input,textarea):read-only]:bg-surface-sunken",
    );
    renderUi(
      <Field label="Werkland">
        <Select
          name="country"
          value="NL"
          onChange={noop}
          options={[{ value: "NL", label: "Nederland" }]}
        />
      </Field>,
    );
    const select = screen.getByLabelText("Werkland");
    expect(select).not.toBeDisabled();
    expect(select.className).not.toMatch(/(^|\s)read-only:/);
  });

  it("a locked Select is disabled, so it still looks locked", () => {
    renderUi(
      <Field label="Werkland" locked="Vastgelegd bij het ondertekenen.">
        <Select
          name="country"
          value="NL"
          onChange={noop}
          options={[{ value: "NL", label: "Nederland" }]}
        />
      </Field>,
    );
    expect(screen.getByLabelText("Werkland")).toBeDisabled();
  });
});

describe("Field", () => {
  it("fills its cell: no fixed width", () => {
    const { container } = renderUi(
      <Field label="Naam">
        <TextInput name="name" value="" onChange={noop} />
      </Field>,
    );
    expect((container.firstElementChild as HTMLElement).className).not.toMatch(
      /max-w-/,
    );
  });

  it("action: the button stands on the line of the field, the hint and the error under the whole row", () => {
    const { container } = renderUi(
      <Field
        label="Adres"
        hint="Plak dit in je agenda."
        error="Maak eerst een adres."
        action={<Button size="lg">Kopieer</Button>}
      >
        <TextInput name="url" value="" onChange={noop} />
      </Field>,
    );
    const row = container.querySelector("[data-field-row]")!;
    const input = screen.getByLabelText("Adres");
    const button = screen.getByRole("button", { name: "Kopieer" });
    expect(row.contains(input)).toBe(true);
    expect(row.contains(button)).toBe(true);
    expect(button.className).toContain("h-10");
    const hint = screen.getByText("Plak dit in je agenda.");
    const error = screen.getByRole("alert");
    expect(row.contains(hint)).toBe(false);
    expect(row.contains(error)).toBe(false);
    expect(row.compareDocumentPosition(hint)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(input).toHaveAccessibleDescription(
      "Maak eerst een adres. Plak dit in je agenda.",
    );
  });

  it("hideLabel: the label is for a screen reader only, and still names the field", () => {
    renderUi(
      <Field label="Betaaltermijn" optional hideLabel>
        <NumberInput name="days" value={null} onChange={noop} />
      </Field>,
    );
    const input = screen.getByLabelText("Betaaltermijn (optioneel)");
    const label = document.querySelector(`label[for="${input.id}"]`)!;
    expect(label.className).toContain("sr-only");
  });
});

describe("DateInput and NumberInput", () => {
  it("fill their cell", () => {
    renderUi(
      <>
        <Field label="Van">
          <DateInput name="from" value={null} onChange={noop} />
        </Field>
        <Field label="Aantal">
          <NumberInput name="count" value={1} onChange={noop} />
        </Field>
      </>,
    );
    const date = screen.getByLabelText("Van");
    const number = screen.getByLabelText("Aantal");
    expect(date.className).toContain("w-full");
    expect(date.className).not.toMatch(/max-w-/);
    expect(number.className).toContain("w-full");
    expect(number.parentElement!.className).not.toMatch(/max-w-/);
  });

  it("a short suffix stands in the field; a long one beside a narrow field, never over the number", () => {
    renderUi(
      <>
        <Field label="Toeslag">
          <NumberInput name="pct" value={150} onChange={noop} suffix="%" />
        </Field>
        <Field label="Daarna reken ik">
          <NumberInput
            name="paid"
            value={50}
            onChange={noop}
            suffix="procent van de prijs per uur"
          />
        </Field>
      </>,
    );
    const short = screen.getByText("%");
    expect(short.className).toContain("absolute");
    // Room for the suffix and the arrows beside it.
    expect(screen.getByLabelText("Toeslag").className).toContain("pr-[76px]");

    const long = screen.getByText("procent van de prijs per uur");
    const paid = screen.getByLabelText("Daarna reken ik");
    expect(long.className).not.toContain("absolute");
    expect(paid.parentElement!.className).toContain("w-24");
    expect(paid.className).toContain("pr-9");
    expect(paid.parentElement!.nextElementSibling).toBe(long);
    expect(paid).toHaveAccessibleDescription("procent van de prijs per uur");
  });
});

describe("Switch", () => {
  it("hideLabel: no visible label, still named for a screen reader", () => {
    renderUi(
      <Switch
        name="mail"
        checked={false}
        onChange={noop}
        label="Mail bij een melding"
        hideLabel
      />,
    );
    const toggle = screen.getByRole("switch", { name: "Mail bij een melding" });
    expect(toggle).toBeTruthy();
    expect(screen.getByText("Mail bij een melding").className).toContain(
      "sr-only",
    );
  });
});

describe("ChoiceGroup", () => {
  it("columns 2: the list stands in two columns from sm on", () => {
    renderUi(
      <ChoiceGroup
        name="lodging"
        value="none"
        onChange={noop}
        labelledBy="x"
        columns={2}
        options={[
          { value: "none", label: "Geen" },
          { value: "hotel", label: "Hotel" },
          { value: "home", label: "Vakantiehuis" },
          { value: "other", label: "Anders" },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup").className).toContain(
      "sm:grid-cols-2",
    );
  });

  it("row: keeps its own width and does not stretch over the form", () => {
    renderUi(
      <ChoiceGroup
        name="unit"
        value="hour"
        onChange={noop}
        labelledBy="x"
        layout="row"
        options={[
          { value: "hour", label: "per uur" },
          { value: "day", label: "per dag" },
        ]}
      />,
    );
    const group = screen.getByRole("radiogroup");
    expect(group.className).toContain("inline-flex");
    expect(group.className).toContain("self-start");
    expect(screen.getByRole("radio", { name: "per uur" })).toBeChecked();
  });
});

describe("FormLayout (O.7)", () => {
  it("is at most 760 wide, in two columns from sm on, with a wide field over both", async () => {
    const { FormLayout, FormWide } = await import("./FormLayout");
    const { container } = renderUi(
      <FormLayout columns={2}>
        <Field label="Van"><TextInput name="van" value="" onChange={noop} /></Field>
        <FormWide><Field label="Omschrijving"><TextInput name="o" value="" onChange={noop} /></Field></FormWide>
      </FormLayout>,
    );
    const grid = container.querySelector("[data-form-layout]")!;
    expect(grid.className).toContain("max-w-[760px]");
    expect(grid.className).toContain("sm:grid-cols-2");
    expect(screen.getByLabelText("Omschrijving").closest(".sm\\:col-span-2")).toBeTruthy();
  });
});
