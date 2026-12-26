// The shell of the app of step 0.6 in the catalogue: the rail for each kind of company, with every part
// (built or not), the switcher, PageShell and HireGate. Only in npm run dev.
import "~/core/i18n/app";
import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { createQueryClient } from "~/core/data/queryClient";
import type { ActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import type { HireState } from "~/core/auth/hire";
import { AccountMenu, PageShell, PageTabs, ShellProvider, TopBar, usePageTitle } from "~/core/layout";
import { Button, InlineNotice } from "~/core/ui";
import { AppRail } from "~/app/AppRail";
import { buildNavigation } from "~/app/navigation";

const company: ActiveParty = {
  orgId: "a1",
  name: "Stagelight BV",
  kind: "company",
  canHostProjects: true,
  role: "owner",
  entitlements: ["core"],
};
const examples: Array<{
  title: string;
  party: ActiveParty;
  parties?: ActiveParty[];
}> = [
  {
    title: "Bedrijf, eigenaar, met twee ondernemingen",
    party: company,
    parties: [
      company,
      {
        ...company,
        orgId: "z1",
        name: "Mark de Wit Licht",
        kind: "sole_trader",
        canHostProjects: false,
      },
    ],
  },
  { title: "Bedrijf, medewerker", party: { ...company, role: "employee" } },
  {
    title: "Zzp'er",
    party: {
      ...company,
      orgId: "z1",
      name: "Mark de Wit Licht",
      kind: "sole_trader",
      canHostProjects: false,
      entitlements: [],
    },
  },
  {
    title: "Zzp'er die zelf inhuurt",
    party: {
      ...company,
      orgId: "z1",
      name: "Mark de Wit Licht",
      kind: "sole_trader",
      canHostProjects: true,
      entitlements: [],
    },
  },
];

function RailExample({
  party,
  parties,
}: {
  party: ActiveParty;
  parties?: ActiveParty[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="h-[560px] overflow-hidden rounded-lg border border-border-subtle [&_aside]:h-full">
      <AppRail
        party={party}
        parties={parties ?? [party]}
        onSwitch={() => undefined}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        items={buildNavigation(party)}
        counts={{ signatures: 3, dossiers_open: 2 }}
      />
    </div>
  );
}

const gates: Array<[string, HireState | null]> = [
  ["mag maken", { canHire: true }],
  ["zzp'er, gratis dossiers over", { canHire: true, freeLeft: 3 }],
  ["de pilot is afgelopen", { canHire: false, reason: "pilot_ended" }],
  ["het abonnement is gestopt", { canHire: false, reason: "cancelled" }],
  ["de gratis dossiers zijn op", { canHire: false, reason: "free_used" }],
  ["laden", null],
];

/** Sets a title, as a page does, so the path in the top bar shows two steps. */
function TitleExample() {
  usePageTitle("Andre Rieu, Maastricht");
  return <p className="m-0 p-4 text-[13px] text-text-muted">De pagina zet haar titel in het pad.</p>;
}

/** AppRail asks whether you may into the admin (B.4); the catalogue gives it a client of its own. */
const catalogueClient = createQueryClient();

export function AppShellCatalog() {
  return (
    <QueryClientProvider client={catalogueClient}>
      <div className="flex flex-col gap-10">
        <section className="flex flex-col gap-4">
          <h2 className="m-0 text-[20px] font-semibold">
            De rail (elk onderdeel, ook wat nog niet gebouwd is)
          </h2>
          <div className="flex flex-wrap gap-6">
            {examples.map((example) => (
              <div key={example.title} className="flex flex-col gap-2">
                <p className="m-0 text-[13px] text-text-muted">
                  {example.title}
                </p>
                <RailExample party={example.party} parties={example.parties} />
              </div>
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="m-0 text-[20px] font-semibold">De bovenbalk (D.5: pad, +, je account)</h2>
          <ShellProvider>
            <div className="overflow-visible rounded-lg border border-border-subtle">
              <TopBar
                section={{ label: "Projecten", href: "/_dev/ui" }}
                newActions={[
                  { label: "Project aanmaken", href: "/_dev/ui" },
                  { label: "Uitvraag maken", href: "/_dev/ui" },
                ]}
                account={<AccountMenu name="Pascal Meers" settingsHref="/_dev/ui" onSignOut={() => undefined} />}
              />
              <TitleExample />
            </div>
          </ShellProvider>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="m-0 text-[20px] font-semibold">PageShell</h2>
          <div className="rounded-lg border border-border-subtle bg-surface-sunken">
            <PageShell
              title="Lowlands 2027"
              subtitle="16 tot en met 21 augustus · Biddinghuizen"
              back={{ label: "Projecten", href: "/_dev/ui" }}
              notice={<InlineNotice title="Dit project is gearchiveerd." />}
              primaryAction={{
                label: "Persoon toevoegen",
                disabled: true,
                disabledReason: "Het project is gearchiveerd.",
              }}
              secondaryAction={{ label: "Bewerken", onClick: () => undefined }}
              tabs={
                <PageTabs
                  label="Onderdelen van het project"
                  tabs={[
                    { key: "overview", label: "Overzicht", href: "/_dev/ui" },
                    {
                      key: "people",
                      label: "Mensen",
                      count: 14,
                      href: "/_dev/ui/mensen",
                    },
                  ]}
                />
              }
            >
              <p className="m-0 text-[14px] text-text-secondary">
                De inhoud van de pagina.
              </p>
            </PageShell>
          </div>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="m-0 text-[20px] font-semibold">HireGate</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {gates.map(([label, state]) => (
              <div key={label} className="flex flex-col gap-2">
                <p className="m-0 text-[13px] text-text-muted">{label}</p>
                <HireGate state={state}>
                  <Button variant="primary">Project toevoegen</Button>
                </HireGate>
              </div>
            ))}
          </div>
        </section>
      </div>
    </QueryClientProvider>
  );
}
