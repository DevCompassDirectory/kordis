import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { Avatar } from "~/site/pages/home/Avatar";
import { AskPane } from "~/site/pages/home/panes";
import { chain, coreOrg, coreProject, hireInvite, projectDocument, proof } from "./fixtures";

// The windows of the parts of Mensen en dossiers that had a sketch (A03 9.1), drawn after the screens of
// the app in the world of Festival Zuid. The text next to each says what it shows, so they are hidden from a
// screen reader (SiteWindow without a label).

const row = "flex min-w-0 items-center gap-2.5 border-t border-border-faint py-2.5 first:border-t-0";

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-border-faint py-2.5 first:border-t-0">
      <span className="text-[12.5px] text-text-muted">{label}</span>
      <span className="min-w-0 font-semibold">{children}</span>
    </div>
  );
}

/** De uitvraag: the question of the project, with a yes or no per shift, as on Home. */
export function InquiryWindow() {
  return (
    <SiteWindow title={coreProject.name}>
      <AskPane p={1} live={false} />
    </SiteWindow>
  );
}

/** Iemand inhuren: the invitation as the zzp'er sees it, with the job, the days and the agreement. */
export function HireWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.core.win.hire.title", { org: coreOrg })}>
      <b className="block text-[15px] font-semibold">{coreProject.name}</b>
      <small className="mb-3 block text-[12.5px] text-text-muted">{coreProject.when}</small>
      <Line label={text("site.core.win.hire.role")}>{hireInvite.role}</Line>
      <Line label={text("site.core.win.hire.days")}>{hireInvite.days}</Line>
      <Line label={text("site.core.win.hire.terms")}>{hireInvite.terms}</Line>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-lg bg-interactive px-3 py-1.5 text-[12.5px] font-semibold text-on-interactive">{text("site.core.win.hire.accept")}</span>
        <span className="rounded-lg px-3 py-1.5 text-[12.5px] font-semibold text-text-primary ring-1 ring-border-default ring-inset">
          {text("site.core.win.hire.propose")}
        </span>
      </div>
    </SiteWindow>
  );
}

/** Vastleggen en tekenen: the proof that comes with every signature. */
export function ProofWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.core.win.proof")}>
      <Line label={text("site.core.win.proof.who")}>{proof.who}</Line>
      <Line label={text("site.core.win.proof.when")}>{proof.when}</Line>
      <Line label={text("site.core.win.proof.what")}>{proof.what}</Line>
    </SiteWindow>
  );
}

/** Ketens: who comes via a crew supplier, in which role, and whether a required certificate is missing. */
export function ChainWindow() {
  const text = useText();
  return (
    <SiteWindow title={`${coreProject.name} · ${text("site.example.via", { supplier: chain.supplier })}`}>
      {chain.people.map((person) => (
        <div key={person.name} className={row}>
          <Avatar name={person.name} tone="blue" />
          <div className="min-w-0 flex-1">
            <b className="block truncate font-semibold">{person.name}</b>
            <small className="block truncate text-[12px] text-text-muted">{person.role}</small>
            <span
              className={cx(
                "mt-1 inline-block rounded-full text-[11.5px] font-semibold",
                person.missing ? "bg-surface-sunken px-2 py-0.5 text-text-primary ring-1 ring-border-default ring-inset" : "text-text-muted",
              )}
            >
              {text(person.missing ? "site.core.win.chain.missing" : "site.core.win.chain.none")}
            </span>
          </div>
        </div>
      ))}
    </SiteWindow>
  );
}

/** Documenten laten tekenen: one document for everyone on the project, and who signed it. */
export function DocumentsWindow() {
  const text = useText();
  return (
    <SiteWindow title={coreProject.name}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <b className="font-semibold">{projectDocument.name}</b>
        <span className="text-[12.5px] font-semibold text-interactive">
          {text("site.core.win.docs.count", { signed: projectDocument.signedCount, total: projectDocument.total })}
        </span>
      </div>
      {projectDocument.people.map((person) => (
        <div key={person.name} className={row}>
          <Avatar name={person.name} tone={person.signed ? "brand" : "grey"} />
          <b className="min-w-0 flex-1 truncate font-semibold">{person.name}</b>
          <small className={cx("flex-none text-[12px]", person.signed ? "text-text-secondary" : "text-text-muted")}>
            {person.signed ? `${text("site.core.win.docs.signed")} · ${person.signed}` : text("site.core.win.docs.waiting")}
          </small>
        </div>
      ))}
    </SiteWindow>
  );
}
