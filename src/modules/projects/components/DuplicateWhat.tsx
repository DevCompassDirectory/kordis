// E3 10, Wat gaat mee: what a new project takes from the old one (PL-12). The roles with their answers, and the
// days with their shifts and what is needed. Names, jobs and dossiers never go along.
import { useText } from "~/core/i18n/useText";
import { Card, Checkbox, InlineNotice } from "~/core/ui";

export interface DuplicateChoice {
  roles: boolean;
  days: boolean;
}

export function DuplicateWhat({
  project,
  roles,
  shiftDays,
  outside,
  value,
  onChange,
}: {
  project: string;
  roles: number;
  shiftDays: number;
  outside: number;
  value: DuplicateChoice;
  onChange: (value: DuplicateChoice) => void;
}) {
  const text = useText();
  return (
    <Card title={text("project.duplicate.what")}>
      <div className="flex flex-col gap-4">
        {roles > 0 ? (
          <Checkbox
            name="duplicateRoles"
            checked={value.roles}
            onChange={(checked) => onChange({ ...value, roles: checked })}
          >
            {text("project.duplicate.what.roles")}
          </Checkbox>
        ) : (
          <p className="m-0 text-[14px] leading-5 text-text-muted">
            {text("project.duplicate.what.roles.none", { project })}
          </p>
        )}
        {shiftDays > 0 ? (
          <div className="flex flex-col gap-2">
            <Checkbox
              name="duplicateDays"
              checked={value.days}
              onChange={(checked) => onChange({ ...value, days: checked })}
            >
              {text("project.duplicate.what.days")}
            </Checkbox>
            {value.days && outside > 0 && (
              <p
                className="m-0 ml-7 text-[13px] leading-5 text-text-muted"
                data-duplicate-outside
              >
                {text("project.duplicate.outside", { count: outside })}
              </p>
            )}
          </div>
        ) : (
          <p className="m-0 text-[14px] leading-5 text-text-muted">
            {text("project.duplicate.what.days.none", { project })}
          </p>
        )}
        <InlineNotice title={text("project.duplicate.never")} />
      </div>
    </Card>
  );
}
