import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { source, viewpoints } from "~/core/patterns/fixtures.test-data";
import { renderUi } from "~/test/render";
import { Attribution } from "./Attribution";
import { OutcomeSummary } from "./OutcomeSummary";
import { outcomeSentence } from "./outcomeSentence";
import { ReportContext, type ReportSubject } from "./report";
import { SourceNote } from "./SourceNote";

const lockedBy = {
  state: "locked" as const,
  by: { name: "Pascal Vermeer" },
  at: "2026-08-11T12:22:00Z",
};

describe("outcomeSentence", () => {
  it("has the four sentences of DOSSIER 4.3, with the number written out", () => {
    expect(outcomeSentence(viewpoints(0)).key).toBe(
      "dossier.outcome.sentence.all",
    );
    expect(outcomeSentence(viewpoints(0, 2)).key).toBe(
      "dossier.outcome.sentence.none",
    );
    expect(outcomeSentence(viewpoints(1)).key).toBe(
      "dossier.outcome.sentence.one",
    );
    for (let count = 2; count <= 9; count++) {
      const sentence = outcomeSentence(viewpoints(count));
      expect(sentence.key).toBe("dossier.outcome.sentence.many");
      expect(sentence.countKey).toBe(`common.count.${count}`);
      expect(sentence.named).toHaveLength(count);
    }
  });
});

describe("OutcomeSummary", () => {
  it.each([0, 1, 2, 7, 9])(
    "shows no number of viewpoints, with %i towards employment",
    (employment) => {
      const { container } = renderUi(
        <OutcomeSummary
          outcome={
            employment === 0
              ? "independent"
              : employment < 3
                ? "attention"
                : "doubt"
          }
          viewpoints={viewpoints(employment)}
          roles={["Lichttechnicus"]}
          source={{ ...source, version: "v" }}
          assessment={lockedBy}
          timeZone="Europe/Amsterdam"
        />,
      );
      const sentence =
        container.querySelector("[data-outcome-summary] > p")!.textContent ??
        "";
      expect(sentence).not.toMatch(/\d/);
      expect(container.textContent).not.toMatch(/\d+\s*(van|\/)\s*\d+/);
      expect(container.textContent).not.toContain("%");
    },
  );

  it("names the viewpoints, the version, the roles and who locked it", () => {
    renderUi(
      <OutcomeSummary
        outcome="attention"
        viewpoints={viewpoints(2)}
        roles={["Lichttechnicus", "Rigger"]}
        source={source}
        assessment={lockedBy}
        detailHref="/dossier"
        timeZone="Europe/Amsterdam"
      />,
    );
    expect(
      screen.getByText("Twee gezichtspunten wijzen richting dienstbetrekking:"),
    ).toBeInTheDocument();
    expect(screen.getByText("Werktijden")).toBeInTheDocument();
    expect(screen.getByText("Materiaal")).toBeInTheDocument();
    expect(
      screen.getByText(/Rollen: Lichttechnicus, Rigger/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Vastgelegd door Pascal Vermeer op 11-08-2026 om 14:22"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Wat betekent deze uitkomst?" }),
    ).toHaveAttribute("href", "/dossier");
    expect(screen.getByText(/geen wettelijke grens/)).toBeInTheDocument();
  });

  it("on the dossier itself (lg) folds the explanation open, and shows the source once under one line", async () => {
    const { user, container } = renderUi(
      <OutcomeSummary
        outcome="independent"
        viewpoints={viewpoints(0)}
        roles={["Rigger"]}
        source={source}
        assessment={lockedBy}
        size="lg"
        timeZone="Europe/Amsterdam"
      />,
    );
    const details = container.querySelector("[data-outcome-explain] details")!;
    expect(details).not.toBeNull();
    expect((details as HTMLDetailsElement).open).toBe(false);
    expect(details.querySelector("summary")).toHaveTextContent(
      "Wat betekent deze uitkomst?",
    );
    await user.click(details.querySelector("summary")!);
    expect((details as HTMLDetailsElement).open).toBe(true);
    expect(
      within(details as HTMLElement).getByText(/geen wettelijke grens/),
    ).toBeInTheDocument();
    const facts = container.querySelector("[data-outcome-facts]")!;
    expect(facts).toHaveClass("border-t");
    expect(facts.textContent).toContain("Vastgelegd door Pascal Vermeer");
  });

  it("says Nog niet vastgelegd for a draft, in the place of the name", () => {
    renderUi(
      <OutcomeSummary
        outcome="independent"
        viewpoints={viewpoints(0)}
        roles={[]}
        source={source}
        assessment={{ state: "draft" }}
      />,
    );
    expect(screen.getByText("Nog niet vastgelegd")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Alle negen gezichtspunten wijzen naar zelfstandigheid.",
      ),
    ).toBeInTheDocument();
  });
});

describe("Attribution and SourceNote", () => {
  it("names the person with date and time, and the address of a signature", () => {
    renderUi(
      <Attribution
        verb="signed"
        by={{ name: "Mark de Wit" }}
        at="2026-08-11T14:04:00Z"
        ip="84.24.11.203"
        timeZone="Europe/Amsterdam"
      />,
    );
    expect(
      screen.getByText(/Getekend door Mark de Wit op 11-08-2026 om 16:04/),
    ).toHaveTextContent("vanaf het adres 84.24.11.203");
  });

  it("shows note, version and check date, and the link only when there is one", () => {
    const { rerender } = renderUi(<SourceNote source={source} />);
    expect(
      screen.getByText(
        /Bron: Afwegingskader Beoordeling arbeidsrelaties, versie 2026.1, nagekeken op 01-08-2026/,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    rerender(<SourceNote source={{ ...source, url: "https://example.org" }} />);
    expect(
      screen.getByRole("link", { name: "Bekijk de bron" }),
    ).toHaveAttribute("href", "https://example.org");
  });
});

describe("Klopt dit niet meer? (B.6)", () => {
  it("staat er alleen waar de app het aanbiedt: niet op de site of een linkpagina", () => {
    renderUi(<SourceNote source={source} />);
    expect(
      screen.queryByRole("button", { name: "Klopt dit niet meer?" }),
    ).toBeNull();
  });

  it("meldt de bron zoals hij er staat, of wat de pagina meegeeft", async () => {
    const offered: ReportSubject[] = [];
    renderUi(
      <ReportContext.Provider value={(subject) => offered.push(subject)}>
        <SourceNote source={source} />
        <SourceNote
          source={source}
          report={{
            kind: "country_rule",
            ruleId: "r1",
            name: "A1-verklaring",
            version: "1",
          }}
        />
      </ReportContext.Provider>,
    );
    const buttons = screen.getAllByRole("button", {
      name: "Klopt dit niet meer?",
    });
    // The space before it is the only gap: no margin of its own on top of it.
    expect(buttons[0]!.className).not.toContain("ml-");
    buttons[0]!.click();
    buttons[1]!.click();
    expect(offered).toEqual([
      {
        kind: "source",
        note: source.note,
        version: source.version,
        url: source.url,
      },
      {
        kind: "country_rule",
        ruleId: "r1",
        name: "A1-verklaring",
        version: "1",
      },
    ]);
  });
});
