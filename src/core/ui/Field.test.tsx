import { screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { hasFocusRing, renderUi } from "~/test/render";
import { Checkbox } from "./Checkbox";
import { ChoiceGroup } from "./ChoiceGroup";
import { Field } from "./Field";
import { Select } from "./Select";
import { Textarea } from "./Textarea";
import { TextInput } from "./TextInput";

function Name(props: {
  error?: string;
  hint?: string;
  locked?: string;
  optional?: boolean;
}) {
  const [value, setValue] = useState("");
  return (
    <Field label="Naam" {...props}>
      <TextInput name="name" value={value} onChange={setValue} />
    </Field>
  );
}

describe("Field with TextInput", () => {
  it("has a real label, is reached with Tab, has the focus ring and takes typing", async () => {
    const { user } = renderUi(<Name />);
    await user.tab();
    const input = screen.getByLabelText("Naam");
    expect(input).toHaveFocus();
    expect(hasFocusRing(input)).toBe(true);
    await user.keyboard("Mark");
    expect(input).toHaveValue("Mark");
  });

  it("has no placeholder", () => {
    renderUi(<Name hint="Zoals op je paspoort." />);
    expect(screen.getByLabelText("Naam")).not.toHaveAttribute("placeholder");
  });

  it("links the error and the hint with aria-describedby, and announces the error", () => {
    renderUi(<Name error="Vul dit in." hint="Zoals op je paspoort." />);
    const input = screen.getByLabelText("Naam");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Vul dit in. Zoals op je paspoort.",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Vul dit in.");
  });

  it("marks optional with the word, without a dash or an asterisk", () => {
    renderUi(<Name optional />);
    const label = screen.getByText("Naam", { exact: false });
    expect(label).toHaveTextContent("Naam (optioneel)");
    expect(label.textContent).not.toMatch(/[—–*]/);
  });

  it("locked: says why, and the value cannot be changed", async () => {
    const { user } = renderUi(
      <Name locked="Vastgelegd bij het ondertekenen." />,
    );
    const input = screen.getByLabelText("Naam");
    expect(input).toHaveAttribute("readonly");
    expect(input).toHaveAccessibleDescription(
      "Vastgelegd bij het ondertekenen.",
    );
    await user.click(input);
    await user.keyboard("x");
    expect(input).toHaveValue("");
  });
});

describe("Textarea", () => {
  it("is reached with Tab and takes typing", async () => {
    function Note() {
      const [value, setValue] = useState("");
      return (
        <Field label="Toelichting">
          <Textarea name="note" value={value} onChange={setValue} />
        </Field>
      );
    }
    const { user } = renderUi(<Note />);
    await user.tab();
    const textarea = screen.getByLabelText("Toelichting");
    expect(textarea).toHaveFocus();
    expect(hasFocusRing(textarea)).toBe(true);
    await user.keyboard("Twee regels");
    expect(textarea).toHaveValue("Twee regels");
  });
});

describe("Select", () => {
  it("is reached with Tab, chooses with the keyboard, and groups options", async () => {
    let chosen: string | null = null;
    function Role() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <Field label="Functie">
          <Select
            name="role"
            value={value}
            onChange={(next) => {
              chosen = next;
              setValue(next);
            }}
            options={[
              { value: "light", label: "Lichttechnicus", group: "Techniek" },
              { value: "sound", label: "Geluidstechnicus", group: "Techniek" },
              { value: "rigger", label: "Rigger" },
            ]}
          />
        </Field>
      );
    }
    const { user, container } = renderUi(<Role />);
    await user.tab();
    const select = screen.getByLabelText("Functie");
    expect(select).toHaveFocus();
    expect(hasFocusRing(select)).toBe(true);
    // Arrow down opens on the first option, a second goes to the next, Enter chooses it.
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(chosen).toBe("sound");
    expect(select).toHaveFocus();
    expect(select.textContent).toBe("Geluidstechnicus");
    expect(container.querySelector("input[type=hidden]")).toHaveAttribute("value", "sound");
    // Open again: the choice is marked, the group has its name, a letter jumps, Escape closes with the focus kept.
    await user.keyboard("{Enter}");
    expect(screen.getByRole("option", { name: "Geluidstechnicus" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("group", { name: "Techniek" })).toBeTruthy();
    await user.keyboard("r");
    expect(select.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Rigger" }).id);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(select).toHaveFocus();
    expect(chosen).toBe("sound");
  });
});

describe("Checkbox", () => {
  it("is reached with Tab and toggles with Space", async () => {
    function Remind() {
      const [checked, setChecked] = useState(false);
      return (
        <Checkbox name="remind" checked={checked} onChange={setChecked}>
          Stuur een herinnering
        </Checkbox>
      );
    }
    const { user } = renderUi(<Remind />);
    await user.tab();
    const box = screen.getByRole("checkbox", { name: "Stuur een herinnering" });
    expect(box).toHaveFocus();
    expect(hasFocusRing(box)).toBe(true);
    await user.keyboard(" ");
    expect(box).toBeChecked();
  });
});

describe("ChoiceGroup", () => {
  it("is one group named by its Field, reached with Tab, and chooses with Space and the arrows", async () => {
    function Way() {
      const [value, setValue] = useState<"own" | "instructed" | null>(null);
      return (
        <Field label="Hoe wordt de opdracht uitgevoerd?">
          <ChoiceGroup
            name="way"
            value={value}
            onChange={setValue}
            options={[
              {
                value: "own",
                label: "Zelfstandig",
                description: "Met een eigen werkwijze",
              },
              { value: "instructed", label: "Volgens instructies" },
            ]}
          />
        </Field>
      );
    }
    const { user } = renderUi(<Way />);
    expect(
      screen.getByRole("radiogroup", {
        name: "Hoe wordt de opdracht uitgevoerd?",
      }),
    ).toBeInTheDocument();
    await user.tab();
    const own = screen.getByRole("radio", { name: /Zelfstandig/ });
    expect(own).toHaveFocus();
    expect(own).toHaveAccessibleDescription("Met een eigen werkwijze");
    expect(hasFocusRing(own.closest("label")!)).toBe(true);
    await user.keyboard(" ");
    expect(own).toBeChecked();
    await user.keyboard("{ArrowDown}");
    expect(
      screen.getByRole("radio", { name: "Volgens instructies" }),
    ).toBeChecked();
  });
});
