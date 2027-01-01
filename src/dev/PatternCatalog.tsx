// The patterns of V.2 on /_dev/ui, with their states. Only in development; the values are made up.
import { type ReactNode, useState } from "react";
import { CalendarDays, FolderKanban, Users } from "lucide-react";
import { Button, EmptyState, Pill, Switch } from "~/core/ui";
import {
  Band,
  PairedBarChart,
  SignOffDialog,
  ChartCard,
  DetailHeader,
  DetailLayout,
  MonthCalendar,
  WeekCalendar,
  type CalendarEvent,
  type CalendarLegendItem,
  PropertiesPanel,
  SettingsBlock,
  StatCard,
  StatRow,
  CertificateFlag,
  ClashMark,
  DayGrid,
  DayGridEntry,
  ShiftAvailability,
  WaitingList,
  RoleLabels,
  RolePicker,
  ShiftLine,
  Attribution,
  DeadlineRow,
  FilterBar,
  FilteredEmpty,
  OutcomePill,
  OutcomeSummary,
  PartyLine,
  PersonStepRow,
  QuestionCard,
  SourceNote,
  StatusChip,
  TermsSummary,
  type FilterDef,
  type SourceRef,
  type TermsValues,
  type ViewpointDirection,
} from "~/core/patterns";
import { useListParams } from "~/core/routing/useListParams";
import { personSteps } from "~/core/status/enums";
import { Card, List } from "~/core/ui";

const source: SourceRef = { note: "Afwegingskader Beoordeling arbeidsrelaties", version: "2026.1", lastCheckedAt: "2026-08-01", url: "https://example.org" };
const names = ["Werktijden", "Materiaal", "Inbedding", "Vervanging", "Ondernemersrisico", "Duur", "Meer opdrachtgevers", "Gezag", "Beloning"];
const viewpoints = (employment: number): ViewpointDirection[] =>
  names.map((name, index) => ({ key: name, name, direction: index < employment ? "employment" : "independent" }));
const terms: TermsValues = {
  rateCents: 38000,
  rateUnit: "day",
  hoursPerDay: 10,
  surcharges: { night: { kind: "percent", pct: 150 }, weekend: { kind: "none" }, holiday: { kind: "percent", pct: 200 } },
  travelTimeOwnMinutes: 60,
  travelTimePaidPct: 50,
  travelCost: { kind: "per_km", centsPerKm: 23 },
  lodging: "hotel",
  meals: { breakfast: true, lunch: true, dinner: false },
  cancellation: "Tot 14 dagen voor de klus kosteloos, daarna de helft.",
  paymentTermDays: 30,
  note: "",
};

const filters: FilterDef[] = [
  {
    key: "project",
    kind: "select",
    label: "Project",
    options: [
      { value: "p1", label: "Zomerfestival" },
      { value: "p2", label: "Beurs Utrecht" },
    ],
  },
  { key: "periode", kind: "period", label: "Periode" },
  { key: "ingetrokken", kind: "toggle", label: "Ook ingetrokken dossiers" },
];

// The stand is in the address of /_dev/ui, as on a real list.
function FilterExample() {
  const list = useListParams(filters);
  return (
    <>
      <FilterBar
        searchLabel="Zoek op naam"
        search={list.search}
        onSearch={list.setSearch}
        filters={filters}
        values={list.values}
        onChange={list.set}
        onReset={list.reset}
        action={<Button>Dossier toevoegen</Button>}
      />
      <Card>{list.active ? <FilteredEmpty onReset={list.reset} /> : <p className="m-0 text-text-muted">Kies een filter.</p>}</Card>
    </>
  );
}

function RoleExample() {
  const [roles, setRoles] = useState([
    { id: "r1", name: "stagehand" },
    { id: "r2", name: "rigger" },
  ]);
  const [value, setValue] = useState<string[]>(["r1"]);
  return (
    <RolePicker
      roles={roles}
      value={value}
      onChange={setValue}
      onCreate={async (name) => {
        const id = `r${roles.length + 1}`;
        setRoles((all) => [...all, { id, name }]);
        return { id };
      }}
      createLabel="Nieuwe rol"
      createHint="Een naam is genoeg."
    />
  );
}

function SignOffCatalog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Afmelden voor shifts
      </Button>
      <SignOffDialog
        open={open}
        onClose={() => setOpen(false)}
        canPropose
        shifts={[
          { id: "a1", line: { day: "2027-03-03", startsAt: "2027-03-03T07:00:00Z", endsAt: "2027-03-03T16:00:00Z", name: "Opbouw" } },
          { id: "a2", line: { day: "2027-03-04", startsAt: "2027-03-04T07:00:00Z", endsAt: "2027-03-04T16:00:00Z", name: "Show" } },
        ]}
        onConfirm={async (_ids, proposal) => (proposal?.email.startsWith("zelf") ? "self" : true)}
      />
    </>
  );
}

const calendarEvents: CalendarEvent[] = [
  { key: "lowlands", from: "2027-01-11", to: "2027-01-14", title: "Lowlands", sub: "21 van 31", kind: "project", open: true },
  { key: "fz", from: "2027-01-15", to: "2027-01-19", title: "Festival Zuid", sub: "9 van 15", kind: "voorlopig", open: true },
  { key: "beurs", from: "2027-01-16", to: "2027-01-16", title: "Beurs Dijkman Events", sub: "16 mensen", kind: "project" },
  { key: "ja", from: "2027-01-16", to: "2027-01-17", title: "Opbouw hal 3", sub: "Ja gezegd", kind: "ja" },
  { key: "vraag", from: "2027-01-16", to: "2027-01-16", title: "Afbouw", sub: "Nog geen antwoord", kind: "vraag", static: true },
  { key: "eigen", from: "2027-01-06", to: "2027-01-06", title: "Tandarts", kind: "eigen" },
  { key: "klus", from: "2027-01-25", to: "2027-02-02", title: "Tour Ilse Verhoef", sub: "Klus", kind: "klus", href: "/_dev/paginas" },
];
const calendarLegend: CalendarLegendItem[] = [
  { kind: "project", label: "Vast" },
  { kind: "voorlopig", label: "Optie of voorlopig" },
  { kind: "ja", label: "Ja gezegd, het bedrijf kiest nog" },
  { kind: "vraag", label: "Nog geen antwoord" },
  { kind: "eigen", label: "Je eigen agenda" },
  { kind: "blok", label: "Geblokkeerd" },
  { kind: "open", label: "Nog plekken open" },
];

function CalendarCatalog() {
  const [picked, setPicked] = useState("Niets gekozen");
  const week = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"];
  const month = (
    <MonthCalendar
      month="2027-01"
      today="2027-01-13"
      events={calendarEvents}
      blocked={["2027-01-27", "2027-01-28"]}
      legend={calendarLegend}
      onEvent={(event) => setPicked(event.title)}
      onMore={(day) => setPicked(`Meer op ${day}`)}
    />
  );
  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 text-[14px] text-text-secondary">Gekozen: {picked}</p>
      {month}
      <div className="max-w-[700px]">{month}</div>
      <div className="max-w-[460px]">{month}</div>
      <WeekCalendar
        days={week}
        today="2027-01-13"
        events={calendarEvents}
        blocked={["2027-01-12"]}
        legend={[...calendarLegend.slice(0, 2), calendarLegend[5]!]}
        onEvent={(event) => setPicked(event.title)}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-[13px] leading-5 font-medium text-text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function PatternCatalog() {
  const [value, setValue] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return (
    <>
      <Section title="OutcomePill en StatusChip">
        <div className="flex flex-wrap items-center gap-2">
          <OutcomePill outcome="independent" />
          <OutcomePill outcome="attention" />
          <OutcomePill outcome="doubt" />
          <OutcomePill outcome="attention" size="lg" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status={{ kind: "dossier", state: "draft" }} />
          <StatusChip status={{ kind: "booking", state: "sent" }} />
          <StatusChip status={{ kind: "inquiry_answer", state: "lapsed" }} />
          <StatusChip status={{ kind: "agreement", state: "signed" }} emphasis="solid" />
        </div>
      </Section>

      <Section title="PersonStepRow, alle standen">
        <List columns={["minmax(240px,1fr)", "minmax(200px,auto)", "auto"]} header={["Persoon", "Stand", ""]}>
          {personSteps.map((step) => (
            <PersonStepRow
              key={step}
              person={{ name: "Mark de Wit", orgName: "De Wit Licht", city: "Utrecht" }}
              step={step}
              waitingOn="Mark"
              since="2026-12-01"
              roles={["Lichttechnicus"]}
              days={{ from: "2027-03-02", to: "2027-03-04" }}
              missingRequired={step === "waiting_worker" ? 2 : 0}
              actionHref="/_dev/ui"
            />
          ))}
        </List>
        <List columns={["minmax(200px,1fr)", "auto", "auto"]} header={["Klus", "Stand", ""]}>
          {(["invited", "waiting_worker", "you_lock", "awaiting_signature"] as const).map((step) => (
            <PersonStepRow
              key={step}
              person={{ name: "Podium Noord", city: "Groningen" }}
              step={step}
              waitingOn="Podium Noord"
              viewer="worker"
              actionHref="/_dev/ui"
            />
          ))}
        </List>
      </Section>

      <Section title="DeadlineRow">
        <Card>
          <DeadlineRow kind="certificate" title="VCA Basis" held date="2028-06-01" />
          <DeadlineRow kind="certificate" title="BHV" held date="2027-01-08" requiredFor={{ orgName: "Podium Noord", roles: ["Rigger"] }} />
          <DeadlineRow kind="certificate" title="IPAF" held date="2026-11-01" />
          <DeadlineRow kind="certificate" title="Rigging niveau 2" held={false} date={null} />
          <DeadlineRow kind="insurance" title="Beroepsaansprakelijkheid" held date="2027-02-20" startsOn="2027-03-02" />
          <DeadlineRow kind="foreign_item" title="Limosa" state="to_submit" date="2027-02-25" />
          <DeadlineRow kind="foreign_item" title="SIPSI" state="self_check" date={null} portalUrl="https://example.org" />
          <DeadlineRow kind="foreign_item" title="A1" state="overdue" date="2026-12-10" />
          <DeadlineRow kind="response" title="Uitvraag zomer" date="2027-01-15" />
        </Card>
      </Section>

      <Section title="OutcomeSummary">
        <Card className="max-w-[520px]">
          <OutcomeSummary
            outcome="attention"
            viewpoints={viewpoints(2)}
            roles={["Lichttechnicus"]}
            source={source}
            assessment={{ state: "locked", by: { name: "Pascal Vermeer" }, at: "2026-08-11T12:22:00Z" }}
            detailHref="/_dev/ui"
            size="lg"
          />
        </Card>
        <Card className="max-w-[520px]">
          <OutcomeSummary outcome="independent" viewpoints={viewpoints(0)} roles={["Rigger"]} source={source} assessment={{ state: "draft" }} />
        </Card>
      </Section>

      <Section title="PartyLine, Attribution en SourceNote">
        <PartyLine party={{ name: "Mark de Wit", orgName: "De Wit Licht", city: "Utrecht" }} />
        <PartyLine party={{ name: "Sanne Bakker" }} size="sm" />
        <Attribution verb="signed" by={{ name: "Mark de Wit" }} at="2026-08-11T14:04:00Z" ip="84.24.11.203" />
        <SourceNote source={source} />
      </Section>

      <Section title="QuestionCard">
        <QuestionCard
          number={4}
          total={13}
          viewpointName="Inbedding"
          question="Doet de opdrachtnemer hetzelfde werk als mensen in loondienst bij jou?"
          options={[
            { value: "a", label: "Alleen ingehuurde specialisten doen dit werk" },
            { value: "b", label: "Er zijn eigen mensen met een vergelijkbare taak" },
            { value: "c", label: "Hetzelfde werk als eigen mensen" },
          ]}
          value={value}
          onChange={setValue}
          note={note}
          onNoteChange={setNote}
          hints={["Eigen technici doen de basisopbouw, ingehuurde riggers het werk op hoogte."]}
          source={{ ...source, url: null }}
        />
      </Section>

      <Section title="FilterBar en FilteredEmpty (de filters achter de knop Filter)">
        <FilterExample />
      </Section>

      <Section title="TermsSummary, vol en headline">
        <Card className="max-w-[520px]">
          <TermsSummary terms={terms} origin={{ kind: "standing_agreement", name: "Seizoen 2027", signedAt: "2026-11-02T14:30:00Z" }} />
        </Card>
        <TermsSummary terms={terms} density="headline" />
      </Section>

      <Section title="ShiftLine, RolePicker, RoleLabels en CertificateFlag (Planning)">
        <div className="flex flex-col gap-2">
          <ShiftLine day="2027-03-03" startsAt="2027-03-03T07:00:00Z" endsAt="2027-03-03T16:00:00Z" name="Opbouw" roleName="stagehand" />
          <ShiftLine day="2027-03-03" startsAt="2027-03-03T21:00:00Z" endsAt="2027-03-04T03:00:00Z" name="Afbouw" state="awaiting_times" />
          <ShiftLine day="2027-03-04" startsAt="2027-03-04T11:00:00Z" endsAt="2027-03-04T19:00:00Z" name="Show" state="removed" removedOn="2027-03-01" />
        </div>
        <RoleExample />
        <RoleLabels roles={["stagehand", "rigger", "heftruckchauffeur"]} />
        <div className="flex flex-col gap-1">
          <CertificateFlag state="expired">Een certificaat is verlopen</CertificateFlag>
          <CertificateFlag state="expiring">Een certificaat verloopt binnenkort</CertificateFlag>
          <CertificateFlag state="missing">Voor een van zijn rollen ontbreekt een certificaat</CertificateFlag>
          <CertificateFlag state="not_shared">Deelt zijn paspoort niet</CertificateFlag>
        </div>
      </Section>

      <Section title="StatusChip slot, ClashMark, ShiftAvailability, WaitingList en DayGrid (Inhuur)">
        <div className="flex flex-wrap gap-2">
          {(["open", "invited", "inquired", "requested", "employee", "accepted", "awaiting_times", "crew", "crew_change", "provisional", "signed_off"] as const).map(
            (state) => (
              <StatusChip key={state} status={{ kind: "slot", state }} />
            ),
          )}
        </div>
        <div className="flex flex-col gap-1">
          <ClashMark audience="planner" />
          <ClashMark audience="planner" ownProject={{ id: "p2", name: "Zomerfestival" }} />
        </div>
        <ShiftAvailability
          shifts={[
            { shiftId: "s1", label: <span>Opbouw</span>, state: "can" },
            { shiftId: "s2", label: <span>Show</span>, state: "busy", clash: { audience: "planner" } },
            { shiftId: "s3", label: <span>Afbouw</span>, state: "unknown" },
          ]}
        />
        <WaitingList
          title="Wat op je wacht"
          items={[{ key: "1", text: "Sven heeft nog niet geantwoord op de nieuwe tijden van Opbouw", action: <span>Herinner</span> }]}
        />
        <DayGrid
          label="Per persoon"
          corner="Wie"
          days={["2027-03-03", "2027-03-04"]}
          sections={[
            { key: "staff", label: "Eigen medewerkers", rows: [{ key: "a", name: "Eva de Vries" }] },
            { key: "workers", label: "Zzp'ers", rows: [{ key: "b", name: "Sven Rigging" }] },
          ]}
          rowKey={(r) => r.key}
          rowLabel={(r) => r.name}
          cell={(r, day) =>
            r.key === "a" || day === "2027-03-04" ? (
              <DayGridEntry
                name="Festival Zuid"
                time="08:00 tot 17:00"
                detail="Podiumbouwer"
                title="Festival Zuid · Opbouw 08:00 tot 17:00 · Podiumbouwer · Vast"
                form={r.key === "a" ? "firm" : "provisional"}
              />
            ) : null
          }
        />
      </Section>

      <Section title="v2: Overzicht, Band, StatCard, StatRow en ChartCard (11.2)">
        <Band title="Festival Zuid heeft nog 6 open plekken." body="Vraag je netwerk of een leverancier." action={<Button size="sm">Naar Inplannen</Button>} />
        <StatRow>
          <StatCard label="Lopende projecten" value="4" note="2 deze week" icon={<FolderKanban />} />
          <StatCard label="Open plekken" value="7" note="op 3 projecten" icon={<Users />} />
          <StatCard label="Te ondertekenen" value="2" icon={<CalendarDays />} />
          <StatCard label="Dossiers vastgelegd deze maand" value="12" icon={<FolderKanban />} />
        </StatRow>
        <ChartCard title="Bezetting per week" control={<Pill tone="neutral">Laatste 8 weken</Pill>}>
          <PairedBarChart
            label="Bezetting per week"
            firstLabel="Vast"
            tentativeLabel="Voorlopig"
            secondLabel="Nodig"
            groups={[
              { key: "2", label: "wk 2", first: 24, tentative: 22, second: 62, title: "Week 2: 24 vast, 22 voorlopig, 62 nodig" },
              { key: "3", label: "wk 3", first: 12, second: 20, title: "Week 3: 12 vast, 20 nodig" },
            ]}
          />
        </ChartCard>
      </Section>

      <Section title="v2: Detailpagina, DetailHeader, DetailLayout en PropertiesPanel (11.4)">
        <DetailLayout
          aside={
            <PropertiesPanel
              blocks={[
                {
                  key: "waar",
                  title: "Waar en wanneer",
                  rows: [
                    { label: "Plaats", value: "MECC, Maastricht" },
                    { label: "Dagen", value: "11 tot en met 18 januari 2027" },
                  ],
                  onEdit: () => undefined,
                },
                {
                  key: "leider",
                  title: "Projectleider",
                  rows: [
                    { label: "Naam", value: "Henk Projectleider" },
                    { label: "Telefoon", value: "06 12345678" },
                  ],
                },
                {
                  key: "lang",
                  title: "Een lange waarde",
                  rows: [{ label: "Notitie", value: "Laadperronbreedtebeperkingsafspraakvoorwaarden zonder spatie" }],
                  defaultOpen: false,
                },
              ]}
            />
          }
        >
          <DetailHeader lead="avatar" name="Ilse Verhoef" meta="Verhoef Podiumbouw · Utrecht" actions={<Button variant="primary">Inhuren</Button>} />
          <DetailHeader
            name="Andre Rieu, Maastricht"
            stand={
              <Pill tone="brand" dot>
                Lopend
              </Pill>
            }
            actions={
              <Button size="sm" variant="secondary">
                Chat
              </Button>
            }
            meta="11-01-2027 tot en met 18-01-2027 · MECC, Maastricht"
          />
        </DetailLayout>
      </Section>

      <Section title="v2: Leeg en uit, EmptyState met punten en een schets (11.8)">
        <EmptyState
          title="Crew leveren staat uit"
          body="Zet het aan als je zelf crew levert aan andere bedrijven."
          points={["Aanvragen van bedrijven op een plek", "Je eigen mensen op een plek zetten", "Afspraken per bedrijf"]}
          action={<Button>Aanzetten</Button>}
          sketch={<div className="h-32 rounded-lg border border-dashed border-border-default bg-surface-sunken" />}
        />
      </Section>

      <Section title="v2: Instellingen, SettingsBlock (11.9)">
        <div className="rounded-lg border border-border-subtle bg-surface-raised px-4">
          <SettingsBlock
            title="Mail bij een nieuwe melding"
            description="Je krijgt een mail als iemand op je wacht."
            control={<Switch name="mail" checked onChange={() => undefined} label="Aan" />}
          />
          <SettingsBlock
            title="Donker"
            description="De app in donkere kleuren."
            control={<Switch name="dark" checked={false} onChange={() => undefined} label="Uit" />}
          />
        </div>
      </Section>

      <Section title="SignOffDialog met Iemand voordragen (R.3)">
        <SignOffCatalog />
      </Section>
      <Section title="Kalender, MonthCalendar (O.56)">
        <CalendarCatalog />
      </Section>
    </>
  );
}
