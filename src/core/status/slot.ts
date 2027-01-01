// The state of a place on a shift and of a shift for whoever stands on it (KORDIS-COMPONENTS 3.7). The state
// comes from the database (assignment_state in project_planning); this only names it and counts. The words are
// status.slot.* and status.shift.* in TEKSTEN-APP-MPA 1.

/** A place on a shift for a role. */
export type SlotState =
  | "open" | "invited" | "inquired" | "requested"
  | "employee" | "accepted" | "awaiting_times" | "crew" | "crew_change" | "provisional"
  | "signed_off";

/** A shift for whoever stands on it (D2, F4, G1). */
export type ShiftState = "waiting" | "proposal_sent" | "unconfirmed" | "confirmed" | "awaiting_times" | "signed_off" | "removed";

/**
 * Who stands on a place, as project_planning gives it to the company. There is no field for whether a crew
 * member is employed or a zzp'er: the company never learns it (J2 3, COMPONENTS 3.7).
 */
export interface PlanningSlot {
  kind: "employee" | "booking" | "crew";
  /** assignment_state: null for a job still in concept, removed for a shift that lapsed. */
  state: string | null;
}

// Voorlopig: a zzp'er the planner put on a place from his yes, before Vastleggen (3.197). He fills it.
const filledStates = new Set<SlotState>(["employee", "accepted", "awaiting_times", "crew", "crew_change", "provisional"]);
const askedStates = new Set<SlotState>(["invited", "inquired", "requested"]);
const known = new Set<string>(["invited", "requested", "employee", "accepted", "awaiting_times", "crew", "crew_change", "provisional", "signed_off"]);

/** The word for a place, or null when it holds nothing (a concept, a lapsed shift, a declined shift). */
export function slotState(slot: PlanningSlot): SlotState | null {
  if (slot.state === null || !known.has(slot.state)) return null;
  // The company sees crew only as crew of a supplier, whatever the database adds later (J12).
  if (slot.kind === "crew") {
    if (slot.state === "crew_change" || slot.state === "requested" || slot.state === "signed_off") return slot.state;
    return "crew";
  }
  return slot.state as SlotState;
}

export interface SlotCount {
  filled: number;
  asked: number;
  open: number;
  /** More people than needed: Team lets the planner choose who stays (J1 5). */
  over: number;
}

/**
 * The count of a role on a shift, or of a whole project when summed: needed against what stands. Afgemeld
 * counts as open. Inquired places come as a number, from the inquiries of the shift (J2 3).
 */
export function slotCount(needed: number, states: Array<SlotState | null>, inquired = 0): SlotCount {
  const filled = states.filter((s): s is SlotState => s !== null && filledStates.has(s)).length;
  const asked = states.filter((s): s is SlotState => s !== null && askedStates.has(s)).length + inquired;
  return {
    filled,
    asked: Math.min(asked, Math.max(0, needed - filled)),
    open: Math.max(0, needed - filled - asked),
    over: Math.max(0, filled - needed),
  };
}

/** Counts added up: per shift, per day, per project. */
export function addCounts(counts: SlotCount[]): SlotCount {
  return counts.reduce((sum, c) => ({ filled: sum.filled + c.filled, asked: sum.asked + c.asked, open: sum.open + c.open, over: sum.over + c.over }),
    { filled: 0, asked: 0, open: 0, over: 0 });
}
