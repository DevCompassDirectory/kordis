// Uitvraag maken asks the project first (E13 10, E14 11): a project with shifts goes to the panel in its Inhuur
// (/projecten/:id/uitvragen?uitvraag=nieuw), a project without shifts to E14 as it was, with that project. People who
// came along with ?verbinding= go along. So an inquiry is never both (ARCHITECTUUR 3.104).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ErrorState,
  Field,
  InlineNotice,
  Select,
  Skeleton,
} from "~/core/ui";
import {
  type ChoosableProject,
  fetchChoosableProjects,
} from "~/modules/inquiries/inquiries";

/** Where a chosen project leads: Inhuur with the panel, or E14 with the project. */
export function chosenProjectPath(
  project: Pick<ChoosableProject, "id" | "hasShifts">,
  connections: string[] = [],
): string {
  const params = new URLSearchParams();
  if (project.hasShifts) params.set("uitvraag", "nieuw");
  else params.set("project", project.id);
  for (const c of connections) params.append("verbinding", c);
  return `${project.hasShifts ? href("projectAsk", { id: project.id }) : href("inquiryNew")}?${params.toString()}`;
}

export function ChooseProject({
  party,
  connections,
}: {
  party: Parameters<typeof useHireState>[0];
  connections: string[];
}) {
  const text = useText();
  const navigate = useNavigate();
  const hire = useHireState(party);
  const projects = useQuery({
    queryKey: ["inquiryProjectsToChoose", party.orgId],
    queryFn: () => fetchChoosableProjects(party.orgId),
  });
  const [chosen, setChosen] = useState<string | null>(null);
  // A form page (redesign rule 3): the question is the title, what it does the subtitle, Naar Inhuur under the field.
  const shell = {
    title: text("inquiries.choose.title"),
    pageName: text("inquiries.create"),
    back: { label: text("inquiries.title"), href: href("inquiries") },
    width: "form" as const,
  };

  if (hire && !hire.canHire) {
    return (
      <PageShell {...shell} primaryAction={null}>
        <HireGate state={hire}>
          <Button variant="primary">{text("inquiries.create")}</Button>
        </HireGate>
      </PageShell>
    );
  }
  if (projects.isError) {
    return (
      <PageShell {...shell} primaryAction={null}>
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void projects.refetch()}
        />
      </PageShell>
    );
  }
  if (!projects.data) {
    return (
      <PageShell {...shell} primaryAction={null}>
        <div aria-hidden="true">
          <Skeleton shape="card" />
        </div>
      </PageShell>
    );
  }
  // Nothing to choose: the state of the page stands under the head, with the way on in it (redesign rule 10).
  if (projects.data.length === 0) {
    return (
      <PageShell
        {...shell}
        primaryAction={null}
        notice={
          <InlineNotice
            title={text("inquiries.choose.none")}
            action={
              <Button size="sm" href={href("projects")}>
                {text("inquiries.toProjects")}
              </Button>
            }
          />
        }
      >
        <div data-page="inquiry-choose" />
      </PageShell>
    );
  }
  const list = projects.data;
  const pick = list.find((p) => p.id === chosen) ?? list[0]!;
  return (
    <PageShell
      {...shell}
      subtitle={text("inquiries.choose.body")}
      actionPlacement="form"
      primaryAction={{
        label: text("inquiries.choose.submit"),
        onClick: () => void navigate(chosenProjectPath(pick, connections)),
      }}
    >
      <div data-page="inquiry-choose" data-choose-project="">
        <Card>
          <Field label={text("inquiries.choose.project")}>
            <Select
              name="inquiry-project"
              value={pick.id}
              onChange={setChosen}
              options={list.map((p) => ({ value: p.id, label: p.name }))}
            />
          </Field>
        </Card>
      </div>
    </PageShell>
  );
}
