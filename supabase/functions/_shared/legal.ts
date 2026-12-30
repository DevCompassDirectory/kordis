// The versions of the legal texts, as the server knows them (ARCHITECTUUR 3.6 and 3.30). A function
// records the version of an acceptance from here, never from the browser. The fingerprint is the
// first 16 characters of the sha-256 of the text as it is shown, without its version and date.
// npm run check compares both with content/juridisch: a text that changes without a new version,
// or a version here that differs from the file, stops the check.

export const legalDocuments = {
  terms: {
    file: "voorwaarden",
    version: "pilot 0.3",
    fingerprint: "34f101b25a56f5aa",
  },
  privacy: {
    file: "privacy",
    version: "pilot 1.3",
    fingerprint: "4a7caa89b40edc47",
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
    version: "pilot 0.6",
    fingerprint: "d904c2f72f5b9d98",
  },
  pilot: {
    file: "pilotafspraak",
    version: "pilot 0.4",
    fingerprint: "ff5c4c37ab3024e4",
  },
} as const;

export type LegalDocument = keyof typeof legalDocuments;

/** The texts someone accepts, as legal_acceptances.document_key names them (DATABASE 3.6). */
export const acceptedDocuments = ["terms", "privacy", "dpa", "pilot"] as const satisfies readonly LegalDocument[];
