import { screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { source } from "~/core/patterns/fixtures.test-data";
import { renderUi } from "~/test/render";
import { QuestionCard } from "./QuestionCard";

const options = [
  { value: "a", label: "Alleen ingehuurde specialisten doen dit werk" },
  { value: "b", label: "Er zijn eigen mensen met een vergelijkbare taak" },
  { value: "c", label: "Hetzelfde werk als eigen mensen" },
];

function Question({ noteRequired = false }: { noteRequired?: boolean }) {
  const [value, setValue] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return (
    <QuestionCard
      number={4}
      total={13}
      viewpointName="Inbedding"
      question="Doet de opdrachtnemer hetzelfde werk als mensen in loondienst bij jou?"
      options={options}
      value={value}
      onChange={setValue}
      note={note}
      onNoteChange={setNote}
      noteRequired={noteRequired}
      hints={["Eigen technici doen de basisopbouw."]}
      source={source}
    />
  );
}

describe("QuestionCard", () => {
  it("shows the three options with no difference in form or colour, and none chosen", () => {
    renderUi(<Question />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).not.toBeChecked();
    const labels = radios.map((radio) => radio.closest("label")!);
    const classes = new Set(labels.map((label) => label.className));
    expect(classes.size).toBe(1);
    for (const label of labels) {
      expect(label.className).not.toMatch(/outcome|alert|danger/);
      expect(label.querySelectorAll("svg, [data-direction]")).toHaveLength(0);
    }
  });

  it("names the group with the question, and the arrow keys move between the options", async () => {
    const { user } = renderUi(<Question />);
    const group = screen.getByRole("radiogroup", {
      name: /hetzelfde werk als mensen in loondienst/,
    });
    expect(group).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: options[0]!.label }));
    await user.keyboard("{ArrowDown}");
    expect(
      screen.getByRole("radio", { name: options[1]!.label }),
    ).toBeChecked();
  });

  it("has the progress, the viewpoint, the help about practice and the source", () => {
    renderUi(<Question />);
    expect(screen.getByText("Vraag 4 van 13")).toBeInTheDocument();
    expect(screen.getByText("Gezichtspunt: Inbedding")).toBeInTheDocument();
    expect(
      screen.getByText(/Niet hoe het op papier staat/),
    ).toBeInTheDocument();
    expect(screen.getByText(/versie 2026.1/)).toBeInTheDocument();
  });

  it("marks the note optional, unless the answer differs from the role", () => {
    const { unmount } = renderUi(<Question />);
    expect(screen.getByText("Toelichting")).toHaveTextContent("(optioneel)");
    unmount();
    renderUi(<Question noteRequired />);
    expect(screen.getByText("Toelichting")).not.toHaveTextContent("optioneel");
    expect(
      screen.getByText(/Leg uit waarom het voor deze persoon anders is/),
    ).toBeInTheDocument();
  });
});
