// The building blocks of step 1.1 in the catalogue (COMPONENTS 9.1). Only in npm run dev; the example
// texts never reach the site.
import { type ReactNode, useState } from "react";
import { HelpLink } from "~/core/content/HelpLink";
import { AutosaveStatus, DocumentRow, UploadField } from "~/core/patterns";
import { AmountInput, DateInput, Field, NumberInput } from "~/core/ui";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-[12px] tracking-[0.07em] text-text-muted uppercase">{title}</h2>
      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface p-6">{children}</div>
    </section>
  );
}

function Inputs() {
  const [day, setDay] = useState<string | null>("2027-06-12");
  const [cents, setCents] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(8);
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field label="Geldig tot" hint={day ?? "leeg"}>
        <DateInput name="validUntil" value={day} onChange={setDay} />
      </Field>
      <Field label="Dagprijs" hint={cents === null ? "leeg" : `${cents} cent`}>
        <AmountInput name="amount" value={cents} onChange={setCents} suffix="per dag" />
      </Field>
      <Field label="Uren per dag" error={count === null ? "Vul een heel getal in." : undefined}>
        <NumberInput name="hours" value={count} onChange={setCount} min={1} max={24} suffix="uur" />
      </Field>
    </div>
  );
}

function Uploads() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <UploadField label="VCA Basis" reason={{ kind: "passport" }} uploading={busy} onSelect={() => setBusy(true)} />
      <UploadField label="Heftruck" reason={{ kind: "role", orgName: "Lichtwerk", roleNames: ["Heftruckchauffeur"] }} onSelect={() => undefined} />
      <UploadField
        label="A1-verklaring"
        reason={{ kind: "country", countryName: "Duitsland", daysBefore: 14 }}
        error="Uploaden is niet gelukt door de verbinding. Wat je hebt ingevuld staat er nog. Probeer het opnieuw."
        onSelect={() => undefined}
      />
    </div>
  );
}

export function PassportBlocksCatalog() {
  const at = "2027-03-02T14:20:00+01:00";
  return (
    <>
      <Section title="DateInput, AmountInput en NumberInput (stap 1.1)">
        <Inputs />
      </Section>
      <Section title="UploadField met FileDropzone, met de drie redenen">
        <Uploads />
      </Section>
      <Section title="DocumentRow">
        <div>
          <DocumentRow
            title="Opdrachtbevestiging Zomerfestival, opbouw"
            kind="agreement"
            status={{ kind: "agreement", state: "awaiting_signature" }}
            signers={[
              { party: { name: "Sanne Jacobs" }, signedAt: at },
              { party: { name: "Mark de Vries" }, signedAt: null },
            ]}
            addedAt={at}
            sizeBytes={214_000}
          />
          <DocumentRow title="Veiligheidsinstructie hoogwerken" kind="safety" status={{ kind: "document", state: "added" }} addedAt={at} sizeBytes={1_800_000} href="#" />
        </div>
      </Section>
      <Section title="AutosaveStatus">
        <div className="flex flex-col gap-2">
          <AutosaveStatus state="saving" />
          <AutosaveStatus state="saved" />
          <AutosaveStatus state="failed" onRetry={() => undefined} />
        </div>
      </Section>
      <Section title="HelpLink (een concept toont niets)">
        <div className="flex flex-col gap-2">
          <HelpLink article="twijfel" />
          <HelpLink article="bestaat-niet" />
        </div>
      </Section>
    </>
  );
}
