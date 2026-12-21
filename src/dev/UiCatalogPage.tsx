// Only in `npm run dev`, never in the build (ARCHITECTUUR 3.15): every primitive with its states,
// to look at in light and dark (COMPONENTS 9.1). The example texts here never reach the site.
import { type ReactNode, useState } from "react";
import { AppPrimitivesCatalog } from "./AppPrimitivesCatalog";
import { PassportBlocksCatalog } from "./PassportBlocksCatalog";
import { AppShellCatalog } from "./AppShellCatalog";
import { LinkPageCatalog } from "./LinkPageCatalog";
import { PatternCatalog } from "./PatternCatalog";
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  ChoiceGroup,
  DefinitionRow,
  Disclosure,
  Field,
  InlineNotice,
  List,
  ListGroup,
  ListRow,
  Select,
  Skeleton,
  Textarea,
  TextInput,
} from "~/core/ui";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-[12px] tracking-[0.07em] text-text-muted uppercase">{title}</h2>
      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface p-6">{children}</div>
    </section>
  );
}

const row = "flex flex-wrap items-center gap-3";

export default function UiCatalogPage() {
  const [theme, setTheme] = useState(() => {
    if (typeof document === "undefined") return "light";
    return document.documentElement.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });
  const [name, setName] = useState("");
  const [kvk, setKvk] = useState("1234");
  const [note, setNote] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [way, setWay] = useState<string | null>("own");
  const [remind, setRemind] = useState(true);

  const switchTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
  };

  return (
    <main data-page="dev-ui" className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="flex items-center gap-4">
        <h1 className="m-0 flex-1 text-[24px] leading-8 font-semibold">Primitives</h1>
        <Button size="sm" onClick={switchTheme}>
          {theme === "dark" ? "Licht" : "Donker"}
        </Button>
      </header>

      <Section title="Button">
        <div className={row}>
          <Button variant="primary">Dossier vastleggen</Button>
          <Button>Concept opslaan</Button>
          <Button variant="ghost">Annuleren</Button>
          <Button variant="danger">Boeking verwijderen</Button>
        </div>
        <div className={row}>
          <Button size="sm">Klein</Button>
          <Button>Standaard</Button>
          <Button size="lg">Groot</Button>
        </div>
        <div className={row}>
          <Button disabled>Uitgeschakeld</Button>
          <Button variant="primary" loading>
            Bezig met vastleggen
          </Button>
          <Button icon="↓">Pdf downloaden</Button>
          <Button href="/start">Een link in Kordis</Button>
        </div>
      </Section>

      <Section title="Card en DefinitionRow">
        <Card title="Boeking" action={<Button size="sm">Bewerken</Button>} footer={<Button>Naar het dossier</Button>}>
          <dl className="m-0">
            <DefinitionRow label="Persoon">Mark de Wit</DefinitionRow>
            <DefinitionRow label="Functie">Lichttechnicus</DefinitionRow>
            <DefinitionRow label="Tarief">€ 47,50 per uur</DefinitionRow>
          </dl>
        </Card>
      </Section>

      <Section title="Field en de velden">
        <Field label="Naam van het project" hint="Zo heet het project in je lijst.">
          <TextInput name="name" value={name} onChange={setName} />
        </Field>
        <Field label="KvK-nummer" error="Een KvK-nummer heeft acht cijfers.">
          <TextInput name="kvk" value={kvk} onChange={setKvk} />
        </Field>
        <Field label="Werkland" locked="Vastgelegd bij het ondertekenen en niet meer te wijzigen.">
          <TextInput name="country" value="Nederland" onChange={() => undefined} />
        </Field>
        <Field label="Toelichting" optional>
          <Textarea name="note" value={note} onChange={setNote} />
        </Field>
        <Field label="Functieprofiel" hint="Bepaalt welke certificaten vereist zijn.">
          <Select
            name="role"
            value={role}
            onChange={setRole}
            options={[
              { value: "light", label: "Lichttechnicus", group: "Techniek" },
              { value: "sound", label: "Geluidstechnicus", group: "Techniek" },
              { value: "rigger", label: "Rigger" },
            ]}
          />
        </Field>
        <Field label="Hoe wordt de opdracht uitgevoerd?">
          <ChoiceGroup
            name="way"
            value={way}
            onChange={setWay}
            options={[
              { value: "own", label: "Zelfstandig, met eigen werkwijze", description: "De opdrachtnemer bepaalt hoe het werk wordt gedaan" },
              { value: "instructed", label: "Volgens instructies van de opdrachtgever", description: "Er wordt aangestuurd op de uitvoering" },
            ]}
          />
        </Field>
        <Checkbox name="remind" checked={remind} onChange={setRemind}>
          Stuur een herinnering 30 dagen voor de vervaldatum
        </Checkbox>
      </Section>

      <Section title="List, ListGroup en ListRow (smaller dan 560 pixels: gestapeld)">
        <List columns={["2fr", "1.5fr", "1fr", "auto"]} header={["Boeking", "Periode", "Tarief", "Dossier"]}>
          <ListGroup title="Augustus" count={3} action={<Button size="sm" variant="ghost">Alles</Button>}>
            <ListRow primary="Mark de Wit · Lichttechnicus" secondary={["17 – 19 aug 2026", "€ 47,50 p/u"]} trailing={<Button size="sm">Concept</Button>} href="/start" />
            <ListRow primary="Sanne Bakker · Rigger" secondary={["16 – 20 aug 2026", "€ 52,00 p/u"]} trailing="Wacht op antwoord" />
            <ListRow primary="Lotte Jansen · Geluidstechnicus" secondary={["18 – 19 aug 2026", "€ 49,00 p/u"]} />
          </ListGroup>
        </List>
      </Section>

      <Section title="Disclosure">
        <Disclosure summary="Bekijk de volledige onderbouwing">
          De werktijden worden door de opdrachtgever bepaald.
        </Disclosure>
        <Disclosure summary="Afgewezen en geannuleerd" defaultOpen>
          Twee personen.
        </Disclosure>
      </Section>

      <Section title="InlineNotice">
        <InlineNotice title="Twee certificaten verlopen binnen 30 dagen" body="Mark de Wit en Sanne Bakker hebben een herinnering ontvangen." />
        <InlineNotice variant="alert" title="De boekingen konden niet worden geladen" body="Controleer je verbinding." action={<Button size="sm">Opnieuw proberen</Button>} />
      </Section>

      <Section title="Avatar en Skeleton">
        <div className={row}>
          <Avatar name="Pascal Vermeer" size="sm" />
          <Avatar name="Mark de Wit" />
          <Avatar name="Sanne Bakker" size="lg" />
        </div>
        <Skeleton shape="pill" />
        <Skeleton shape="text" count={2} />
        <Skeleton shape="row" count={2} />
        <Skeleton shape="card" />
      </Section>

      <AppPrimitivesCatalog />
      <PassportBlocksCatalog />

      <AppShellCatalog />
      <LinkPageCatalog />

      <PatternCatalog />
    </main>
  );
}
