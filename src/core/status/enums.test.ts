import { describe, expect, it } from "vitest";
import { Constants, type Database } from "~/core/data/database.types";
import * as enums from "./enums";

// core/status/enums.ts was copied from the SQL in step F.2. This keeps it equal to the schema
// in Supabase: regenerate the types with `npm run db:types` after every migration.
const fromDatabase = Constants.public.Enums;

const ours = {
  agreement_state: enums.agreementStates,
  booking_state: enums.bookingStates,
  chain_kind: enums.chainKinds,
  connection_state: enums.connectionStates,
  crew_request_state: enums.crewRequestStates,
  document_state: enums.documentStates,
  dossier_outcome: enums.dossierOutcomes,
  dossier_state: enums.dossierStates,
  foreign_item_state: enums.foreignItemStates,
  inquiry_state: enums.inquiryStates,
  org_kind: enums.orgKinds,
  org_role: enums.orgRoles,
  standing_agreement_state: enums.standingAgreementStates,
} satisfies Record<keyof typeof fromDatabase, readonly string[]>;

describe("the enums of the database", () => {
  it("are all in core/status/enums.ts", () => {
    expect(Object.keys(ours).sort()).toEqual(Object.keys(fromDatabase).sort());
  });

  it.each(Object.keys(ours) as Array<keyof typeof ours>)("%s has the same values in the same order", (name) => {
    expect([...ours[name]]).toEqual([...fromDatabase[name]]);
  });
});

// The types too, proven by tsc.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type DbEnum<N extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][N];
export const typesAreEqual: Array<true> = [
  true satisfies Same<enums.BookingState, DbEnum<"booking_state">>,
  true satisfies Same<enums.DossierOutcome, DbEnum<"dossier_outcome">>,
  true satisfies Same<enums.OrgRole, DbEnum<"org_role">>,
  true satisfies Same<enums.ForeignItemState, DbEnum<"foreign_item_state">>,
];
