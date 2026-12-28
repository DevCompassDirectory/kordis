import { describe, expect, it } from "vitest";
import { i18next as i18n } from "~/core/i18n/i18n";
import {
  agreementStates,
  bookingStates,
  dossierStates,
  personSteps,
  type AgreementState,
  type DossierState,
  type PersonStep,
} from "./enums";
import { type PersonStepInput, personStep, personStepText } from "./personStep";

const viewers = ["manager", "project_lead", "worker"] as const;

/** Every combination of the inputs. */
function* everyInput(): Generator<PersonStepInput> {
  for (const bookingState of bookingStates)
    for (const proposalSide of [null, "worker", "hiring_org"] as const)
      for (const missingRequired of [0, 2])
        for (const hasValidIntake of [false, true])
          for (const dossierState of [null, ...dossierStates] as Array<DossierState | null>)
            for (const dossierHasOutcome of [false, true])
              for (const agreementState of [null, ...agreementStates] as Array<AgreementState | null>)
                for (const viewer of viewers)
                  yield { bookingState, hasOpenProposal: proposalSide !== null, proposalSide, missingRequired, hasValidIntake, dossierState, dossierHasOutcome, agreementState, viewer };
}

const base: PersonStepInput = {
  bookingState: "accepted",
  hasOpenProposal: false,
  missingRequired: 0,
  hasValidIntake: true,
  dossierState: null,
  dossierHasOutcome: false,
  agreementState: null,
  viewer: "manager",
};

describe("personStep", () => {
  it("gives a step for every combination, and every step has words for every viewer", () => {
    const seen = new Set<PersonStep>();
    let count = 0;
    for (const input of everyInput()) {
      const step = personStep(input);
      expect(personSteps).toContain(step);
      seen.add(step);
      const text = personStepText(step, input.viewer);
      expect(i18n.exists(text.label)).toBe(true);
      if (text.action) expect(i18n.exists(text.action)).toBe(true);
      count += 1;
    }
    expect(count).toBe(5 * 3 * 2 * 2 * 4 * 2 * 5 * 3);
    expect([...seen].sort()).toEqual([...personSteps].sort());
  });

  it.each<[Partial<PersonStepInput>, PersonStep]>([
    [{ bookingState: "draft" }, "draft"],
    [{ bookingState: "sent" }, "invited"],
    [{ bookingState: "sent", hasOpenProposal: true }, "proposal"],
    [{ bookingState: "sent", hasOpenProposal: true, proposalSide: "worker" }, "proposal"],
    [{ bookingState: "sent", hasOpenProposal: true, proposalSide: "hiring_org" }, "proposal_back"],
    [{ hasOpenProposal: true }, "proposal"],
    [{ missingRequired: 1 }, "you_complete"],
    [{ missingRequired: 1, dossierState: "draft", dossierHasOutcome: true }, "you_lock"],
    [{ missingRequired: 1, viewer: "worker" }, "waiting_worker"],
    [{ hasValidIntake: false }, "waiting_worker"],
    [{}, "you_complete"],
    [{ dossierState: "draft" }, "you_complete"],
    [{ dossierState: "draft", dossierHasOutcome: true }, "you_lock"],
    [{ dossierState: "draft", dossierHasOutcome: true, viewer: "project_lead" }, "waiting_planner"],
    [{ dossierState: "locked", agreementState: "awaiting_signature" }, "awaiting_signature"],
    [{ dossierState: "locked", agreementState: null }, "awaiting_signature"],
    [{ dossierState: "locked", agreementState: "signed" }, "complete"],
    [{ dossierState: "withdrawn", dossierHasOutcome: true }, "you_complete"],
    [{ bookingState: "declined" }, "declined"],
    [{ bookingState: "cancelled", dossierState: "locked" }, "cancelled"],
  ])("%o is %s", (change, step) => {
    expect(personStep({ ...base, ...change })).toBe(step);
  });

  it("turns the words around for the worker: the planner's waiting is the worker's action", () => {
    const mirror: Array<[PersonStep, string, string | null]> = [
      ["invited", "status.step.action.invited", "status.step.worker.action.invited"],
      ["waiting_worker", "status.step.action.waiting_worker", "status.step.worker.action.waiting_worker"],
      ["awaiting_signature", "status.step.action.awaiting_signature", "status.step.worker.action.awaiting_signature"],
    ];
    for (const [step, managerAction, workerAction] of mirror) {
      expect(personStepText(step, "manager").action).toBe(managerAction);
      expect(personStepText(step, "worker").action).toBe(workerAction);
      expect(personStepText(step, "worker").label).toMatch(/^status\.step\.worker\./);
    }
    // What the company does is one busy step for the worker, without an action.
    for (const step of ["you_complete", "you_lock", "waiting_planner"] as const) {
      expect(personStepText(step, "worker")).toEqual({ label: "status.step.worker.busy", action: null });
    }
    expect(personStepText("waiting_planner", "project_lead").action).toBeNull();
  });
});
