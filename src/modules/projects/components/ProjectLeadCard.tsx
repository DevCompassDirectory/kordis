// Wie er leidt, next to Opzet (O.47a): who leads the project in Kordis and who people call on location (3.98). The same
// person stands there once.
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Avatar, Button, Card, cx, focusRing, InfoTip } from "~/core/ui";
import { leadName, type Project, type ProjectContact } from "~/modules/projects/projects";

const same = (a: string | null, b: string) => a?.trim().toLowerCase() === b.trim().toLowerCase();

export function ProjectLeadCard({ project }: { project: Project }) {
  const text = useText();
  const contact = project.contact;
  const leads = project.leads.map(leadName);
  const people: Array<{ name: string; role: string; contact: ProjectContact | null }> = leads.map((name) => {
    const both = contact !== null && same(contact.name, name);
    return { name, role: text(both ? "project.facts.both" : "project.facts.lead"), contact: both ? contact : null };
  });
  if (contact && !leads.some((name) => same(contact.name, name)))
    people.push({ name: contact.name ?? "", role: text("project.facts.contact"), contact });
  const link = cx("text-text-secondary no-underline hover:text-interactive", focusRing);
  return (
    <Card
      title={text("project.facts.leads")}
      tip={<InfoTip text={text("project.facts.leads.tip")} />}
      as="h2"
      region
      action={
        project.archivedAt ? undefined : (
          <Button size="sm" href={href("projectEdit", { id: project.id })}>
            {text("common.edit")}
          </Button>
        )
      }
    >
      {people.length === 0 ? (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("project.facts.leads.none")}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {people.map((person, index) => (
            <li key={index} className="flex items-start gap-3">
              <Avatar name={person.name} size="md" />
              <div className="flex min-w-0 flex-col text-[13px] leading-[19px] text-text-secondary">
                {person.name && <span className="text-[14px] leading-[21px] font-[550] text-text-primary [overflow-wrap:anywhere]">{person.name}</span>}
                <span>{person.role}</span>
                {person.contact?.phone && (
                  <a href={`tel:${person.contact.phone.replace(/[^+\d]/g, "")}`} className={cx(link, "whitespace-nowrap")}>
                    {person.contact.phone}
                  </a>
                )}
                {person.contact?.email && (
                  <a href={`mailto:${person.contact.email}`} className={cx(link, "[overflow-wrap:anywhere]")}>
                    {person.contact.email}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
