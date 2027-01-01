// The register of routes (CLAUDE.md, ARCHITECTUUR 3.1). Every path comes from KORDIS-PAGINALIJST 0.12.
// No path is written anywhere else in the code: a link is `href("project", { id })`.
//
// The kind says how a page is served:
//   site, legal  prerendered to fixed HTML, use nothing of the browser while building
//   auth, app    load in the browser
//   link         a page reached by a link in a mail. Its path NEVER changes once a mail has been sent
//
// Only part 1 of the list is here: the site that goes live in the pilot, and the core.
// The pages of a module are added when that module is built. Group I has no route of its own.

export type RouteKind = "site" | "legal" | "auth" | "link" | "app";

interface RouteDefinition {
  readonly path: string;
  readonly page: string;
  readonly kind: RouteKind;
}

export const paths = {
  // A. The public site, the pages that go live in the pilot
  home: { path: "/", page: "A1", kind: "site" },
  features: { path: "/functies", page: "A2", kind: "site" },
  featuresPeople: { path: "/functies/mensen-en-dossiers", page: "A3", kind: "site" },
  featuresPlanning: { path: "/functies/planning", page: "A4", kind: "site" },
  pricing: { path: "/prijzen", page: "A8", kind: "site" },
  faq: { path: "/veelgestelde-vragen", page: "A9", kind: "site" },
  contact: { path: "/contact", page: "A10", kind: "site" },
  pilot: { path: "/pilot", page: "A10a", kind: "site" },
  forCompanies: { path: "/voor-bedrijven", page: "A11", kind: "site" },
  forWorkers: { path: "/voor-zzp", page: "A12", kind: "site" },
  ownCrew: { path: "/eigen-ploeg", page: "A13", kind: "site" },
  blog: { path: "/blog", page: "A22", kind: "site" },
  blogPost: { path: "/blog/:slug", page: "A23", kind: "site" },

  // B. Legal pages
  terms: { path: "/voorwaarden", page: "B1", kind: "legal" },
  privacy: { path: "/privacy", page: "B2", kind: "legal" },
  imprint: { path: "/impressum", page: "B3", kind: "legal" },
  dpa: { path: "/verwerkersovereenkomst", page: "B4", kind: "legal" },
  cookies: { path: "/cookies", page: "B5", kind: "legal" },

  // C. Account and access
  login: { path: "/inloggen", page: "C1", kind: "auth" },
  register: { path: "/registreren", page: "C2", kind: "auth" },
  registerForm: { path: "/registreren/:type", page: "C3", kind: "auth" },
  confirmEmail: { path: "/e-mail-bevestigen", page: "C4", kind: "auth" },
  forgotPassword: { path: "/wachtwoord-vergeten", page: "C5", kind: "auth" },
  resetPassword: { path: "/wachtwoord-herstellen", page: "C6", kind: "auth" },
  paymentSucceeded: { path: "/betaling/gelukt", page: "C7", kind: "auth" },
  paymentCancelled: { path: "/betaling/afgebroken", page: "C8", kind: "auth" },

  // D. Pages reached by a link. These paths never change.
  linkInvite: { path: "/uitnodiging/:token", page: "D1", kind: "link" },
  linkJob: { path: "/klus/:token", page: "D2", kind: "link" },
  linkSign: { path: "/ondertekenen/:token", page: "D3", kind: "link" },
  linkInquiry: { path: "/uitvraag/:token", page: "D4", kind: "link" },
  linkIntro: { path: "/kennismaking/:token", page: "D5", kind: "link" },
  linkNewsletterConfirm: { path: "/nieuwsbrief/bevestigen/:token", page: "D6", kind: "link" },
  linkNewsletterUnsubscribe: { path: "/nieuwsbrief/afmelden/:token", page: "D7", kind: "link" },

  // E. The company
  start: { path: "/start", page: "E1", kind: "app" },
  projects: { path: "/projecten", page: "E2", kind: "app" },
  projectNew: { path: "/projecten/nieuw", page: "E3", kind: "app" },
  project: { path: "/projecten/:id", page: "E4", kind: "app" },
  projectDossiers: { path: "/projecten/:id/dossiers", page: "E4.1", kind: "app" },
  // The old addresses: they open the right step (E4 6). They never change, mails were sent with them.
  projectPeople: { path: "/projecten/:id/mensen", page: "E4.1", kind: "app" },
  projectDocuments: { path: "/projecten/:id/documenten", page: "E4.2", kind: "app" },
  projectAbroad: { path: "/projecten/:id/buitenland", page: "E4.3", kind: "app" },
  projectHistory: { path: "/projecten/:id/historie", page: "E4.4", kind: "app" },
  // Kosten (E4.7, O.54): only owner and planner.
  projectCosts: { path: "/projecten/:id/kosten", page: "E4.7", kind: "app" },
  projectChain: { path: "/projecten/:id/keten", page: "E4.5", kind: "app" },
  projectRoles: { path: "/projecten/:id/rollen", page: "E4.6", kind: "app" },
  projectDays: { path: "/projecten/:id/dagen", page: "J1", kind: "app" },
  projectAsk: { path: "/projecten/:id/uitvragen", page: "J2", kind: "app" },
  projectTeam: { path: "/projecten/:id/team", page: "J2", kind: "app" },
  // The chat of a project (J4, P.14): a quiet tab beside the steps, for whoever opens the project as the company.
  projectChat: { path: "/projecten/:id/chat", page: "J4", kind: "app" },
  projectEdit: { path: "/projecten/:id/bewerken", page: "E5", kind: "app" },
  // Persoon inhuren (E6) is gone since O.53a: the address was mailed, so it stays and opens Uitvragen.
  projectHire: { path: "/projecten/:id/inhuren", page: "E6", kind: "app" },
  dossiers: { path: "/dossiers", page: "E7", kind: "app" },
  dossier: { path: "/dossiers/:id", page: "E8", kind: "app" },
  dossierComplete: { path: "/dossiers/:id/afronden", page: "E9", kind: "app" },
  network: { path: "/netwerk", page: "E10", kind: "app" },
  networkStaff: { path: "/netwerk/personeel", page: "J6", kind: "app" },
  networkSuppliers: { path: "/netwerk/afspraken", page: "J10", kind: "app" },
  projectRole: { path: "/projecten/:id/rollen/:roleId", page: "E11", kind: "app" },
  projectRoleNew: { path: "/projecten/:id/rollen/nieuw", page: "E11", kind: "app" },
  networkPerson: { path: "/netwerk/:id", page: "E12", kind: "app" },
  inquiries: { path: "/uitvragen", page: "E13", kind: "app" },
  // Since U.8 E14 and E15 are gone. These three stay because they were mailed: they send on to the project of
  // the inquiry, or to Uitvragen (E13).
  inquiryNew: { path: "/uitvragen/nieuw", page: "E13", kind: "app" },
  inquiryEdit: { path: "/uitvragen/:id/bewerken", page: "E13", kind: "app" },
  inquiry: { path: "/uitvragen/:id", page: "E13", kind: "app" },

  // F. The self-employed worker
  passport: { path: "/paspoort", page: "F1", kind: "app" },
  intake: { path: "/paspoort/intake", page: "F2", kind: "app" },
  jobs: { path: "/klussen", page: "F3", kind: "app" },
  job: { path: "/klussen/:id", page: "F4", kind: "app" },
  jobCrewHire: { path: "/klussen/:id/meenemen", page: "E6", kind: "app" },
  jobRole: { path: "/klussen/:id/rol/:roleId", page: "E11", kind: "app" },
  availability: { path: "/beschikbaarheid", page: "F5", kind: "app" },
  ownTerms: { path: "/paspoort/voorwaarden", page: "F6", kind: "app" },
  myInquiries: { path: "/mijn-uitvragen", page: "F7", kind: "app" },
  myInquiry: { path: "/mijn-uitvragen/:id", page: "F8", kind: "app" },
  clients: { path: "/opdrachtgevers", page: "F9", kind: "app" },
  client: { path: "/opdrachtgevers/:id", page: "F9", kind: "app" },

  // J5 Planbord (P.15): who stands where in a week, over all projects. ?week= holds the Monday, so a link keeps the week.
  planBoard: { path: "/planning", page: "J5", kind: "app" },

  // J9 Terugblik (P.16): after a job both sides say how the work went. No place in the menu (J9 2): the notification
  // Hoe ging het? leads to /terugblik/:id with the id of the job. These paths never change once a mail is sent.
  reviews: { path: "/terugblik", page: "J9", kind: "app" },
  review: { path: "/terugblik/:id", page: "J9", kind: "app" },

  // J. Crew leveren (PAGINALIJST, ARCHITECTUUR 3.89). A mail of a request leads to /aanvragen/:id: that path never
  // changes once a mail is sent with it. Persoon inhuren on a phone (E6 under a request) and Beschikbaarheid (J15)
  // came with P.13b; /crew/beschikbaarheid stands before /crew/:id.
  crewRequests: { path: "/aanvragen", page: "J11", kind: "app" },
  crewRequestHire: { path: "/aanvragen/:id/inhuren", page: "E6", kind: "app" },
  crewRequest: { path: "/aanvragen/:id", page: "J12", kind: "app" },
  crew: { path: "/crew", page: "J13", kind: "app" },
  crewAvailability: { path: "/crew/beschikbaarheid", page: "J15", kind: "app" },
  crewMember: { path: "/crew/:id", page: "J14", kind: "app" },

  // G. For everyone
  agenda: { path: "/agenda", page: "G1", kind: "app" },
  signing: { path: "/ondertekenen", page: "G2", kind: "app" },
  signingDocument: { path: "/ondertekenen/document/:id", page: "G2", kind: "app" },
  notifications: { path: "/meldingen", page: "G3", kind: "app" },
  // Berichten (J8, P.14). A notification and a mail lead to /berichten/:soort/:id, with soort project (the project id),
  // klus (the booking id), persoon or bedrijf (the conversation id). These paths never change once a mail is sent.
  messages: { path: "/berichten", page: "J8", kind: "app" },
  conversation: { path: "/berichten/:soort/:id", page: "J8", kind: "app" },

  // H. Settings
  settings: { path: "/instellingen", page: "H1", kind: "app" },
  settingsOrg: { path: "/instellingen/onderneming", page: "H2", kind: "app" },
  settingsTeam: { path: "/instellingen/team", page: "H3", kind: "app" },
  settingsModules: { path: "/instellingen/modules", page: "H4", kind: "app" },
  settingsNotifications: { path: "/instellingen/meldingen", page: "H5", kind: "app" },
  settingsCalendar: { path: "/instellingen/agenda-koppeling", page: "H6", kind: "app" },
  settingsPrivacy: { path: "/instellingen/privacy", page: "H7", kind: "app" },
  settingsRoles: { path: "/instellingen/rollen", page: "H8", kind: "app" },
  settingsRoleNew: { path: "/instellingen/rollen/nieuw", page: "H8", kind: "app" },
  settingsRole: { path: "/instellingen/rollen/:roleId", page: "H8", kind: "app" },

  // T. Our own admin, only for the admin of Kordis (ARCHITECTUUR 3.46). The other pages come with MB.
  admin: { path: "/beheer", page: "T1", kind: "app" },
  adminVisits: { path: "/beheer/bezoek", page: "T4", kind: "app" },
  adminErrors: { path: "/beheer/fouten", page: "T6", kind: "app" },
  adminReports: { path: "/beheer/meldingen", page: "T2", kind: "app" },
  adminNewsletter: { path: "/beheer/nieuwsbrief", page: "T7", kind: "app" },
  adminAdmins: { path: "/beheer/beheerders", page: "T8", kind: "app" },
  adminSettings: { path: "/beheer/instellingen", page: "T9", kind: "app" },
  adminCertificates: { path: "/beheer/certificaten", page: "T3", kind: "app" },
  adminPosts: { path: "/beheer/berichten", page: "T5", kind: "app" },
  adminPostNew: { path: "/beheer/berichten/nieuw", page: "T5", kind: "app" },
  adminPost: { path: "/beheer/berichten/:folder/:slug", page: "T5", kind: "app" },
} as const satisfies Record<string, RouteDefinition>;

export type RouteKey = keyof typeof paths;
type PathOf<K extends RouteKey> = (typeof paths)[K]["path"];

type ParamNames<P extends string> = P extends `${string}:${infer Name}/${infer Rest}`
  ? Name | ParamNames<`/${Rest}`>
  : P extends `${string}:${infer Name}`
    ? Name
    : never;

export type RouteParams<K extends RouteKey> = Record<ParamNames<PathOf<K>>, string>;

type HrefArgs<K extends RouteKey> = [ParamNames<PathOf<K>>] extends [never] ? [] : [params: RouteParams<K>];

/** The address of a page. The parameters follow from the path: a missing one is a type error. */
export function href<K extends RouteKey>(key: K, ...args: HrefArgs<K>): string {
  const params = (args[0] ?? {}) as Record<string, string>;
  return paths[key].path.replace(/:(\w+)/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined || value === "") throw new Error(`href(${key}): missing ${name}`);
    return encodeURIComponent(value);
  });
}

/** The path as the framework wants it in routes.ts: without the leading slash. */
export function routePath(key: RouteKey): string {
  return paths[key].path.slice(1);
}

/** Site and legal pages are prerendered (ARCHITECTUUR 3.1). */
export function isPrerendered(key: RouteKey): boolean {
  const { kind } = paths[key];
  return kind === "site" || kind === "legal";
}

const prerenderedPaths = new Set<string>((Object.keys(paths) as RouteKey[]).filter(isPrerendered).map((key) => paths[key].path));

/** For react-router.config.ts: keeps the static paths that belong to a prerendered page. */
export function isPrerenderedPath(path: string): boolean {
  return prerenderedPaths.has(path === "" ? "/" : path);
}

/**
 * The files for search engines and readers (ARCHITECTUUR 3.33). They are no page, so they are not in
 * the register of pages above, and have no code from PAGINALIJST. Built in advance like the site.
 */
export const files = {
  sitemap: "/sitemap.xml",
  feed: "/feed.xml",
  robots: "/robots.txt",
} as const;
