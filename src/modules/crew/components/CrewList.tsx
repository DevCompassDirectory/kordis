// The list of J13 3 as an accordion (ARCHITECTUUR 3.102): per crewlid the name (with his business for a zzp'er), in
// service or zzp'er, his roles, a mark for his certificates when he shares, and the next day he stands on a request.
// On name; Kordis puts nobody first, no stars and no "most worked" (J13 8). Opening a row leads on to J14.
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, RoleLabels } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Accordion, AccordionCount, AccordionItem, Button, DefinitionRow } from "~/core/ui";
import type { CrewRow } from "~/modules/crew/crewMembers";

export function CrewList({ rows }: { rows: CrewRow[] }) {
  if (rows.length === 0) return null;
  return (
    <Accordion>
      {rows.map((row) => (
        <CrewItem key={row.id} row={row} />
      ))}
    </Accordion>
  );
}

function Certificates({ row }: { row: CrewRow }) {
  const text = useText();
  const c = row.certificates;
  if (!c.shared) return <CertificateFlag state="not_shared">{text("crew.row.certificates.notShared")}</CertificateFlag>;
  if (c.expired) return <CertificateFlag state="expired">{text("staff.row.expired")}</CertificateFlag>;
  if (c.missing) return <CertificateFlag state="missing">{text("staff.row.missing")}</CertificateFlag>;
  if (c.expiring) return <CertificateFlag state="expiring">{text("network.row.expiring")}</CertificateFlag>;
  return null;
}

function CrewItem({ row }: { row: CrewRow }) {
  const text = useText();
  const kind = text(row.kind === "employee" ? "crew.kind.employee" : "crew.kind.worker");
  const roles = row.roles.map((r) => r.name);
  const flagged = !row.certificates.shared || row.certificates.expired || row.certificates.missing || row.certificates.expiring;
  return (
    <AccordionItem
      title={row.name}
      meta={[row.businessName, kind, row.invited && row.invitedAt ? text("crew.row.invited", { date: formatDay(row.invitedAt.slice(0, 10)) }) : null].filter(Boolean).join(" · ")}
      aside={flagged ? <AccordionCount><Certificates row={row} /></AccordionCount> : undefined}
    >
      <div data-crew-row={row.id} data-kind={row.kind} className="flex flex-col gap-4">
        <dl className="m-0">
          <DefinitionRow label={text("crew.col.kind")}>{kind}</DefinitionRow>
          <DefinitionRow label={text("crew.col.roles")}>{roles.length > 0 ? <RoleLabels roles={roles} /> : text("crew.row.roles.none")}</DefinitionRow>
          <DefinitionRow label={text("crew.col.certificates")}>{flagged ? <Certificates row={row} /> : text("crewRequests.who.certificates.ok")}</DefinitionRow>
          <DefinitionRow label={text("crew.col.next")}>{row.nextDay ? formatDay(row.nextDay) : text("crew.row.next.none")}</DefinitionRow>
          {!row.invited && (
            <DefinitionRow label={text("crewAsk.crew.col.share")}>
              <span data-crew-share={row.shared === null ? "employee" : row.shared ? "yes" : "no"}>
                {text(row.shared === null ? "crewAsk.crew.share.employee" : row.shared ? "crewAsk.crew.share.yes" : "crewAsk.crew.share.no")}
              </span>
            </DefinitionRow>
          )}
        </dl>
        {row.memberRole === "crew" && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.crewRole.note", { name: row.name })}</p>}
        <div>
          <Button variant="secondary" href={href("crewMember", { id: row.id })}>
            {text("crewRequests.waiting.open")}
          </Button>
        </div>
      </div>
    </AccordionItem>
  );
}
