// The versions of the legal texts, as the server knows them (ARCHITECTUUR 3.6 and 3.30). A function
// records the version of an acceptance from here, never from the browser. The fingerprint is the
// first 16 characters of the sha-256 of the text as it is shown, without its version and date.
// npm run check compares both with content/juridisch: a text that changes without a new version,
// or a version here that differs from the file, stops the check.

export const legalDocuments = {
  terms: {
    file: "voorwaarden",
    version: "pilot 0.1",
    fingerprint: "564987577f83bbd2",
  },
  privacy: {
    file: "privacy",
    version: "pilot 0.3",
    fingerprint: "7e808a6e77850cdd",
  },
  imprint: {
    file: "impressum",
    version: "pilot 0.2",
    fingerprint: "ea258418a77d43ae",
  },
  dpa: {
    file: "verwerkersovereenkomst",
    version: "pilot 0.1",
    fingerprint: "7e6aafc575da2e88",
  },
  cookies: {
    file: "cookies",
    version: "pilot 0.4",
    fingerprint: "ab64ae451305cd76",
  },
  pilot: {
    file: "pilotafspraak",
    version: "pilot 0.1",
    fingerprint: "2f5f68992771a3d8",
  },
} as const;

export type LegalDocument = keyof typeof legalDocuments;

/** The texts someone accepts, as legal_acceptances.document_key names them (DATABASE 3.6). */
export const acceptedDocuments = ["terms", "privacy", "dpa", "pilot"] as const satisfies readonly LegalDocument[];
