// One job on the project, in Inhuur (J2 3) or in Dossiers (E4.1 3). In Inhuur the row says whether he comes:
// Concept, Uitgenodigd sinds, a proposal, Geaccepteerd; with Verder, Herinner or Bekijk voorstel. In Dossiers it
// says where his dossier stands, with Afronden, Bekijk en leg vast, Herinner or Dossier. Never an outcome and
// never a price (E4.1 8). The menu holds what is not the one next action.
import { useState } from "react";
import { useNavigate } from "react-router";
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { PersonStepRow } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Dropdown, useToast } from "~/core/ui";
import {
  isClosed,
  type People,
  type PeoplePerson,
  remindable,
  remindBooking,
} from "~/modules/projects/people";
import { useOpenDossier } from "~/modules/projects/useOpenDossier";

export type PersonRowPlace = "team" | "dossiers";

export function PersonRow({
  place,
  projectId,
  person,
  viewer,
  roleName,
  onCancel,
  onMessage,
  onOpen,
  onChanged,
}: {
  place: PersonRowPlace;
  projectId: string;
  person: PeoplePerson;
  viewer: People["viewer"];
  roleName: (id: string) => string;
  onCancel?: () => void;
  onMessage: () => void;
  /** In Inhuur: the panel of this person, opened from his name. */
  onOpen?: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const openComplete = useOpenDossier();
  const [first, ...others] = person.roleIds;
  const notes: string[] = [];
  if (person.missing && person.missing.length > 0)
    notes.push(person.missing.join(", "));
  if (others.length > 0)
    notes.push(text("people.also", { roles: others.map(roleName).join(", ") }));
  if (
    person.step === "cancelled" &&
    person.cancelledBySide === "worker" &&
    person.cancelReason
  ) {
    notes.push(
      text("people.withdrew", {
        name: person.personName,
        message: person.cancelReason,
      }),
    );
  } else if (person.step === "cancelled" && person.cancelReason) {
    notes.push(person.cancelReason);
  } else if (person.step === "declined" && person.declineReason) {
    notes.push(person.declineReason);
  }
  if (remindable.includes(person.step) && person.remindedToday)
    notes.push(text("status.step.remindLimit"));
  if (place === "dossiers" && person.step === "you_complete" && person.roleDone)
    notes.push(text("dossiers.filter.personLeft"));

  async function remind() {
    setBusy(true);
    const result = await remindBooking(person.id);
    setBusy(false);
    if (result.ok) {
      toast.confirm(text("status.step.reminded"));
      onChanged();
    } else if (result.error.code === "rate_limited") {
      toast.confirm(text("status.step.remindLimit"));
    } else {
      toast.problem(text("common.state.failed.title"));
    }
  }
  async function open(page: "complete" | "dossier") {
    setBusy(true);
    await openComplete(person.id, page);
    setBusy(false);
  }

  const hire = href("projectHire", { id: projectId });
  const team = href("projectTeam", { id: projectId });
  // In Inhuur an accepted job reads Geaccepteerd: his dossier is the business of Dossiers (J2 8).
  const stateText =
    place === "team" && person.accepted && person.step !== "proposal"
      ? text("status.slot.accepted")
      : undefined;
  const actionHref =
    person.step === "draft"
      ? `${hire}?concept=${person.id}`
      : person.step === "proposal"
        ? `${team}#voorstellen`
        : undefined;
  const onAction =
    person.step === "you_complete"
      ? () => void open("complete")
      : person.step === "you_lock" || person.step === "complete"
        ? () => void open("dossier")
        : remindable.includes(person.step) && !person.remindedToday
          ? () => void remind()
          : undefined;

  const items =
    place === "dossiers"
      ? [
          { label: text("people.menu.message"), onSelect: onMessage },
          {
            label: text("people.toTeam"),
            onSelect: () => void navigate(`${team}?persoon=${person.id}`),
          },
        ]
      : person.step === "draft"
        ? [
            {
              label: text("people.menu.job"),
              onSelect: () => void navigate(`${hire}?concept=${person.id}`),
            },
          ]
        : [
            // His panel opens from his name (onOpen), so the menu does not say it again.
            { label: text("people.menu.message"), onSelect: onMessage },
            ...(person.accepted
              ? [
                  {
                    label: text("team.person.toDossiers"),
                    onSelect: () =>
                      void navigate(href("projectDossiers", { id: projectId })),
                  },
                ]
              : []),
            ...(!isClosed(person.step) && onCancel
              ? [
                  {
                    label: text("people.menu.cancel"),
                    onSelect: onCancel,
                    danger: true,
                    // Annuleren ends the job: a line above it, as Archiveren in the Meer of the project (rule 2).
                    divider: true,
                  },
                ]
              : []),
          ];

  return (
    <PersonStepRow
      person={{
        name: person.personName,
        orgName: person.businessName ?? undefined,
      }}
      step={person.step}
      // In Inhuur the name opens his panel, and the avatar is sky as on Per dag and in Wie: one colour for
      // the people you hire on every view (staff pink, crew lila).
      onOpen={place === "team" ? onOpen : undefined}
      avatarTone={place === "team" ? "sky" : undefined}
      since={person.invitedOn ?? undefined}
      roles={first ? [roleName(first)] : []}
      // In Dossiers the group above the row already names his role (groupByRole goes by the first role), so the
      // line under the name keeps only the days. In Inhuur the role stays.
      hideRole={place === "dossiers"}
      days={{ from: person.startsOn, to: person.endsOn }}
      viewer={viewer}
      notes={notes}
      stateText={stateText}
      actionHref={actionHref}
      onAction={onAction}
      actionBusy={busy}
      menu={
        <Dropdown align="end" trigger={text("common.more")} items={items} />
      }
    />
  );
}
