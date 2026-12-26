// The register of the actions that set something down for good (KORDIS-COMPONENTS 4.10). One verb through
// the whole flow, and what is recorded is said before it happens. What is not in here gets no confirmation.
export type CommitRecord =
  "name" | "email" | "timestamp" | "ip" | "hash" | "signature";

export const commitActions = {
  "dossier.lock": {
    verb: "lock",
    records: ["name", "timestamp", "hash", "signature"],
    variant: "default",
    reason: "none",
  },
  "intake.submit": {
    verb: "lock",
    records: ["name", "timestamp"],
    variant: "default",
    reason: "none",
  },
  "document.sign": {
    verb: "sign",
    records: ["name", "email", "timestamp", "ip", "hash"],
    variant: "default",
    reason: "none",
  },
  "dossier.withdraw": {
    verb: "withdraw",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "required",
  },
  "agreement.withdraw": {
    verb: "withdraw",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "none",
  },
  "booking.cancel": {
    verb: "cancel",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "required",
  },
  "booking.decline": {
    verb: "decline",
    records: ["timestamp"],
    variant: "danger",
    reason: "optional",
  },
  "inquiry.cancel": {
    verb: "withdraw",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "none",
  },
  "standing_agreement.end": {
    verb: "end",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "optional",
  },
  "connection.end": {
    verb: "end",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "none",
  },
  "ownership.transfer": {
    verb: "transfer",
    records: ["name", "timestamp"],
    variant: "danger",
    reason: "none",
  },
  "draft.delete": {
    verb: "delete",
    records: [],
    variant: "danger",
    reason: "none",
  },
} as const satisfies Record<
  string,
  {
    verb: string;
    records: readonly CommitRecord[];
    variant: "default" | "danger";
    reason: "none" | "optional" | "required";
  }
>;

export type CommitAction = keyof typeof commitActions;
