// The link page in the catalogue (0.7, O.31): every state of D00 3 in the card of E, the account on the page
// itself, and the bar at the bottom.
// Only in npm run dev. The whole page, with its frame, is at /uitnodiging/<token>.
import { StickyActionBar } from "~/core/layout/StickyActionBar";
import { InlineAccountStep, LinkPage, type LinkPageState } from "~/core/patterns/link";
import { Button } from "~/core/ui";

const states: Array<[string, LinkPageState]> = [
  ["Laden", { kind: "loading" }],
  ["Verlopen", { kind: "expired", sender: "Mark de Wit", onRequest: async () => true }],
  ["Al gebruikt", { kind: "used", date: "19-12-2026", what: "de uitnodiging geaccepteerd", appHref: "/start" }],
  ["Ingetrokken", { kind: "revoked", sender: "Mark de Wit" }],
  ["Bestaat niet of klopt niet", { kind: "invalid" }],
  ["Te veel pogingen", { kind: "blocked" }],
  ["Ingelogd als een ander", { kind: "otherAccount", intendedFor: "anna@dewit.nl", signedInAs: "mark@dewit.nl", onSwitch: () => undefined }],
  ["Mislukt", { kind: "failed", onRetry: () => undefined }],
];

export function LinkPageCatalog() {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="m-0 text-[22px] font-semibold">De linkpagina (D00)</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {states.map(([title, state]) => (
          <div key={title} className="flex flex-col gap-2">
            <p className="m-0 text-[13px] font-medium text-text-muted">{title}</p>
            <div className="rounded-[16px] border border-border-subtle bg-surface p-6">
              <LinkPage state={state} />
            </div>
          </div>
        ))}
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[13px] font-medium text-text-muted">De balk onderaan</p>
          <div className="rounded-[16px] border border-border-subtle bg-surface-ground p-4">
            <StickyActionBar summary={{ strong: "1 van 3 shifts beantwoord" }} wide="static">
              <Button variant="primary" size="lg">
                Antwoord versturen
              </Button>
            </StickyActionBar>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[13px] font-medium text-text-muted">Eerst een account</p>
          <div className="rounded-[16px] border border-border-subtle bg-surface p-6">
            <InlineAccountStep email="anna@dewit.nl" reason="accept" loginHref="/inloggen" onSubmit={async () => null} />
          </div>
        </div>
      </div>
    </section>
  );
}
