import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { SignOffDialog } from "./SignOffDialog";

const shift = {
  id: "a1",
  line: { day: "2027-03-03", startsAt: "2027-03-03T07:00:00Z", endsAt: "2027-03-03T16:00:00Z", name: "Opbouw" },
};
const confirmButton = () => screen.getAllByRole("button", { name: "Afmelden" }).at(-1)!;

describe("SignOffDialog with Iemand voordragen (R.3, 3.139)", () => {
  it("signs off without a proposal when he keeps Niemand", async () => {
    const onConfirm = vi.fn(async () => true);
    renderUi(<SignOffDialog open onClose={() => {}} shifts={[shift]} canPropose onConfirm={onConfirm} />);
    expect(screen.getByText("Wil je iemand voordragen die je plek overneemt?")).toBeInTheDocument();
    expect(screen.queryByLabelText("E-mailadres")).toBeNull();
    fireEvent.click(confirmButton());
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(["a1"], undefined));
  });

  it("sends a name and an address, the address in small letters", async () => {
    const onConfirm = vi.fn(async () => true);
    renderUi(<SignOffDialog open onClose={() => {}} shifts={[shift]} canPropose onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("radio", { name: "Iemand voordragen" }));
    fireEvent.change(screen.getByLabelText("Naam"), { target: { value: " Vera Vervanger " } });
    fireEvent.change(screen.getByLabelText("E-mailadres"), { target: { value: "Vera@Test.nl" } });
    fireEvent.click(confirmButton());
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(["a1"], { name: "Vera Vervanger", email: "vera@test.nl" }));
  });

  it("asks for a name and a valid address before it calls", async () => {
    const onConfirm = vi.fn(async () => true);
    renderUi(<SignOffDialog open onClose={() => {}} shifts={[shift]} canPropose onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("radio", { name: "Iemand voordragen" }));
    fireEvent.change(screen.getByLabelText("E-mailadres"), { target: { value: "geen adres" } });
    fireEvent.click(confirmButton());
    expect(await screen.findByText("Vul een naam in.")).toBeInTheDocument();
    expect(screen.getByText("Vul een e-mailadres in, zoals naam@bedrijf.nl.")).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("shows why the database refused, and stays open", async () => {
    for (const [refusal, words] of [["self", "Je kan jezelf niet voordragen."], ["taken", "Deze persoon staat al op deze shifts."]] as const) {
      const onClose = vi.fn();
      const view = renderUi(<SignOffDialog open onClose={onClose} shifts={[shift]} canPropose onConfirm={async () => refusal} />);
      fireEvent.click(screen.getByRole("radio", { name: "Iemand voordragen" }));
      fireEvent.change(screen.getByLabelText("Naam"), { target: { value: "Vera" } });
      fireEvent.change(screen.getByLabelText("E-mailadres"), { target: { value: "vera@test.nl" } });
      fireEvent.click(confirmButton());
      expect((await screen.findByRole("alert")).textContent).toContain(words);
      expect(onClose).not.toHaveBeenCalled();
      view.unmount();
    }
  });

  it("an employee or a crew member signs off without the question", () => {
    renderUi(<SignOffDialog open onClose={() => {}} shifts={[shift]} onConfirm={async () => true} />);
    expect(screen.queryByText("Wil je iemand voordragen die je plek overneemt?")).toBeNull();
  });
});
