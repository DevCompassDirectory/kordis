import type { SourceRef } from "~/core/patterns";

// The sources under the answers about rules (A09 8), from the table in DOSSIER 2 and with the date
// Kordis last checked them there. When DOSSIER 2 gets a new date, it changes here too. These are data,
// like the rows of a source in the database later, and not texts of the site.
export const faqSources = {
  viewpoints: {
    note: "Hoge Raad 24 maart 2023 (Deliveroo)",
    version: "ECLI:NL:HR:2023:443",
    lastCheckedAt: "2026-12-10",
    url: null,
  },
  presumption: {
    note: "Wet invoering rechtsvermoeden arbeidsovereenkomst op basis van een uurtarief, art. 7:610aa BW",
    version: "Stb. 2026, 158",
    lastCheckedAt: "2026-12-19",
    url: null,
  },
  foreign: {
    note: "De regels per land, met de bron bij elk land in de app",
    version: "2027.1",
    lastCheckedAt: "2026-12-10",
    url: null,
  },
} satisfies Record<string, SourceRef>;

export type FaqSource = keyof typeof faqSources;
