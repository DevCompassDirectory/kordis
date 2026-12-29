// The primitives of step 0.1 in the catalogue (COMPONENTS 9.1). Only in npm run dev; the example texts
// never reach the site. The queries are made by hand, so every state of Async can be seen.
import type { UseQueryResult } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { StickyActionBar } from "~/core/layout/StickyActionBar";
import { ErrorMessage, Forbidden, LineChart, NotFound, ShareBar } from "~/core/patterns";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Async,
  Avatar,
  Badge,
  Checkbox,
  ChoiceGroup,
  Field,
  FormLayout,
  FormWide,
  NumberInput,
  TextInput,
  Pill,
  Card,
  InlineNotice,
  List,
  ListGroup,
  ListRow,
  Select,
  SidePanel,
  SplitButton,
  Tooltip,
  BlockBoundary,
  Button,
  DefinitionRow,
  ConfirmDialog,
  Dropdown,
  EmptyState,
  ErrorState,
  Modal,
  ModalList,
  Skeleton,
  Switch,
  tabPanelProps,
  StepTabs,
  Tabs,
  ToastProvider,
  useToast,
} from "~/core/ui";

function Broken(): never {
  throw new Error("Voorbeeld van een fout in een blok");
}

function SystemFrame({ children }: { children: ReactNode }) {
  return <div className="rounded-md border border-border bg-surface">{children}</div>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-[12px] tracking-[0.07em] text-text-muted uppercase">{title}</h2>
      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface p-6">{children}</div>
    </section>
  );
}

const row = "flex flex-wrap items-center gap-3";
type Stage = "pending" | "error" | "empty" | "data" | "none";

function fakeQuery(stage: Stage): UseQueryResult<string[] | null> {
  return {
    isPending: stage === "pending",
    isError: stage === "error",
    data: stage === "data" ? ["Mark de Wit", "Sanne Bakker"] : stage === "empty" ? [] : stage === "none" ? null : undefined,
    refetch: () => Promise.resolve(),
  } as unknown as UseQueryResult<string[] | null>;
}

function AsyncDemo() {
  const [stage, setStage] = useState<Stage>("pending");
  return (
    <>
      <div className={row}>
        {(["pending", "error", "empty", "data", "none"] as const).map((key) => (
          <Button key={key} size="sm" variant={stage === key ? "primary" : "secondary"} onClick={() => setStage(key)}>
            {key}
          </Button>
        ))}
      </div>
      <Async
        query={fakeQuery(stage)}
        skeleton={<Skeleton shape="row" count={2} />}
        isEmpty={(items) => items.length === 0}
        empty={
          <EmptyState
            icon="▤"
            title="Nog geen boekingen"
            body="Voeg de eerste persoon toe aan dit project."
            action={<Button>Persoon toevoegen</Button>}
          />
        }
      >
        {(items) => (
          <ul className="m-0 pl-5">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </Async>
    </>
  );
}

function ToastButtons() {
  const toast = useToast();
  return (
    <div className={row}>
      <Button onClick={() => toast.confirm("Vastgelegd")}>Melding: gelukt</Button>
      <Button onClick={() => toast.problem("Opslaan is niet gelukt.", { onRetry: () => toast.confirm("Opgeslagen") })}>Melding: niet gelukt</Button>
    </div>
  );
}

export function AppPrimitivesCatalog() {
  const [modal, setModal] = useState(false);
  const [size, setSize] = useState<"narrow" | "default" | "list" | "wide" | null>(null);
  const [remove, setRemove] = useState(false);
  const [confirm, setConfirm] = useState<"ok" | "fail" | null>(null);
  const [tab, setTab] = useState("checklist");
  const [remind, setRemind] = useState(true);
  const [pick, setPick] = useState("niets");
  const [panel, setPanel] = useState(false);
  const [pay, setPay] = useState("uur");
  const [per, setPer] = useState<number | null>(2);
  const [places, setPlaces] = useState<number | null>(null);
  const [hours, setHours] = useState<number | null>(8);
  const [period, setPeriod] = useState<string | null>("alle");
  const [role, setRole] = useState<string | null>(null);
  const [title, setTitle] = useState("");

  return (
    <ToastProvider>
      <Section title="E: Pill, Badge, Avatar (DESIGN 2.6, 4.3, 4.13, 5.4)">
        <div className={row}>
          <Pill tone="brand" dot>Loopt</Pill>
          <Pill dot>Gepland</Pill>
          <Pill tone="alert">Te laat</Pill>
          <Pill>Crew</Pill>
          <Pill>Concept</Pill>
          <span className="inline-flex w-[120px]">
            <Pill tone="brand">Een heel lang label dat afkapt</Pill>
          </span>
          <Badge count={3} label="3 ongelezen" />
          <Badge count={140} label="140 ongelezen" />
          <Avatar name="Pascal Meers" />
          <Avatar name="Sanne de Vries" />
          <Avatar name="Tim Smit" />
          <Badge count={4} variant="soft" />
          <Avatar name="Open plek" shape="open" />
          <Avatar name="Anna Bakker" size="sm" />
          <Avatar name="Anna Bakker" size="bar" />
          <Avatar name="Anna Bakker" size="lg" />
          <Avatar name="Anna Bakker" size="xl" />
        </div>
        <div className={row}>
          <Button variant="primary">Bevestigen</Button>
          <Button>Kiezen</Button>
          <Button size="sm">Klein</Button>
          <Button variant="link">+ Rol</Button>
          <Button variant="link-muted">Alles gelezen</Button>
          <Button variant="danger">Verwijderen</Button>
          <Button variant="primary" size="xl">Meld je aan als pilot</Button>
        </div>
      </Section>

      <Section title="E: velden, stepper en half vinkje (DESIGN 4.5, 11.7, O.7)">
        <FormLayout columns={2}>
          <Field label="Naam van het project" tip={<Tooltip content="Zo heet het project voor iedereen die meedoet."><button type="button" className="grid size-5 place-items-center rounded-full border border-border-default text-[11px] text-text-secondary">?</button></Tooltip>}>
            <TextInput name="title" value={title} onChange={setTitle} />
          </Field>
          <Field label="Uren per dag" hint="De pijltjes voor elk ander getal.">
            <NumberInput name="hours" value={hours} onChange={setHours} min={0} max={24} suffix="uur" />
          </Field>
          <Field label="Per shift">
            <NumberInput name="per" value={per} onChange={setPer} min={1} max={9} look="stepper" suffix="van de rol: 4" />
          </Field>
          <Field label="Plekken" optional>
            <NumberInput name="places" value={places} onChange={setPlaces} min={1} look="stepper" stepperSize="form" />
          </Field>
          <FormWide>
            <Field label="Omschrijving" optional error="Vul dit in.">
              <TextInput name="desc" value="" onChange={() => undefined} />
            </Field>
          </FormWide>
        </FormLayout>
        <div className={row}>
          <NumberInput name="row" value={per} onChange={setPer} min={1} look="stepper" stepperSize="row" />
          <Checkbox name="half" checked={false} onChange={() => undefined} indeterminate>In een groep zetten</Checkbox>
        </div>
      </Section>

      <Section title="v2: SplitButton, Tooltip, ChoiceGroup als rij (DESIGN 4.1, 11.6, 11.7)">
        <div className={row}>
          <SplitButton
            label="Project toevoegen"
            onClick={() => setPick("Project toevoegen")}
            items={[{ label: "Project hergebruiken", onSelect: () => setPick("Project hergebruiken") }]}
          />
          <Tooltip content="16 nodig, 13 bezet, 3 open">
            <Button size="sm">Bezetting</Button>
          </Tooltip>
          <ChoiceGroup
            name="pay"
            layout="row"
            value={pay}
            onChange={setPay}
            options={[
              { value: "dag", label: "Per dag" },
              { value: "uur", label: "Per uur" },
              { value: "vast", label: "Vast bedrag" },
            ]}
            labelledBy="pay-label"
          />
          <span id="pay-label" className="sr-only">Hoe betaal je</span>
        </div>
      </Section>

      <Section title="v2: SidePanel (DESIGN 11.5)">
        <div className={row}>
          <Button onClick={() => setPanel(true)}>Persoon inhuren</Button>
        </div>
        <SidePanel
          open={panel}
          onClose={() => setPanel(false)}
          title="Persoon inhuren"
          footer={<Button variant="primary" onClick={() => setPanel(false)}>Uitnodigen</Button>}
        >
          Een paneel van rechts voor iets langers. De pagina erachter blijft zichtbaar, gedimd.
        </SidePanel>
      </Section>

      <Section title="Async (laden, mislukt, leeg, inhoud, bestaat niet)">
        <AsyncDemo />
      </Section>

      <Section title="EmptyState en ErrorState">
        <EmptyState
          icon="▤"
          title="Nog geen boekingen"
          body="Voeg de eerste persoon toe aan dit project. Het dossier wordt automatisch aangemaakt."
        />
        <ErrorState title="Dit kon niet worden geladen" body="Het ligt aan ons of aan de verbinding." onRetry={() => undefined} />
      </Section>

      <Section title="Modal en ConfirmDialog">
        <div className={row}>
          <Button onClick={() => setModal(true)}>Modal</Button>
          <Button variant="primary" onClick={() => setConfirm("ok")}>
            Vastleggen
          </Button>
          <Button variant="danger" onClick={() => setConfirm("fail")}>
            Verwijderen, mislukt
          </Button>
        </div>
        <Modal
          open={modal}
          onClose={() => setModal(false)}
          title="Over dit dossier"
          footer={<Button onClick={() => setModal(false)}>Sluiten</Button>}
        >
          Een venster onderbreekt alleen voor iets wat niet terug te draaien is.
        </Modal>
        <ConfirmDialog
          open={confirm !== null}
          onClose={() => setConfirm(null)}
          title={confirm === "fail" ? "Boeking verwijderen?" : "Dossier vastleggen?"}
          body="De antwoorden worden onwijzigbaar vastgelegd met jouw naam en het huidige tijdstip."
          confirmVerb={confirm === "fail" ? "Verwijderen" : "Vastleggen"}
          variant={confirm === "fail" ? "danger" : "default"}
          onConfirm={() => new Promise((resolve, reject) => setTimeout(confirm === "fail" ? () => reject(new Error("x")) : resolve, 900))}
        />
      </Section>

      <Section title="E: venster, melding en balk (DESIGN 4.14, 11.5, 11.6, O.10)">
        <div className={row}>
          {(["narrow", "default", "list", "wide"] as const).map((s) => (
            <Button key={s} onClick={() => setSize(s)}>
              {s}
            </Button>
          ))}
          <Button variant="danger" onClick={() => setRemove(true)}>
            Festival Zuid verwijderen
          </Button>
        </div>
        <Modal
          open={size !== null}
          onClose={() => setSize(null)}
          size={size ?? "default"}
          title={`Venster ${size ?? ""}`}
          tip={<Tooltip content="Een venster staat in het midden, op elke breedte."><button type="button" aria-label="Uitleg bij het venster" className="grid size-5 place-items-center rounded-full border border-border-default text-[11px] text-text-secondary">?</button></Tooltip>}
          footer={
            <>
              <Button onClick={() => setSize(null)}>Annuleren</Button>
              <Button variant="primary" onClick={() => setSize(null)}>Dupliceren</Button>
            </>
          }
        >
          <p>Dit gaat mee naar de kopie.</p>
          <p>Alinea's hebben 12 ertussen.</p>
          <div className="mt-3 flex flex-col gap-3">
            <ModalList items={[{ label: "Rollen", value: "3" }, { label: "Dagen en shifts", value: "15 dagen, 15 shifts" }, { label: "Documenten", value: "2" }]} />
            <InlineNotice variant="highlight" title="Mensen en dossiers gaan niet mee" />
          </div>
        </Modal>
        <ConfirmDialog
          open={remove}
          onClose={() => setRemove(false)}
          title="Festival Zuid verwijderen?"
          body="Het project en alles wat eraan hangt gaat weg. Dit kan niet terug."
          confirmVerb="Verwijderen"
          variant="danger"
          confirmText="Festival Zuid"
          onConfirm={() => new Promise((resolve) => setTimeout(resolve, 600))}
        />
        <StickyActionBar summary={{ strong: "0 van 3 beantwoord", muted: "Festival Zuid" }}>
          <Button variant="primary" size="sm">Antwoord versturen</Button>
        </StickyActionBar>
      </Section>

      <Section title="E: keuzelijst (DESIGN 4.5, O.8)">
        <div className={row}>
          <Select
            name="period"
            size="sm"
            label="Periode"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "alle", label: "Alle" },
              { value: "zes", label: "Komende 6 weken" },
              { value: "maand", label: "Deze maand" },
            ]}
          />
          <span className="text-[14px] text-text-secondary">Gekozen: {period}</span>
        </div>
        <FormLayout columns={2}>
          <Field label="Rol">
            <Select
              name="role"
              value={role}
              onChange={setRole}
              options={[
                { value: "light", label: "Lichttechnicus", group: "Techniek" },
                { value: "sound", label: "Geluidstechnicus", group: "Techniek" },
                { value: "stage", label: "Podiumbouwer", group: "Bouw" },
                { value: "rigger", label: "Rigger", group: "Bouw" },
                { value: "fork", label: "Heftruckchauffeur" },
              ]}
            />
          </Field>
          <Field label="Land" locked="Vast na het versturen">
            <Select name="country" value="nl" onChange={() => {}} options={[{ value: "nl", label: "Nederland" }]} />
          </Field>
        </FormLayout>
      </Section>

      <Section title="E: kaarten en rijen (DESIGN 4.4, 4.7, O.9)">
        <Card
          title="Wat op je wacht"
          as="h2"
          region
          count={3}
          tip={<Tooltip content="Wat jij of je team nu moet doen, de oudste bovenaan."><button type="button" aria-label="Uitleg bij Wat op je wacht" className="grid size-5 place-items-center rounded-full border border-border-default text-[11px] text-text-secondary">?</button></Tooltip>}
          flush
          footer={<><Button variant="link" href="/start">Alles bekijken</Button><span>3 van 3</span></>}
        >
          <List columns={["minmax(0,1.4fr)", "minmax(0,1fr)", "auto", "auto"]} bare>
            <ListRow
              primary="Andre Rieu, Maastricht Vrijthof Opbouw en afbouw van het podium aan de noordkant"
              secondary={["Dossier van Sven de Vries tekenen"]}
              aside={{ strong: "vr 12 juni", muted: "nog 4 dagen" }}
              trailing={<Button variant="secondary" size="sm">Tekenen</Button>}
            />
            <ListRow
              primary="Festival Zuid"
              secondary={["Alexandra Vlad zei ja op 3 shifts"]}
              aside={{ strong: "za 13 juni" }}
              trailing={<Button variant="secondary" size="sm">Bekijk</Button>}
            />
            <ListRow primary="Beurs Noord" secondary={["Twee vragen nog open"]} trailing={<Pill tone="neutral">Concept</Pill>} />
          </List>
        </Card>
        <Card title="Shifts per dag" flush>
          <List columns={["minmax(0,1fr)", "auto", "auto"]} bare>
            <ListGroup title="Vrijdag 12 juni" count={2}>
              <ListRow primary="Opbouw" secondary={["08:00 tot 17:00"]} trailing="4 van 6" />
              <ListRow primary="Afbouw" secondary={["18:00 tot 23:00"]} trailing="2 van 2" />
            </ListGroup>
          </List>
        </Card>
        <Card title="Recent" flush>
          <EmptyState variant="line" title="Hier wacht nu niets" />
        </Card>
        <InlineNotice variant="info" title="Festival Zuid heeft nog 6 open plekken" body="In de komende 30 dagen." action={<Button variant="secondary" size="sm">Uitvragen</Button>} />
        <InlineNotice variant="highlight" title="Dit geldt voor alle dagen van het project" />
      </Section>

      <Section title="Dropdown">
        <div className={row}>
          <Dropdown
            trigger="Meer"
            items={[
              { label: "Bewerken", onSelect: () => setPick("Bewerken") },
              { label: "Dupliceren", onSelect: () => setPick("Dupliceren") },
              { label: "Archiveren", onSelect: () => setPick("Archiveren"), danger: true },
            ]}
          />
          <span className="text-[14px] text-text-secondary">Gekozen: {pick}</span>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs
          tabs={[
            { key: "checklist", label: "Checklist" },
            { key: "docs", label: "Documenten", count: 3 },
            { key: "foreign", label: "Buitenland" },
            { key: "history", label: "Historie" },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div {...tabPanelProps(tab)} className="rounded-sm text-[14px] text-text-secondary">
          Het tabblad {tab}.
        </div>
      </Section>

      <Section title="Accordion">
        <Accordion>
          <AccordionItem title="Festival Noord" meta="10-06-2026 tot en met 14-06-2026 · Groningen" aside={<AccordionCount>2 wachten op jou</AccordionCount>}>
            <dl className="m-0">
              <DefinitionRow label="Plekken">18 van de 42 plekken bezet</DefinitionRow>
              <DefinitionRow label="Dossiers">4 van de 12 dossiers compleet</DefinitionRow>
            </dl>
          </AccordionItem>
          <AccordionItem title="Beurs Utrecht" meta="02-09-2026 tot en met 04-09-2026 · Utrecht">
            <dl className="m-0">
              <DefinitionRow label="Plekken">Nog niemand ingehuurd</DefinitionRow>
            </dl>
          </AccordionItem>
        </Accordion>
      </Section>

      <Section title="StepTabs">
        <StepTabs
          label="Stappen van dit project"
          current="team"
          steps={[
            { key: "setup", number: 1, label: "Opzet", question: "Wat heb je nodig?", state: "3 rollen, 4 dagen met 9 shifts", href: "#opzet" },
            { key: "team", number: 2, label: "Inhuur", question: "Wie komt er?", state: "18 van de 42 plekken bezet", waiting: { count: 2, label: "2 wachten op jou" }, href: "#inhuur" },
            { key: "dossiers", number: 3, label: "Dossiers", question: "Is het geregeld?", state: "4 van de 12 dossiers compleet", waiting: { count: 1, label: "1 wacht op jou" }, href: "#dossiers" },
          ]}
        />
      </Section>

      <Section title="Switch">
        <Switch name="remind" checked={remind} onChange={setRemind} label="Herinneringen sturen" />
        <Switch name="off" checked={false} onChange={() => undefined} label="Uit" />
      </Section>

      <Section title="useToast">
        <ToastButtons />
      </Section>

      <Section title="BlockBoundary (een blok met een fout)">
        <BlockBoundary title="Dit deel kon niet laden">
          <Broken />
        </BlockBoundary>
      </Section>

      <Section title="OfflineBar">
        <div role="status" className="border-b border-alert-br bg-surface-sunken px-4 py-2 text-center text-[14px] leading-[22px]">
          Je bent offline. Wat je nu doet, wordt niet opgeslagen.
        </div>
      </Section>

      <Section title="I1 Deze pagina bestaat niet">
        <SystemFrame>
          <NotFound signedIn={false} startHref="/start" homeHref="/" contactHref="/contact" />
        </SystemFrame>
      </Section>

      <Section title="I2 Hier kun je niet bij, met de vier redenen">
        <SystemFrame>
          <Forbidden startHref="/start" reason={{ kind: "role", orgName: "Lichtwerk", ownerName: "Sanne de Vries" }} />
        </SystemFrame>
        <SystemFrame>
          <Forbidden startHref="/start" reason={{ kind: "otherOrg", orgName: "Lichtwerk", activeOrgName: "Mark de Wit", onSwitch: () => undefined }} />
        </SystemFrame>
        <SystemFrame>
          <Forbidden startHref="/start" reason={{ kind: "hiring", modulesHref: "/start" }} />
        </SystemFrame>
        <SystemFrame>
          <Forbidden startHref="/start" reason={{ kind: "module", moduleName: "Planning", modulesHref: "/start" }} />
        </SystemFrame>
      </Section>

      <Section title="LineChart en ShareBar (T4, het bezoek)">
        <div className="max-w-[640px] rounded-md border border-border-subtle bg-surface p-4">
          <LineChart
            label="Voorbeeld: bekeken pagina's per dag"
            data={Array.from({ length: 30 }, (_, i) => ({ day: `2026-12-${String(i + 1).padStart(2, "0")}`, views: [12, 18, 9, 22, 30, 14, 8][i % 7]! + i }))}
          />
          <div className="mt-4 flex flex-col gap-2">
            <ShareBar share={50} />
            <ShareBar share={12.5} />
          </div>
        </div>
      </Section>
      <Section title="I3 Er ging iets mis">
        <SystemFrame>
          <ErrorMessage
            signedIn
            reference="K7Q2M9XA"
            startHref="/start"
            homeHref="/"
            contactHref="/contact"
            onRetry={() => undefined}
          />
        </SystemFrame>
      </Section>
    </ToastProvider>
  );
}
