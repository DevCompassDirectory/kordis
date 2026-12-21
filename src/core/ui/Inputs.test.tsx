// The fields of step 1.1: a day, an amount in cents, a number and a file (COMPONENTS 2, ARCHITECTUUR 3.56).
import { fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { AmountInput, formatCents, parseCents } from "./AmountInput";
import { DateInput } from "./DateInput";
import { Field } from "./Field";
import { FileDropzone } from "./FileDropzone";
import { NumberInput, parseNumber } from "./NumberInput";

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
        <NumberInput name="h" value={8} onChange={() => undefined} suffix="uur" />
      </Field>,
    );
    expect(screen.getByLabelText("Uren").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("uur")).toBeTruthy();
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
    const file = (type: string, size: number) => new File(["x".repeat(size)], "eigen-naam.pdf", { type });
    fireEvent.change(input, { target: { files: [file("image/gif", 3)] } });
    fireEvent.change(input, { target: { files: [file("application/pdf", 11)] } });
    fireEvent.change(input, { target: { files: [file("application/pdf", 5)] } });
    expect(seen).toEqual(["type", "size", "ok 5"]);
  });
});
