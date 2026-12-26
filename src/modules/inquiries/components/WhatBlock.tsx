// Blok 1 Wat zoek je (E14 3): the coming projects with their roles. A role ticked is a line, with the days
// of the role and how many places; a role can be split into more lines, for building up and down apart.
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  Checkbox,
  DateInput,
  Field,
  InlineNotice,
  NumberInput,
} from "~/core/ui";
import {
  type ContextProject,
  type ContextRole,
  type Line,
  newLineKey,
} from "~/modules/inquiries/inquiries";

export function WhatBlock({
  projects,
  lines,
  onChange,
  error,
}: {
  projects: ContextProject[];
  lines: Line[];
  onChange: (lines: Line[]) => void;
  error?: string;
}) {
  const text = useText();
  if (projects.length === 0)
    return (
      <Card title={text("inquiry.new.what")}>
        <InlineNotice title={text("inquiry.new.what.empty")} />
      </Card>
    );

  const lineFor = (project: ContextProject, role: ContextRole): Line => ({
    key: newLineKey(),
    projectId: project.id,
    roleId: role.id,
    startsOn: role.startsOn,
    endsOn: role.endsOn,
    places: Math.max(1, role.needed - role.hired),
  });
  const toggle = (project: ContextProject, role: ContextRole, on: boolean) =>
    onChange(
      on
        ? [...lines, lineFor(project, role)]
        : lines.filter((l) => l.roleId !== role.id),
    );
  const update = (key: string, patch: Partial<Line>) =>
    onChange(lines.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  // One card without padding: a project per part, a role per row under it, no frame of their own (redesign rule 4).
  return (
    <Card title={text("inquiry.new.what")} flush>
      <div
        data-block="what"
        className="flex flex-col divide-y divide-border-subtle"
      >
        {error && (
          <p
            role="alert"
            className="m-0 px-4 py-3 text-[14px] leading-5 text-alert-fg"
          >
            {error}
          </p>
        )}
        {projects.map((project) => (
          <section key={project.id} className="flex flex-col px-4 pt-4 pb-1">
            <h3 className="m-0 text-[14px] leading-5 font-semibold">
              {project.name}{" "}
              <span className="font-normal text-text-secondary tabular-nums">
                {text("common.period", {
                  from: formatDay(project.startsOn),
                  to: formatDay(project.endsOn),
                })}
              </span>
            </h3>
            <div className="mt-2 flex flex-col divide-y divide-border-subtle">
              {project.roles.map((role) => {
                const mine = lines.filter((l) => l.roleId === role.id);
                return (
                  <div
                    key={role.id}
                    data-role={role.id}
                    className="flex flex-col gap-3 py-3"
                  >
                    <Checkbox
                      name={`role-${role.id}`}
                      checked={mine.length > 0}
                      onChange={(on) => toggle(project, role, on)}
                    >
                      <span className="font-medium">{role.name}</span>{" "}
                      <span className="text-text-secondary">
                        {text("inquiry.new.what.need", {
                          needed: role.needed,
                          hired: role.hired,
                        })}
                      </span>
                    </Checkbox>
                    {mine.map((line) => (
                      <div
                        key={line.key}
                        data-line={line.key}
                        className="grid items-end gap-3 pl-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto]"
                      >
                        <Field label={text("inquiry.new.from")}>
                          <DateInput
                            name={`${line.key}-from`}
                            value={line.startsOn}
                            min={role.startsOn}
                            max={role.endsOn}
                            onChange={(startsOn) =>
                              update(line.key, { startsOn })
                            }
                          />
                        </Field>
                        <Field label={text("inquiry.new.to")}>
                          <DateInput
                            name={`${line.key}-to`}
                            value={line.endsOn}
                            min={role.startsOn}
                            max={role.endsOn}
                            onChange={(endsOn) => update(line.key, { endsOn })}
                          />
                        </Field>
                        <Field label={text("inquiry.new.places")}>
                          <NumberInput
                            name={`${line.key}-places`}
                            value={line.places}
                            min={1}
                            max={999}
                            onChange={(places) => update(line.key, { places })}
                          />
                        </Field>
                        {mine.length > 1 ? (
                          <Button
                            variant="ghost"
                            size="lg"
                            onClick={() =>
                              onChange(lines.filter((l) => l.key !== line.key))
                            }
                          >
                            {text("inquiry.new.removeLine")}
                          </Button>
                        ) : (
                          <span className="max-sm:hidden" />
                        )}
                      </div>
                    ))}
                    {mine.length > 0 && (
                      <div className="pl-7">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            onChange([...lines, lineFor(project, role)])
                          }
                        >
                          {text("inquiry.new.what.split")}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Card>
  );
}
