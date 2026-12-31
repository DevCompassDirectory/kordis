// HireGate (step 0.6, COMPONENTS 4.12 and 6.6, E00).
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { Button } from "~/core/ui";
import type { ActiveParty } from "./activeParty";
import { type HireFacts, hireState } from "./hire";
import { HireGate } from "./HireGate";

const party = (extra: Partial<ActiveParty> = {}): ActiveParty => ({
  orgId: "a1",
  name: "Stagelight BV",
  kind: "company",
  canHostProjects: true,
  role: "owner",
  entitlements: ["core"],
  ...extra,
});
const facts = (extra: Partial<HireFacts> = {}): HireFacts => ({
  core: { isActive: true, source: "pilot", validUntil: "2027-09-30" },
  freeDossiersUsed: 0,
  ...extra,
});
const day = new Date("2027-03-01T12:00:00Z");

describe("hireState", () => {
  it("lets a company with the core make", () => {
    expect(hireState(party(), facts(), day)).toEqual({ canHire: true });
  });
  it("knows when the pilot ended, and when the subscription stopped", () => {
    expect(hireState(party(), facts(), new Date("2027-10-01T12:00:00Z"))).toEqual({ canHire: false, reason: "pilot_ended" });
    expect(hireState(party(), facts({ core: { isActive: false, source: "subscription", validUntil: null } }), day)).toEqual({ canHire: false, reason: "cancelled" });
    expect(hireState(party(), facts({ core: null }), day)).toEqual({ canHire: false, reason: "cancelled" });
  });
  it("counts the free dossiers of a sole trader who hires", () => {
    const zzp = party({ kind: "sole_trader", entitlements: [] });
    expect(hireState(zzp, facts({ core: null, freeDossiersUsed: 7 }), day)).toEqual({ canHire: true, freeLeft: 3 });
    expect(hireState(zzp, facts({ core: null, freeDossiersUsed: 10 }), day)).toEqual({ canHire: false, reason: "free_used" });
  });
  it("gives no button to a role that may never, or a sole trader who does not hire", () => {
    expect(hireState(party({ role: "employee" }), facts(), day)).toEqual({ canHire: false, reason: "no_role" });
    expect(hireState(party({ kind: "sole_trader", canHostProjects: false }), facts(), day)).toEqual({ canHire: false, reason: "no_role" });
  });
});

describe("HireGate", () => {
  const gate = (state: Parameters<typeof HireGate>[0]["state"]) =>
    render(
      <MemoryRouter>
        <HireGate state={state}>
          <Button variant="primary">Project toevoegen</Button>
        </HireGate>
      </MemoryRouter>,
    );

  it("leaves the button as it is when making can", () => {
    gate({ canHire: true });
    expect((screen.getByRole("button", { name: "Project toevoegen" }) as HTMLButtonElement).disabled).toBe(false);
  });
  it("says how many free dossiers are left, without a price", () => {
    gate({ canHire: true, freeLeft: 3 });
    expect(screen.getByText("Je hebt nog 3 gratis dossiers.")).toBeTruthy();
    expect(document.body.textContent).not.toContain("€");
  });
  it("disables the button with the reason in text and the way to Modules en abonnement", () => {
    gate({ canHire: false, reason: "pilot_ended" });
    const button = screen.getByRole("button", { name: "Project toevoegen" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(screen.getByText(/De pilot is afgelopen/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Naar Modules en abonnement" }).getAttribute("href")).toBe("/instellingen/modules");
    expect(document.getElementById(button.getAttribute("aria-describedby")!)?.textContent).toContain("De pilot is afgelopen");
  });
  it("shows no button at all to a role that may never", () => {
    gate({ canHire: false, reason: "no_role" });
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("keeps the button disabled while the state loads", () => {
    gate(null);
    expect((screen.getByRole("button", { name: "Project toevoegen" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
