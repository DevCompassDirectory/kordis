// The list of the tab Mensen (E4.1 3): filters, then per role the people on it with where each stands and
// the one action that is next, and at the bottom, folded in, who declined or was cancelled. Never an outcome
// and never a price in this list (E4.1 8).
import { useState } from "react";
import { useNavigate } from "react-router";
import { PersonStepRow } from "~/core/patterns/status/PersonStepRow";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  Checkbox,
  Disclosure,
  Dropdown,
  Field,
  List,
  ListGroup,
  Select,
  useToast,
} from "~/core/ui";
import { CancelDialog } from "~/modules/projects/components/CancelDialog";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import {
  groupByRole,
  isClosed,
  mine,
  type People,
  type PeoplePerson,
  remindable,
  remindBooking,
} from "~/modules/projects/people";
import { useOpenDossier } from "~/modules/projects/useOpenDossier";

export function PeopleList({
  projectId,
  data,
  canHire,
  onChanged,
}: {
  projectId: string;
  data: People;
  canHire: boolean;
  onChanged: () => void;
}) {
  const text = useText();
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [onlyMine, setOnlyMine] = useState(false);
  const [cancelling, setCancelling] = useState<PeoplePerson | null>(null);
  const [messaging, setMessaging] = useState<PeoplePerson | null>(null);

  const open = data.people.filter((p) => !isClosed(p.step));
  const closed = data.people.filter((p) => isClosed(p.step));
  const shown = open.filter(
    (p) =>
      (!onlyMine || mine.includes(p.step)) &&
      (roleFilter === "all" || p.roleIds.includes(roleFilter)),
  );
  const groups = groupByRole(shown, data.roles).filter(
    (g) => roleFilter === "all" || g.role.id === roleFilter,
  );
  const roleName = (id: string) =>
    data.roles.find((r) => r.id === id)?.name ?? "";

  const row = (person: PeoplePerson) => (
    <PersonRow
      key={person.id}
      projectId={projectId}
      person={person}
      viewer={data.viewer}
      roleName={roleName}
      onCancel={() => setCancelling(person)}
      onMessage={() => setMessaging(person)}
      onChanged={onChanged}
    />
  );

  return (
    <div data-people-list className="flex flex-col gap-6">
      {data.people.length > 0 && (
        <div className="flex flex-wrap items-end gap-4">
          {data.roles.length > 1 && (
            <div className="w-[240px]">
              <Field label={text("people.filter.role")}>
                <Select
                  name="people-role"
                  value={roleFilter}
                  onChange={setRoleFilter}
                  options={[
                    { value: "all", label: text("people.filter.all") },
                    ...data.roles.map((r) => ({ value: r.id, label: r.name })),
                  ]}
                />
              </Field>
            </div>
          )}
          <Checkbox
            name="people-mine"
            checked={onlyMine}
            onChange={setOnlyMine}
          >
            {text("people.filter.mine")}
          </Checkbox>
        </div>
      )}

      {groups.map(({ role, people }) => {
        const left = Math.max(0, role.headcount - role.hired);
        return (
          <ListGroup
            key={role.id}
            title={role.name}
            count={people.length}
            action={
              left > 0 ? (
                <span className="flex flex-wrap items-center gap-3">
                  <span className="text-[13px] leading-5 text-text-muted">
                    {text("people.role.open", { count: left })}
                  </span>
                  {canHire && (
                    <Button
                      variant="secondary"
                      size="sm"
                      href={`${href("projectHire", { id: projectId })}?rol=${role.id}`}
                    >
                      {text("people.role.hire", { role: role.name })}
                    </Button>
                  )}
                </span>
              ) : undefined
            }
          >
            {people.length > 0 && (
              <List columns={["1fr", "auto"]}>{people.map(row)}</List>
            )}
          </ListGroup>
        );
      })}

      {closed.length > 0 && (
        <Disclosure summary={text("people.closed")}>
          <List columns={["1fr", "auto"]}>{closed.map(row)}</List>
        </Disclosure>
      )}

      {cancelling && (
        <CancelDialog
          projectId={projectId}
          person={cancelling}
          onClose={() => setCancelling(null)}
          onDone={onChanged}
        />
      )}
      {messaging && (
        <MessagesDialog
          person={messaging}
          onClose={() => setMessaging(null)}
          onSent={onChanged}
        />
      )}
    </div>
  );
}

function PersonRow({
  projectId,
  person,
  viewer,
  roleName,
  onCancel,
  onMessage,
  onChanged,
}: {
  projectId: string;
  person: PeoplePerson;
  viewer: People["viewer"];
  roleName: (id: string) => string;
  onCancel: () => void;
  onMessage: () => void;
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

  // The button leads to the page of that step; Afronden opens E9, Bekijk en leg vast and Dossier open E8.
  const hire = href("projectHire", { id: projectId });
  const actionHref =
    person.step === "draft"
      ? `${hire}?concept=${person.id}`
      : person.step === "proposal"
        ? `${href("projectPeople", { id: projectId })}#voorstellen`
        : undefined;
  async function open(page: "complete" | "dossier") {
    setBusy(true);
    await openComplete(person.id, page);
    setBusy(false);
  }
  const onAction =
    person.step === "you_complete"
      ? () => void open("complete")
      : person.step === "you_lock" || person.step === "complete"
        ? () => void open("dossier")
      : remindable.includes(person.step) && !person.remindedToday
        ? () => void remind()
        : undefined;

  const items = [
    ...(person.step === "draft"
      ? [
          {
            label: text("people.menu.job"),
            onSelect: () => navigate(`${hire}?concept=${person.id}`),
          },
        ]
      : []),
    ...(person.step !== "draft"
      ? [{ label: text("people.menu.message"), onSelect: onMessage }]
      : []),
    ...(!isClosed(person.step) && person.step !== "draft"
      ? [
          {
            label: text("people.menu.cancel"),
            onSelect: onCancel,
            danger: true,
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
      since={person.invitedOn ?? undefined}
      roles={first ? [roleName(first)] : []}
      days={{ from: person.startsOn, to: person.endsOn }}
      viewer={viewer}
      notes={notes}
      actionHref={actionHref}
      onAction={onAction}
      actionBusy={busy}
      menu={
        items.length > 0 ? (
          <Dropdown align="end" trigger={text("common.more")} items={items} />
        ) : undefined
      }
    />
  );
}
