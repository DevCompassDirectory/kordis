// Inhuren from the network (E12, E6 2): choose a running project, or give the days and the place. Then
// Kordis makes a project with a standard name (DATABASE 5.1), and Uitvragen opens with the person chosen (O.53a:
// E6 is gone). For the planner it is one action.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import "~/core/i18n/hire";
import "~/core/i18n/projects";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import {
  Button,
  ChoiceGroup,
  DateInput,
  Field,
  InlineNotice,
  Modal,
  Skeleton,
  TextInput,
} from "~/core/ui";
import { createProject, fetchProjects } from "~/modules/projects/projects";

const NEW = "new";

export function HireStartDialog({
  open,
  onClose,
  orgId,
  connectionId,
  personName,
}: {
  open: boolean;
  onClose: () => void;
  orgId: string;
  connectionId: string;
  personName: string;
}) {
  const text = useText();
  const navigate = useNavigate();
  const day = today();
  const projects = useQuery({
    queryKey: ["projects", orgId],
    queryFn: () => fetchProjects(orgId),
    enabled: open,
  });
  const running = (projects.data ?? []).filter(
    (p) => p.archivedAt === null && p.endsOn >= day,
  );
  const [choice, setChoice] = useState<string | null>(null);
  const [startsOn, setStartsOn] = useState<string | null>(null);
  const [endsOn, setEndsOn] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const projectName = text("hire.quick.defaultName", { name: personName });
  const picked = choice ?? (running.length === 0 ? NEW : null);

  const goTo = (projectId: string) =>
    void navigate(`${href("projectAsk", { id: projectId })}?uitvraag=nieuw&verbinding=${encodeURIComponent(connectionId)}`);

  async function next() {
    setError(null);
    if (picked === null) return;
    if (picked !== NEW) return goTo(picked);
    if (!startsOn || !endsOn || endsOn < startsOn) {
      setError(text("project.period.error"));
      return;
    }
    setBusy(true);
    try {
      const id = await createProject(
        orgId,
        {
          name: projectName,
          startsOn,
          endsOn,
          locationName: "",
          city: city.trim(),
          countryCode: "NL",
          reference: "",
          clientName: "",
          leads: [],
          contactName: "",
          contactPhone: "",
          contactEmail: "",
          parking: "",
          address: "",
          budgetCents: null,
          confirmed: false,
        },
        false,
      );
      goTo(id);
    } catch {
      setError(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={text("hire.quick.title", { name: personName })}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button
            variant="primary"
            loading={busy}
            disabled={picked === null}
            onClick={() => void next()}
          >
            {text("hire.quick.submit")}
          </Button>
        </div>
      }
    >
      <div data-dialog="hire-start" className="flex flex-col gap-4">
        {projects.isPending ? (
          <Skeleton shape="row" />
        ) : (
          <Field label={text("hire.quick.project")}>
            <ChoiceGroup
              name="hire-project"
              value={picked}
              onChange={setChoice}
              options={[
                ...running.map((p) => ({ value: p.id, label: p.name })),
                {
                  value: NEW,
                  label: text("hire.quick.new"),
                  description: text("hire.quick.new.hint", {
                    project: projectName,
                  }),
                },
              ]}
            />
          </Field>
        )}
        {!projects.isPending && running.length === 0 && (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("hire.quick.none")}
          </p>
        )}
        {picked === NEW && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={text("project.period.from")}>
              <DateInput
                name="hire-quick-from"
                value={startsOn}
                min={day}
                onChange={setStartsOn}
              />
            </Field>
            <Field label={text("project.period.to")}>
              <DateInput
                name="hire-quick-to"
                value={endsOn}
                min={startsOn ?? day}
                onChange={setEndsOn}
              />
            </Field>
            <Field label={text("project.city")} optional>
              <TextInput
                name="hire-quick-city"
                value={city}
                onChange={setCity}
              />
            </Field>
          </div>
        )}
        {error && <InlineNotice variant="alert" title={error} />}
      </div>
    </Modal>
  );
}
