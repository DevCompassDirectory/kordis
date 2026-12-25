import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { StatusChip } from "~/core/patterns";
import { CertificateFlag } from "./CertificateFlag";
import { ClashMark, type ClashMarkProps } from "./ClashMark";
import { DayGrid } from "./DayGrid";
import { ShiftAvailability } from "./ShiftAvailability";
import { WaitingList } from "./WaitingList";
import { RoleLabels } from "./RoleLabels";
import { RolePicker } from "./RolePicker";
import { ShiftLine, type ShiftLineProps, shiftDayOf } from "./ShiftLine";

describe("ShiftLine", () => {
  it("shows the day, the name, the times and the role", () => {
    renderUi(<ShiftLine day="2027-03-03" startsAt="2027-03-03T07:00:00Z" endsAt="2027-03-03T16:00:00Z" name="Opbouw" roleName="stagehand" />);
    expect(screen.getByText("wo 3 mrt")).toBeInTheDocument();
    expect(screen.getByText("Opbouw, 08:00 tot 17:00")).toBeInTheDocument();
    expect(screen.getByText("als stagehand")).toBeInTheDocument();
  });

  it("says the next day for a shift past midnight, and keeps it on the day it starts", () => {
    renderUi(<ShiftLine day="2027-03-03" startsAt="2027-03-03T21:00:00Z" endsAt="2027-03-04T03:00:00Z" name="Afbouw" />);
    expect(screen.getByText("Afbouw, 22:00 tot 04:00 de volgende dag")).toBeInTheDocument();
    expect(shiftDayOf("2027-03-03T23:30:00Z")).toBe("2027-03-04");
  });

  it("shows the state only for whoever stands on it, with the day it lapsed", () => {
    renderUi(<ShiftLine day="2027-03-03" startsAt="2027-03-03T07:00:00Z" endsAt="2027-03-03T16:00:00Z" state="removed" removedOn="2027-03-01" />);
    expect(screen.getByText("Vervallen op ma 1 mrt")).toBeInTheDocument();
  });

  it("has no prop for a price, a count or other names", () => {
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("rate");
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("count");
    expectTypeOf<ShiftLineProps>().not.toHaveProperty("others");
  });
});

describe("RolePicker", () => {
  const roles = [{ id: "r1", name: "stagehand" }, { id: "r2", name: "rigger" }];

  it("chooses and unchooses roles", () => {
    const onChange = vi.fn();
    renderUi(<RolePicker roles={roles} value={["r1"]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("rigger"));
    expect(onChange).toHaveBeenLastCalledWith(["r1", "r2"]);
    fireEvent.click(screen.getByLabelText("stagehand"));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("makes a new role with only a name, and picks an existing one instead of a double", async () => {
    const onChange = vi.fn();
    const onCreate = vi.fn(async () => ({ id: "r3" }));
    renderUi(<RolePicker roles={roles} value={[]} onChange={onChange} onCreate={onCreate} createLabel="Nieuwe rol" />);
    fireEvent.change(screen.getByRole("textbox", { name: "Nieuwe rol" }), { target: { value: "Rigger" } });
    fireEvent.click(screen.getByRole("button", { name: "Nieuwe rol" }));
    expect(onCreate).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(["r2"]);
    fireEvent.change(screen.getByRole("textbox", { name: "Nieuwe rol" }), { target: { value: "lichttechnicus" } });
    fireEvent.click(screen.getByRole("button", { name: "Nieuwe rol" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(["r3"]));
    expect(onCreate).toHaveBeenCalledWith("lichttechnicus");
  });

  it("has no field to make a role without onCreate", () => {
    renderUi(<RolePicker roles={roles} value={[]} onChange={() => {}} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("RoleLabels", () => {
  it("shows the roles on name, each once, and nothing without roles", () => {
    const { container } = renderUi(<RoleLabels roles={["rigger", "Heftruckchauffeur", "stagehand"]} />);
    expect([...container.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Heftruckchauffeur", "rigger", "stagehand"]);
    const empty = renderUi(<RoleLabels roles={[]} />);
    expect(empty.container.querySelector("[data-role-labels]")).toBeNull();
  });
});

describe("CertificateFlag", () => {
  it("is a sign with the word of the page, never only an icon", () => {
    renderUi(<CertificateFlag state="not_shared">Deelt zijn paspoort niet</CertificateFlag>);
    expect(screen.getByText("Deelt zijn paspoort niet")).toBeTruthy();
    expect(document.querySelector("[data-certificate-flag=not_shared] svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("the patterns of Inhuur", () => {
  it("a clash for the planner says only busy, or the own project; the type has no reason", () => {
    renderUi(<ClashMark audience="planner" />);
    expect(screen.getByText("Bezet op deze tijd")).toBeTruthy();
    renderUi(<ClashMark audience="planner" ownProject={{ id: "p2", name: "Zomerfestival" }} />);
    expect(screen.getByText("Staat op deze tijd al op Zomerfestival")).toBeTruthy();
    expectTypeOf<Extract<ClashMarkProps, { audience: "planner" }>>().not.toHaveProperty("what");
  });

  it("availability per shift in words, a place in its word, and nothing waits when nothing waits", () => {
    renderUi(<ShiftAvailability shifts={[{ shiftId: "s1", state: "can" }, { shiftId: "s2", state: "unknown" }]} />);
    expect(screen.getByText("Kan")).toBeTruthy();
    expect(screen.getByText("Onbekend")).toBeTruthy();
    renderUi(<StatusChip status={{ kind: "slot", state: "awaiting_times" }} />);
    expect(screen.getByText("Wacht op akkoord over tijden")).toBeTruthy();
    const { container } = renderUi(<WaitingList title="Wat op je wacht" items={[]} />);
    expect(container.querySelector("[data-waiting-list]")).toBeNull();
  });

  it("the grid keeps the rows in the order it gets", () => {
    renderUi(
      <DayGrid label="Per persoon" corner="Wie" days={["2027-03-03"]} rows={["Zoe", "Anna"]} rowKey={(r) => r} rowLabel={(r) => r} cell={() => "x"} />,
    );
    const names = [...document.querySelectorAll("tbody th")].map((th) => th.textContent);
    expect(names).toEqual(["Zoe", "Anna"]);
  });
});
