// Every page of Kordis per kind of visitor, in the order we finish them (Pascal, 31-12), with links to open each
// one on the laptop, on the live site and in the proef. Only in npm run dev, at /_dev/paginas.
// A page that is finished: set its state here, in the same step.
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { getSupabase } from "~/core/data/supabase";
import { href, paths, type RouteKey } from "~/core/routing/paths";

const live = "https://kordis-iota.vercel.app";
const proef = "http://localhost:4180";

/** done: built as the proef. busy: partly built. todo: works, still in the old form. new: not there yet. */
type State = "done" | "busy" | "todo" | "new";
const stateText: Record<State, string> = { done: "Klaar", busy: "Mee bezig", todo: "Nog in de oude vorm", new: "Bestaat nog niet" };

interface PageRow {
  name: string;
  state: State;
  /** The step of the OMBOUWPLAN. */
  step?: string;
  route?: RouteKey;
  /** The proef, without .html. */
  proef?: string;
  params?: Record<string, string>;
  note?: string;
}

interface PageGroup {
  id: string;
  title: string;
  lead: string;
  pages: PageRow[];
}

const mail = "Opent alleen met de link uit een mail";

const groups: PageGroup[] = [
  {
    id: "publiek",
    title: "Publiek",
    lead: "Iedereen kan deze pagina's openen, zonder in te loggen.",
    pages: [
      { name: "Home", route: "home", state: "done", step: "O.16", proef: "bezoeker/home-F" },
      { name: "Functies", route: "features", state: "done", step: "O.18" },
      { name: "Mensen en dossiers", route: "featuresPeople", state: "done", step: "O.19" },
      { name: "Planning", route: "featuresPlanning", state: "done" },
      { name: "Prijzen", route: "pricing", state: "done", proef: "bezoeker/prijzen-modellen" },
      { name: "Veelgestelde vragen", route: "faq", state: "done" },
      { name: "Contact", route: "contact", state: "done" },
      { name: "Aanmelden voor de pilot", route: "pilot", state: "done" },
      { name: "Voor bedrijven", route: "forCompanies", state: "done" },
      { name: "Voor zzp'ers", route: "forWorkers", state: "done" },
      { name: "Met een eigen ploeg", route: "ownCrew", state: "done" },
      { name: "Backstage", route: "blog", state: "done" },
      { name: "Een artikel", route: "blogPost", params: { slug: "waarom-kordis-er-is" }, state: "done" },
      { name: "Voorwaarden", route: "terms", state: "done" },
      { name: "Privacy", route: "privacy", state: "done" },
      { name: "Impressum", route: "imprint", state: "done" },
      { name: "Verwerkersovereenkomst", route: "dpa", state: "done" },
      { name: "Cookies", route: "cookies", state: "done" },
      { name: "Inloggen", route: "login", state: "done", step: "O.30", proef: "bezoeker/inloggen-versies", note: "Ben je ingelogd, dan ga je door naar Start" },
      { name: "Registreren", route: "register", state: "done", step: "O.30" },
      { name: "Wachtwoord vergeten", route: "forgotPassword", state: "done", step: "O.30" },
      { name: "Uitnodiging voor een team", route: "linkInvite", params: { token: "voorbeeld" }, state: "done", step: "O.32", note: mail },
      { name: "Kennismaken", route: "linkIntro", params: { token: "voorbeeld" }, state: "done", step: "O.33", note: mail },
      { name: "Ondertekenen via een link", route: "linkSign", params: { token: "voorbeeld" }, state: "done", step: "O.34", note: mail },
      { name: "Uitvraag via een link", route: "linkInquiry", params: { token: "voorbeeld" }, state: "done", step: "O.35", note: mail },
      { name: "Klus via een link", route: "linkJob", params: { token: "voorbeeld" }, state: "done", step: "O.36", note: mail },
    ],
  },
  {
    id: "bedrijf",
    title: "Bedrijf",
    lead: "Log in als bedrijf. Een pagina van een project of dossier opent met je nieuwste.",
    pages: [
      { name: "Startpunt", route: "start", state: "done", step: "O.43", proef: "bedrijf/startpunt" },
      { name: "Projecten", route: "projects", state: "done", step: "O.44", proef: "bedrijf/projecten" },
      { name: "Project aanmaken", route: "projectNew", state: "done", step: "O.45", proef: "bedrijf/project-aanmaken" },
      { name: "Project bewerken", route: "projectEdit", state: "done", step: "O.45", proef: "bedrijf/project-bewerken" },
      { name: "Project, Opzet", route: "projectRoles", state: "done", step: "O.47", proef: "bedrijf/project-opzet" },
      { name: "Project, verplaatsen of laten vervallen", route: "projectRoles", state: "done", step: "O.47b", proef: "bedrijf/project-wijzigen" },
      { name: "Een rol", route: "projectRole", state: "done", step: "O.48", proef: "bedrijf/rol" },
      { name: "Project, Uitvragen", route: "projectAsk", state: "done", step: "O.49", proef: "bedrijf/project-uitvragen" },
      { name: "Project, Inplannen", route: "projectTeam", state: "done", step: "O.50", proef: "bedrijf/project-inplannen" },
      { name: "Project, Dossiers", route: "projectDossiers", state: "done", step: "O.53b", proef: "bedrijf/project-dossiers" },
      { name: "Project, Kosten", route: "projectCosts", state: "done", step: "O.54", proef: "bedrijf/project-kosten" },
      { name: "Project, Chat", route: "projectChat", state: "done", step: "O.55", proef: "bedrijf/project-chat" },
      { name: "Project, Historie", route: "projectHistory", state: "done", step: "O.55", proef: "bedrijf/project-historie" },
      { name: "Agenda", route: "agenda", state: "done", step: "O.57", proef: "bedrijf/agenda" },
      { name: "Planbord", route: "planBoard", state: "done", step: "O.58", proef: "bedrijf/planbord" },
      { name: "Netwerk", route: "network", state: "todo", step: "O.59", proef: "bedrijf/netwerk" },
      { name: "Een persoon in je netwerk", route: "networkPerson", state: "todo", step: "O.60", proef: "bedrijf/persoon" },
      { name: "Eigen personeel", route: "networkStaff", state: "todo", step: "O.61", proef: "bedrijf/netwerk-personeel" },
      { name: "Een medewerker", state: "new", step: "O.61", proef: "bedrijf/medewerker" },
      { name: "Dossiers", route: "dossiers", state: "todo", step: "O.62", proef: "bedrijf/dossiers" },
      { name: "Een dossier", route: "dossier", state: "todo", step: "O.62", proef: "bedrijf/dossier" },
      { name: "Dossier afronden", route: "dossierComplete", state: "done", step: "O.62", proef: "bedrijf/dossier-afronden" },
      { name: "Te ondertekenen", route: "signing", state: "todo", step: "O.63", proef: "bedrijf/tekenen" },
      { name: "Paspoort", route: "passport", state: "todo", step: "O.63", proef: "bedrijf/paspoort" },
      { name: "Berichten", route: "messages", state: "todo", step: "O.64", proef: "bedrijf/berichten" },
      { name: "Meldingen", route: "notifications", state: "todo", step: "O.64", proef: "bedrijf/meldingen" },
      { name: "Instellingen", route: "settings", state: "todo", step: "O.65", proef: "bedrijf/instellingen" },
      { name: "Help", state: "new", step: "O.66", proef: "bedrijf/help" },
    ],
  },
  {
    id: "zzp",
    title: "Zzp'er",
    lead: "Log in als zzp'er om de app te zien. De proef opent altijd.",
    pages: [
      { name: "Startpunt", route: "start", state: "todo", step: "O.67", proef: "sven/startpunt" },
      { name: "Uitvragen", route: "myInquiries", state: "todo", step: "O.68", proef: "sven/uitvragen" },
      { name: "Een uitvraag beantwoorden", route: "myInquiry", state: "todo", step: "O.68", proef: "sven/uitvraag" },
      { name: "Voorwaarden", route: "ownTerms", state: "todo", step: "O.70", proef: "sven/voorwaarden" },
      { name: "Klussen", route: "jobs", state: "todo", step: "O.71", proef: "sven/klussen" },
      { name: "Een klus", route: "job", state: "todo", step: "O.71", proef: "sven/klus" },
      { name: "Agenda", route: "agenda", state: "todo", step: "O.73", proef: "sven/agenda" },
      { name: "Opdrachtgevers", route: "clients", state: "todo", step: "O.77", proef: "sven/opdrachtgevers" },
      { name: "Paspoort", route: "passport", state: "todo", step: "O.78", proef: "sven/paspoort" },
      { name: "Berichten", route: "messages", state: "todo", step: "O.78", proef: "sven/berichten" },
      { name: "Te ondertekenen", route: "signing", state: "todo", step: "O.78", proef: "sven/tekenen" },
      { name: "Meldingen", route: "notifications", state: "todo", step: "O.78", proef: "sven/meldingen" },
      { name: "Instellingen", route: "settings", state: "todo", step: "O.79", proef: "sven/instellingen" },
      { name: "Help", state: "new", step: "O.79", proef: "sven/help" },
    ],
  },
  {
    id: "zzp-met-crew",
    title: "Zzp'er met crew",
    lead: "Log in als zzp'er die crew levert. De proef opent altijd.",
    pages: [
      { name: "Startpunt", route: "start", state: "todo", step: "O.81", proef: "alexandra/startpunt" },
      { name: "Crew", route: "crew", state: "todo", step: "O.82", proef: "alexandra/crew" },
      { name: "Uitvragen", route: "crewRequests", state: "todo", step: "O.83", proef: "alexandra/uitvragen" },
      { name: "Een aanvraag: doorvragen en namen sturen", route: "crewRequest", state: "todo", step: "O.83", proef: "alexandra/uitvraag" },
      { name: "Voorwaarden", route: "networkSuppliers", state: "todo", step: "O.85", proef: "alexandra/voorwaarden" },
      { name: "Klussen", route: "jobs", state: "todo", step: "O.86", proef: "alexandra/klussen" },
      { name: "Een klus", route: "job", state: "todo", step: "O.86", proef: "alexandra/klus" },
      { name: "Agenda", route: "agenda", state: "todo", step: "O.86", proef: "alexandra/agenda" },
      { name: "Opdrachtgevers", route: "clients", state: "todo", step: "O.86", proef: "alexandra/opdrachtgevers" },
      { name: "Dossiers van je mensen", route: "dossiers", state: "todo", step: "O.87", proef: "alexandra/dossiers" },
      { name: "Een dossier", route: "dossier", state: "todo", step: "O.87", proef: "alexandra/dossier" },
      { name: "Paspoort", route: "passport", state: "todo", step: "O.88", proef: "alexandra/paspoort" },
      { name: "Berichten", route: "messages", state: "todo", step: "O.88", proef: "alexandra/berichten" },
      { name: "Te ondertekenen", route: "signing", state: "todo", step: "O.88", proef: "alexandra/tekenen" },
      { name: "Meldingen", route: "notifications", state: "todo", step: "O.88", proef: "alexandra/meldingen" },
      { name: "Instellingen", route: "settings", state: "todo", step: "O.88", proef: "alexandra/instellingen" },
      { name: "Help", state: "new", step: "O.88", proef: "alexandra/help" },
      { name: "Iemand uit de crew: startpunt", route: "start", state: "todo", step: "O.89", proef: "anna/startpunt" },
      { name: "Iemand uit de crew: uitvragen", route: "myInquiries", state: "todo", step: "O.91", proef: "anna/uitvragen" },
      { name: "Iemand uit de crew: klussen", route: "jobs", state: "todo", step: "O.92", proef: "anna/klussen" },
    ],
  },
];

/** The ids for the pages of one record: the newest that the signed-in account may read. */
function useNewest(orgId: string | null) {
  return useQuery({
    queryKey: ["dev-pages", orgId],
    enabled: orgId !== null,
    queryFn: async (): Promise<Partial<Record<RouteKey, Record<string, string>>>> => {
      const client = getSupabase();
      if (!client || !orgId) return {};
      const newest = { ascending: false } as const;
      const [role, project, dossier, person] = await Promise.all([
        client
          .from("project_roles")
          .select("id, project_id")
          .eq("hiring_org_id", orgId)
          .is("archived_at", null)
          .order("created_at", newest)
          .limit(1)
          .maybeSingle(),
        client.from("projects").select("id").eq("org_id", orgId).is("archived_at", null).order("created_at", newest).limit(1).maybeSingle(),
        client.from("dossiers").select("id").order("created_at", newest).limit(1).maybeSingle(),
        client.from("connections").select("id").eq("hiring_org_id", orgId).eq("state", "active").order("created_at", newest).limit(1).maybeSingle(),
      ]);
      const ofProject = project.data ? { id: project.data.id } : undefined;
      const ofDossier = dossier.data ? { id: dossier.data.id } : undefined;
      return {
        projectEdit: ofProject,
        projectRoles: ofProject,
        projectAsk: ofProject,
        projectTeam: ofProject,
        projectDossiers: ofProject,
        projectChat: ofProject,
        projectHistory: ofProject,
        projectRole: role.data ? { id: role.data.project_id, roleId: role.data.id } : undefined,
        dossier: ofDossier,
        dossierComplete: ofDossier,
        networkPerson: person.data ? { id: person.data.id } : undefined,
      };
    },
  });
}

const queryClient = new QueryClient();
const link = "font-medium text-interactive underline underline-offset-4";

function PageList() {
  const active = useActiveParty();
  const party = active.status === "ready" ? active.party : null;
  const newest = useNewest(party?.orgId ?? null);

  const addressOf = (row: PageRow): string | null => {
    if (!row.route) return null;
    const params = row.params ?? newest.data?.[row.route];
    if (!params && paths[row.route].path.includes(":")) return null;
    return (href as (key: RouteKey, params?: Record<string, string>) => string)(row.route, params);
  };

  return (
    <main data-page="dev-pages" className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-3">
        <h1 className="m-0 text-[28px] leading-9 font-semibold">Alle pagina&apos;s</h1>
        <p className="m-0 text-text-secondary">
          In de volgorde waarin we ze afmaken. Laptop is de versie waar nu aan gewerkt wordt, Live is wat online staat, en Proef is hoe het moet worden.
        </p>
        <p className="m-0 text-text-secondary">
          {party ? `Je bent ingelogd voor ${party.name}.` : "Je bent niet ingelogd. Log in om de pagina's van de app te openen."}
        </p>
        <nav aria-label="Groepen" className="flex flex-wrap gap-x-5 gap-y-2">
          {groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} className={link}>
              {group.title}
            </a>
          ))}
        </nav>
      </header>
      {groups.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="flex scroll-mt-6 flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 id={`${group.id}-title`} className="m-0 text-[20px] font-semibold">
              {group.title}
            </h2>
            <span className="text-[14px] text-text-secondary">
              {group.pages.filter((page) => page.state === "done").length} van {group.pages.length} klaar
            </span>
          </div>
          <p className="m-0 text-text-secondary">{group.lead}</p>
          <ul className="m-0 list-none divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface p-0">
            {group.pages.map((page) => {
              const to = addressOf(page);
              return (
                <li key={page.name} className="grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[1fr_190px_210px] sm:items-center">
                  <span className="flex flex-col">
                    <span className="font-medium">{page.name}</span>
                    {(page.note || (page.route && !to)) && (
                      <span className="text-[13px] text-text-secondary">{page.note ?? "Open er een vanuit de lijst in de app"}</span>
                    )}
                  </span>
                  <span className="text-[14px] text-text-secondary">
                    {stateText[page.state]}
                    {page.step && `, ${page.step}`}
                  </span>
                  <span className="grid grid-cols-3 text-[14px]">
                    <span>
                      {to && (
                        <Link to={to} target="_blank" className={link} aria-label={`${page.name} op de laptop`}>
                          Laptop
                        </Link>
                      )}
                    </span>
                    <span>
                      {to && (
                        <a href={live + to} target="_blank" rel="noreferrer" className={link} aria-label={`${page.name} live`}>
                          Live
                        </a>
                      )}
                    </span>
                    <span>
                      {page.proef && (
                        <a href={`${proef}/${page.proef}.html`} target="_blank" rel="noreferrer" className={link} aria-label={`${page.name} in de proef`}>
                          Proef
                        </a>
                      )}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

/** Outside the shell of the app, so it also opens signed out. */
export default function PagesPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <PageList />
    </QueryClientProvider>
  );
}
