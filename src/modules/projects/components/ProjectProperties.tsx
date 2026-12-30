// The properties of a project next to Opzet (KORDIS-DESIGN 11.4, ARCHITECTUUR 3.116): the same facts as the
// head, in blocks that fold away. Wijzigen opens the form, as Bewerken in the menu does. Only from 1024 pixels;
// on a phone and a small laptop the line under the name carries them.
import "~/core/i18n/projects";
import { useNavigate } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ProjectStand, PropertiesPanel, type PropertiesBlock } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { canConfirmClient, ClientConfirmedButton } from "~/modules/projects/components/ClientConfirmedButton";
import {
  countryKey,
  isWorkCountry,
  leadName,
  type Project,
} from "~/modules/projects/projects";

export function ProjectProperties({ project }: { project: Project }) {
  const text = useText();
  const navigate = useNavigate();
  const edit = project.archivedAt
    ? undefined
    : () => void navigate(href("projectEdit", { id: project.id }));
  const country = isWorkCountry(project.countryCode)
    ? text(countryKey(project.countryCode))
    : project.countryCode;
  const row = (label: string, value: string | null) =>
    value ? [{ label, value }] : [];
  const blocks: PropertiesBlock[] = [
    {
      key: "where",
      title: text("project.period"),
      onEdit: edit,
      footer: canConfirmClient(project) ? <ClientConfirmedButton project={project} /> : undefined,
      rows: [
        ...(project.archivedAt ? [] : [{ label: text("project.stand"), value: <ProjectStand {...project} tip /> }]),
        ...row(text("project.period.from"), formatDay(project.startsOn)),
        ...row(text("project.period.to"), formatDay(project.endsOn)),
        ...row(text("project.location"), project.locationName),
        ...row(text("project.city"), project.city),
        ...row(text("project.country"), country),
        ...row(text("project.reference"), project.reference),
        ...row(text("project.endClient"), project.clientName),
      ],
    },
  ];
  if (project.leads.length > 0) {
    blocks.push({
      key: "leads",
      title: text("project.leads"),
      onEdit: edit,
      rows: [
        {
          label: text("project.name"),
          value: project.leads.map(leadName).join(", "),
        },
      ],
    });
  }
  if (project.contact) {
    const c = project.contact;
    blocks.push({
      key: "contact",
      title: text("project.contact"),
      onEdit: edit,
      rows: [
        ...row(text("project.name"), c.name),
        ...row(text("project.contact.phone"), c.phone),
        ...row(text("project.contact.email"), c.email),
      ],
    });
  }
  return <PropertiesPanel blocks={blocks} />;
}
