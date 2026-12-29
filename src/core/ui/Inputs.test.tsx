// The fields of step 1.1: a day, an amount in cents, a number and a file (COMPONENTS 2, ARCHITECTUUR 3.56).
import { fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { AmountInput, formatCents, parseCents } from "./AmountInput";
import { DateInput } from "./DateInput";
import { Field } from "./Field";
import { FileDropzone } from "./FileDropzone";
import { Checkbox } from "./Checkbox";
import { NumberInput, commitPause, parseNumber, stepNumber } from "./NumberInput";
import { Select } from "./Select";

describe("parseCents and formatCents", () => {
  it.each([
    ["12", 1200],
    ["12,5", 1250],
    ["12,50", 1250],
    ["12.50", 1250],
    ["1.250,00", 125000],
    ["€ 7,05", 705],
    ["", null],
    ["12,505", null],
    ["-3", null],
    ["twaalf", null],
  ])("%s is %s cents", (typed, cents) => expect(parseCents(typed)).toBe(cents));

  it("shows cents with a comma and two decimals", () => {
    expect(formatCents(125000)).toBe("1250,00");
    expect(formatCents(705)).toBe("7,05");
    expect(formatCents(null)).toBe("");
  });
});

describe("parseNumber", () => {
  it("takes whole numbers, and a comma only when the step allows it", () => {
    expect(parseNumber("8")).toBe(8);
    expect(parseNumber("2,5")).toBeNull();
    expect(parseNumber("2,5", 0.5)).toBe(2.5);
    expect(parseNumber("")).toBeNull();
  });
});

function Amount() {
  const [cents, setCents] = useState<number | null>(null);
  return (
    <>
      <Field label="Dagprijs">
        <AmountInput name="amount" value={cents} onChange={setCents} />
      </Field>
      <output>{cents === null ? "leeg" : cents}</output>
    </>
  );
}

describe("stepNumber", () => {
  it("steps within min and max, starts from min when empty, and keeps a decimal step tidy", () => {
    expect(stepNumber(4, 1, { min: 1, max: 5 })).toBe(5);
    expect(stepNumber(5, 1, { min: 1, max: 5 })).toBe(5);
    expect(stepNumber(1, -1, { min: 1 })).toBe(1);
    expect(stepNumber(null, 1, { min: 1 })).toBe(1);
    expect(stepNumber(null, -1, {})).toBe(0);
    expect(stepNumber(0.2, 1, { step: 0.1 })).toBe(0.3);
  });
});

describe("the fields", () => {
  it("AmountInput hands on cents and tidies up when left", async () => {
    const { user } = renderUi(<Amount />);
    const field = screen.getByLabelText("Dagprijs") as HTMLInputElement;
    await user.type(field, "1250,5");
    expect(screen.getByText("125050")).toBeTruthy();
    await user.tab();
    expect(field.value).toBe("1250,50");
    expect(field.getAttribute("inputmode")).toBe("decimal");
  });

  it("DateInput hands on a day without a time, and null when emptied", () => {
    const days: Array<string | null> = [];
    renderUi(
      <Field label="Geldig tot">
        <DateInput name="d" value="2027-06-12" onChange={(d) => days.push(d)} />
      </Field>,
    );
    const field = screen.getByLabelText("Geldig tot");
    fireEvent.change(field, { target: { value: "2027-07-01" } });
    fireEvent.change(field, { target: { value: "" } });
    expect(days).toEqual(["2027-07-01", null]);
  });

  it("NumberInput shows its suffix and reads its error from the Field", () => {
    renderUi(
      <Field label="Uren" error="Vul een heel getal in.">
        <NumberInput
          name="h"
          value={8}
          onChange={() => undefined}
          suffix="uur"
        />
      </Field>,
    );
    expect(screen.getByLabelText("Uren").getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(screen.getByText("uur")).toBeTruthy();
  });

  it("NumberInput: arrow up and down change the number by a step, within min and max", async () => {
    const seen: Array<number | null> = [];
    function Count() {
      const [value, setValue] = useState<number | null>(1);
      return (
        <Field label="Aantal">
          <NumberInput
            name="n"
            value={value}
            min={1}
            max={3}
            onChange={(v) => {
              seen.push(v);
              setValue(v);
            }}
          />
        </Field>
      );
    }
    const { user } = renderUi(<Count />);
    const field = screen.getByLabelText("Aantal") as HTMLInputElement;
    await user.click(field);
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(field.value).toBe("3");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(field.value).toBe("1");
    expect(seen).toEqual([2, 3, 3, 2, 1, 1]);
  });

  it("NumberInput: the arrows beside the number do the same with a click, and stop at min and max", async () => {
    function Count() {
      const [value, setValue] = useState<number | null>(2);
      return (
        <Field label="Aantal">
          <NumberInput name="n" value={value} min={1} max={3} onChange={setValue} />
        </Field>
      );
    }
    const { user } = renderUi(<Count />);
    const field = screen.getByLabelText("Aantal") as HTMLInputElement;
    const up = screen.getByRole("button", { name: "Een meer" });
    const down = screen.getByRole("button", { name: "Een minder" });
    await user.click(up);
    expect(field.value).toBe("3");
    expect((up as HTMLButtonElement).disabled).toBe(true);
    await user.click(down);
    await user.click(down);
    expect(field.value).toBe("1");
    expect((down as HTMLButtonElement).disabled).toBe(true);
  });

  it("FileDropzone refuses another type or a file that is too big, and hands on a good one", () => {
    const seen: string[] = [];
    renderUi(
      <FileDropzone
        chooseLabel="Kies"
        dropLabel="Sleep"
        formatsLabel="Pdf"
        accept={["application/pdf"]}
        maxBytes={10}
        onSelect={(file) => seen.push(`ok ${file.size}`)}
        onReject={(reason) => seen.push(reason)}
      />,
    );
    const input = screen.getByLabelText("Kies");
    const file = (type: string, size: number) =>
      new File(["x".repeat(size)], "eigen-naam.pdf", { type });
    fireEvent.change(input, { target: { files: [file("image/gif", 3)] } });
    fireEvent.change(input, {
      target: { files: [file("application/pdf", 11)] },
    });
    fireEvent.change(input, {
      target: { files: [file("application/pdf", 5)] },
    });
    expect(seen).toEqual(["type", "size", "ok 5"]);
  });
});

describe("NumberInput look stepper (O.7)", () => {
  function Stepper({ start, onCommit }: { start: number | null; onCommit?: (v: number | null) => void }) {
    const [value, setValue] = useState<number | null>(start);
    return (
      <Field label="Per shift">
        <NumberInput name="per" value={value} onChange={setValue} min={1} max={4} look="stepper" onCommit={onCommit} />
      </Field>
    );
  }

  it("keeps empty as null: minus is off, plus gives the minimum", () => {
    renderUi(<Stepper start={null} />);
    const box = screen.getByRole("textbox", { name: "Per shift" }) as HTMLInputElement;
    expect(box.value).toBe("");
    expect((screen.getByRole("button", { name: "Een minder" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Een meer" }));
    expect(box.value).toBe("1");
  });

  it("turns minus off at min and plus off at max, and arrow up counts", () => {
    renderUi(<Stepper start={1} />);
    const box = screen.getByRole("textbox", { name: "Per shift" }) as HTMLInputElement;
    expect((screen.getByRole("button", { name: "Een minder" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(box, { key: "ArrowUp" });
    fireEvent.keyDown(box, { key: "ArrowUp" });
    fireEvent.keyDown(box, { key: "ArrowUp" });
    expect(box.value).toBe("4");
    expect((screen.getByRole("button", { name: "Een meer" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("reports three quick clicks as one commit, after the pause", () => {
    vi.useFakeTimers();
    const commits: Array<number | null> = [];
    renderUi(<Stepper start={1} onCommit={(v) => commits.push(v)} />);
    const more = screen.getByRole("button", { name: "Een meer" });
    fireEvent.click(more);
    fireEvent.click(more);
    fireEvent.click(more);
    expect(commits).toEqual([]);
    vi.advanceTimersByTime(commitPause);
    expect(commits).toEqual([4]);
    vi.useRealTimers();
  });
});

describe("Checkbox indeterminate (O.7)", () => {
  it("shows a half tick and says mixed", () => {
    renderUi(
      <Checkbox name="group" checked={false} onChange={() => undefined} indeterminate>
        In een groep zetten
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox", { name: "In een groep zetten" }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box.getAttribute("aria-checked")).toBe("mixed");
  });
});

describe("Field in the style of E (O.7)", () => {
  it("links the label, says optioneel, shows the tip outside the label, and links the error", () => {
    renderUi(
      <Field label="Omschrijving" optional tip={<button type="button">?</button>} error="Vul dit in.">
        <input />
      </Field>,
    );
    const label = screen.getByText("Omschrijving").closest("label")!;
    expect(label.textContent).toContain("(optioneel)");
    expect(label.querySelector("button")).toBeNull();
    expect(screen.getByRole("button", { name: "?" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Vul dit in.");
  });
});

describe("Select as a button with a menu (O.8)", () => {
  const options = [
    { value: "a", label: "Alle" },
    { value: "w", label: "Komende 6 weken" },
    { value: "m", label: "Deze maand" },
  ];
  function Choice({ onChange = () => {}, size }: { onChange?: (v: string) => void; size?: "md" | "sm" }) {
    const [value, setValue] = useState<string | null>("a");
    return (
      <Field label="Periode">
        <Select name="period" value={value} size={size} options={options} onChange={(next) => { onChange(next); setValue(next); }} />
      </Field>
    );
  }

  it("is a combobox with the choice and no native select; the hidden input holds the value", () => {
    const { container } = renderUi(<Choice />);
    const button = screen.getByRole("combobox", { name: "Periode" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.textContent).toBe("Alle");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector("select")).toBeNull();
    expect(container.querySelector("input[type=hidden][name=period]")).toHaveAttribute("value", "a");
    expect(button.className).toContain("h-9");
  });

  it("opens on a click with the choice marked, and a click on an option gives it once", async () => {
    const onChange = vi.fn();
    const { user, container } = renderUi(<Choice onChange={onChange} />);
    const button = screen.getByRole("combobox", { name: "Periode" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: "Alle" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Deze maand" })).toHaveAttribute("aria-selected", "false");
    await user.click(screen.getByRole("option", { name: "Deze maand" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("m");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(button).toHaveFocus();
    expect(container.querySelector("input[type=hidden]")).toHaveAttribute("value", "m");
  });

  it("the same option again gives nothing; End and Home move; Space chooses", async () => {
    const onChange = vi.fn();
    const { user } = renderUi(<Choice onChange={onChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Alle" }));
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard(" {End}");
    const button = screen.getByRole("combobox");
    expect(button.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Deze maand" }).id);
    await user.keyboard("{Home} ");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("sm has the look of a small button; locked is a disabled button that does not open", async () => {
    const { user } = renderUi(<Choice size="sm" />);
    expect(screen.getByRole("combobox").className).toContain("h-[30px]");
    renderUi(
      <Field label="Uit" locked="Vast na het versturen">
        <Select name="off" value="a" options={options} onChange={() => {}} />
      </Field>,
    );
    const off = screen.getByRole("combobox", { name: "Uit" });
    expect(off).toBeDisabled();
    await user.click(off);
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
