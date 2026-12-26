import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { i18next } from "~/core/i18n/i18n";
import { dossierOutcomes, personSteps } from "~/core/status/enums";
import { List } from "~/core/ui";
import { renderUi } from "~/test/render";
import { DeadlineRow } from "./DeadlineRow";
import { OutcomePill } from "./OutcomePill";
import { PersonStepRow, personStepColumns } from "./PersonStepRow";
import { StatusChip } from "./StatusChip";

const outcomeWords = dossierOutcomes.map(
  (outcome) =>
    i18next.t(`status.outcome.${outcome}` as never) as unknown as string,
);
const now = new Date("2026-12-19T10:00:00Z");

describe("OutcomePill", () => {
  it("shows the word with the colour of its outcome, and only the three outcomes", () => {
    renderUi(<OutcomePill outcome="attention" />);
    const pill = screen.getByText("Aandachtspunten");
    expect(pill).toHaveAttribute("data-outcome", "attention");
    expect(pill.className).toContain("bg-outcome-attention-bg");
  });
});

describe("StatusChip", () => {
  it("is neutral, and solid is the brand colour, never a signal colour", () => {
    const { container } = renderUi(
      <>
        <StatusChip status={{ kind: "dossier", state: "draft" }} />
        <StatusChip
          status={{ kind: "agreement", state: "signed" }}
          emphasis="solid"
        />
      </>,
    );
    expect(screen.getByText("Concept")).toBeInTheDocument();
    for (const chip of container.querySelectorAll("[data-status]")) {
      expect(chip.className).not.toMatch(/outcome|alert|danger/);
    }
  });
});

describe("PersonStepRow", () => {
  it.each(personSteps)("never shows an outcome, at step %s", (step) => {
    const { container } = renderUi(
      <List
        columns={["1fr", "auto", "auto", "auto"]}
        header={["Persoon", "Stand", ""]}
      >
        <PersonStepRow
          person={{
            name: "Mark de Wit",
            orgName: "De Wit Licht",
            city: "Utrecht",
          }}
          step={step}
          waitingOn="Mark"
          since="2026-12-01"
          roles={["Lichttechnicus"]}
          days={{ from: "2027-03-02", to: "2027-03-04" }}
          missingRequired={2}
          actionHref="/projecten"
        />
      </List>,
    );
    const textContent = container.textContent ?? "";
    for (const word of outcomeWords) expect(textContent).not.toContain(word);
    expect(container.querySelector("[data-outcome]")).toBeNull();
  });

  it("says what it waits for, the missing count, and has the one action", () => {
    renderUi(
      <List columns={["1fr", "auto"]} header={["Persoon", "Stand"]}>
        <PersonStepRow
          person={{ name: "Mark de Wit" }}
          step="waiting_worker"
          waitingOn="Mark"
          missingRequired={2}
          actionHref="/x"
        />
      </List>,
    );
    expect(screen.getByText(/Wacht op Mark/)).toBeInTheDocument();
    expect(
      screen.getByText("2 vereiste certificaten ontbreken"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Herinner" })).toHaveAttribute(
      "href",
      "/x",
    );
  });

  it("puts the role and the days below the name, so a row has two columns and the action", () => {
    const { container } = renderUi(
      <List columns={["1fr", "auto", "auto"]}>
        <PersonStepRow
          person={{ name: "Mark de Wit", orgName: "De Wit Licht" }}
          step="waiting_worker"
          waitingOn="Mark"
          roles={["Lichttechnicus"]}
          days={{ from: "2027-03-02", to: "2027-03-04" }}
          missingRequired={2}
          actionHref="/x"
        />
      </List>,
    );
    expect(container.querySelector("li")).toHaveTextContent(
      "Mark de WitLichttechnicus · 02-03 tot en met 04-03-2027",
    );
    expect(screen.queryByText(/De Wit Licht/)).toBeNull();
    const cells = container.querySelector("[data-list-secondary]")!.children;
    expect(cells).toHaveLength(1);
    expect(cells[0]).toHaveTextContent("Wacht op Mark");
    expect(cells[0]).toHaveTextContent("2 vereiste certificaten ontbreken");
  });

  it("shows the company below the name when there is no role, and one day once", () => {
    renderUi(
      <List columns={["1fr", "auto"]}>
        <PersonStepRow
          person={{
            name: "Sanne Bakker",
            orgName: "Bakker Licht",
            city: "Zwolle",
          }}
          step="draft"
        />
        <PersonStepRow
          person={{ name: "Lotte Jansen" }}
          step="draft"
          days={{ from: "2027-03-02", to: "2027-03-02" }}
        />
      </List>,
    );
    expect(screen.getByText("Bakker Licht, Zwolle")).toBeInTheDocument();
    expect(screen.getByText("02-03-2027")).toBeInTheDocument();
  });

  it("gives the avatar as the lead of the row, so on a phone the stand and the action start under the name", () => {
    const { container } = renderUi(
      <List columns={personStepColumns}>
        <PersonStepRow
          person={{ name: "Mark de Wit" }}
          step="waiting_worker"
          waitingOn="Mark"
          actionHref="/x"
          menu={<button type="button">Meer</button>}
        />
      </List>,
    );
    const lead = container.querySelector("[data-list-lead]")!;
    expect(lead.children[0]).toHaveTextContent("MW");
    expect(lead.children[1]).toHaveTextContent("Mark de Wit");
    expect(
      container.querySelector("[data-list-secondary]")!.className,
    ).toContain("col-start-2");
    const trailing = container.querySelector("[data-list-trailing]")!;
    expect(trailing.className).toContain("col-start-2");
    expect(trailing.className).toContain("sm:-col-end-1");
    expect(trailing).toHaveTextContent("HerinnerMeer");
  });

  it("leaves the role out of the line under the name with hideRole, and keeps the days", () => {
    const { container } = renderUi(
      <List columns={personStepColumns}>
        <PersonStepRow
          person={{ name: "Mark de Wit" }}
          step="complete"
          roles={["Podiumbouwer"]}
          hideRole
          days={{ from: "2027-01-11", to: "2027-01-18" }}
        />
      </List>,
    );
    expect(screen.queryByText(/Podiumbouwer/)).toBeNull();
    expect(container.querySelector("li")).toHaveTextContent(
      "Mark de Wit11-01 tot en met 18-01-2027",
    );
  });

  it("makes the name a button that opens the person with onOpen, and gives the avatar its tone", async () => {
    const opened: string[] = [];
    const { container, user } = renderUi(
      <List columns={personStepColumns}>
        <PersonStepRow
          person={{ name: "Mark de Wit" }}
          step="complete"
          onOpen={() => opened.push("Mark")}
          avatarTone="sky"
        />
      </List>,
    );
    const name = screen.getByRole("button", { name: "Mark de Wit" });
    expect(name.className).toContain("truncate");
    expect(name.className).toContain("text-left");
    expect(name.className).toContain("focus-visible:outline-2");
    await user.click(name);
    expect(opened).toEqual(["Mark"]);
    const avatar = container.querySelector(
      "[data-list-lead] [aria-hidden='true']",
    )!;
    expect(avatar.className).toContain("bg-accent-sky-bg");
  });

  it("keeps the name as text and the avatar pink without onOpen", () => {
    const { container } = renderUi(
      <List columns={personStepColumns}>
        <PersonStepRow person={{ name: "Mark de Wit" }} step="complete" />
      </List>,
    );
    expect(screen.queryByRole("button", { name: "Mark de Wit" })).toBeNull();
    expect(
      container.querySelector("[data-list-lead] [aria-hidden='true']")!
        .className,
    ).toContain("bg-accent-pink-bg");
  });

  it("has no action for a project lead who waits for a planner", () => {
    renderUi(
      <List columns={["1fr", "auto"]} header={["Persoon", "Stand"]}>
        <PersonStepRow
          person={{ name: "Mark de Wit" }}
          step="waiting_planner"
          viewer="project_lead"
          actionHref="/x"
        />
      </List>,
    );
    expect(screen.getByText("Wacht op planner")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("DeadlineRow", () => {
  it("has a square per tone: the alert colour only when expired, a dashed edge when missing", () => {
    const { container } = renderUi(
      <>
        <DeadlineRow
          kind="certificate"
          title="VCA"
          held
          date="2028-06-01"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="BHV"
          held
          date="2027-01-08"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="IPAF"
          held
          date="2026-11-01"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="Rigging"
          held={false}
          date={null}
          now={now}
        />
      </>,
    );
    const tiles = [...container.querySelectorAll("[data-tile]")].map((tile) =>
      tile.getAttribute("data-tile"),
    );
    expect(tiles).toEqual(["muted", "near", "alert", "missing"]);
    for (const tile of container.querySelectorAll("[data-tile]"))
      expect(tile.className).not.toMatch(/outcome/);
  });

  it("shows a date on every line, valid is neutral and only expired gets the alert colour", () => {
    const { container } = renderUi(
      <>
        <DeadlineRow
          kind="certificate"
          title="VCA"
          held
          date="2027-06-01"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="BHV"
          held
          date="2027-01-12"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="IPAF"
          held
          date="2026-12-01"
          now={now}
        />
        <DeadlineRow
          kind="certificate"
          title="Rigging"
          held={false}
          date={null}
          now={now}
        />
        <DeadlineRow kind="response" title="Reageren" date="2027-01-05" />
      </>,
    );
    expect(screen.getByText("Geldig tot 01-06-2027")).toBeInTheDocument();
    expect(screen.getByText("Verloopt over 24 dagen")).toBeInTheDocument();
    expect(screen.getByText("Verlopen op 01-12-2026")).toBeInTheDocument();
    expect(screen.getByText("Ontbreekt")).toBeInTheDocument();
    expect(screen.getByText("Reageren kan tot 05-01-2027")).toBeInTheDocument();
    const tones = [...container.querySelectorAll("[data-tone]")].map((row) =>
      row.getAttribute("data-tone"),
    );
    expect(tones).toEqual(["muted", "near", "alert", "muted", "muted"]);
  });

  it("says when a certificate expires before the job, and for which role the company asks it", () => {
    renderUi(
      <DeadlineRow
        kind="certificate"
        title="VCA"
        held
        date="2027-03-01"
        startsOn="2027-03-02"
        requiredFor={{ orgName: "Podium Noord", roles: ["Rigger"] }}
        now={now}
      />,
    );
    expect(
      screen.getByText(
        "Verloopt op 01-03-2027, voor de eerste dag van de klus",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Podium Noord vraagt dit voor de rol Rigger"),
    ).toBeInTheDocument();
  });

  it("puts a quiet detail line under the date, in the column of the text and before the action", () => {
    const { container } = renderUi(
      <DeadlineRow
        kind="certificate"
        title="VCA"
        held
        date="2027-06-01"
        now={now}
        detail="Uitgegeven door SSVV"
        action={<button type="button">Meer</button>}
      />,
    );
    const detail = container.querySelector<HTMLElement>(
      "[data-deadline-detail]",
    )!;
    expect(detail).toHaveTextContent("Uitgegeven door SSVV");
    expect(detail.className).toContain("text-[12px]");
    expect(detail.className).toContain("leading-[18px]");
    expect(detail.className).toContain("text-text-muted");
    // Right under the date, inside the text column, never under the action.
    expect(detail.previousElementSibling).toHaveTextContent(
      "Geldig tot 01-06-2027",
    );
    expect(
      container.querySelector("[data-deadline-action]")!.contains(detail),
    ).toBe(false);
  });

  it("on a phone puts the action under the text, lined up with it, so the text keeps its room", () => {
    const { container } = renderUi(
      <DeadlineRow
        kind="certificate"
        title="VCA"
        held
        date="2027-06-01"
        now={now}
        action={<button type="button">Bijwerken</button>}
      />,
    );
    const row = container.querySelector("[data-deadline]")!;
    expect(row.className).toContain("flex-wrap");
    const action = container.querySelector("[data-deadline-action]")!;
    expect(action.className).toContain("max-sm:basis-full");
    expect(action.className).toContain("max-sm:pl-[50px]");
  });

  it("shows an overdue item for abroad with the alert colour, and self check with the link", () => {
    renderUi(
      <>
        <DeadlineRow
          kind="foreign_item"
          title="Limosa"
          state="overdue"
          date="2026-12-10"
        />
        <DeadlineRow
          kind="foreign_item"
          title="SIPSI"
          state="self_check"
          date={null}
          portalUrl="https://example.org"
        />
      </>,
    );
    expect(
      screen
        .getByText("Termijn verstreken op 10-12-2026")
        .closest("[data-tone]"),
    ).toHaveAttribute("data-tone", "alert");
    expect(screen.getByText("Zelf nagaan")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Naar het loket" }),
    ).toHaveAttribute("href", "https://example.org");
  });
});
