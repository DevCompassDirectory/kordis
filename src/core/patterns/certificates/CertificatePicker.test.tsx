// CertificatePicker (COMPONENTS 4.14): the kinds per group, Anders with a name, and the note on the law.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import {
  CertificatePicker,
  type CertificatePickerType,
  type CertificatePickerValue,
} from "~/core/patterns";

const types: CertificatePickerType[] = [
  {
    key: "vca_basic",
    name: "VCA Basis",
    group: "safety",
    legalNote: null,
    legalSourceUrl: null,
  },
  {
    key: "forklift",
    name: "Heftruck",
    group: "equipment",
    legalNote: "De bestuurder moet deskundig zijn.",
    legalSourceUrl: "https://wetten.overheid.nl/x",
  },
  {
    key: "other",
    name: "Anders",
    group: "other",
    legalNote: null,
    legalSourceUrl: null,
  },
];

function Picker({ seen }: { seen: CertificatePickerValue[][] }) {
  const [value, setValue] = useState<CertificatePickerValue[]>([]);
  return (
    <CertificatePicker
      name="c"
      types={types}
      value={value}
      onChange={(next) => {
        seen.push(next);
        setValue(next);
      }}
    />
  );
}

describe("CertificatePicker", () => {
  it("groups the kinds, shows the note on the law with its source, and adds Anders with a name once", async () => {
    const seen: CertificatePickerValue[][] = [];
    render(<Picker seen={seen} />);
    expect(screen.getByRole("group", { name: "Veiligheid" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Materieel" })).toBeTruthy();
    expect(
      screen.getByText(
        /Wat de wet hierover zegt: De bestuurder moet deskundig zijn/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Bekijk de bron" }).getAttribute("href"),
    ).toBe("https://wetten.overheid.nl/x");
    await userEvent.click(screen.getByRole("checkbox", { name: "VCA Basis" }));
    expect(
      (screen.getByRole("button", { name: "Anders" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    await userEvent.type(
      screen.getByLabelText("Naam van het certificaat"),
      " Eigen pas ",
    );
    await userEvent.click(screen.getByRole("button", { name: "Anders" }));
    await userEvent.type(
      screen.getByLabelText("Naam van het certificaat"),
      "eigen pas",
    );
    await userEvent.click(screen.getByRole("button", { name: "Anders" }));
    expect(seen.at(-1)).toEqual([
      { typeKey: "vca_basic", customName: null },
      { typeKey: "other", customName: "Eigen pas" },
    ]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Eigen pas" }));
    expect(seen.at(-1)).toEqual([{ typeKey: "vca_basic", customName: null }]);
  });
});
