// Uitvraag maken asks the project first (E13 10, E14 11): a project with shifts goes to the panel in its Inhuur
// (/projecten/:id/team?uitvraag=nieuw), a project without shifts to E14 as it was, with that project. People who
// came along with ?verbinding= go along. So an inquiry is never both (ARCHITECTUUR 3.104).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Card, ErrorState, Field, InlineNotice, Select, Skeleton } from "~/core/ui";
import { type ChoosableProject, fetchChoosableProjects } from "~/modules/inquiries/inquiries";

/** Where a chosen project leads: Inhuur with the panel, or E14 with the project. */
export function chosenProjectPath(project: Pick<ChoosableProject, "id" | "hasShifts">, connections: string[] = []): string {
  const params = new URLSearchParams();
  if (project.hasShifts) params.set("uitvraag", "nieuw");
  else params.set("project", project.id);
  for (const c of connections) params.append("verbinding", c);
  return `${project.hasShifts ? href("projectTeam", { id: project.id }) : href("inquiryNew")}?${params.toString()}`;
}

export function ChooseProject({ party, connections }: { party: Parameters<typeof useHireState>[0]; connections: string[] }) {
  const text = useText();
  const navigate = useNavigate();
  const hire = useHireState(party);
  const projects = useQuery({ queryKey: ["inquiryProjectsToChoose", party.orgId], queryFn: () => fetchChoosableProjects(party.orgId) });
  const [chosen, setChosen] = useState<string | null>(null);
  const title = text("inquiries.choose.title");
  const back = { label: text("inquiries.title"), href: href("inquiries") };

  if (hire && !hire.canHire) {
    return (
      <PageShell title={title} primaryAction={null} back={back}>
        <HireGate state={hire}>
          <Button variant="primary">{text("inquiries.create")}</Button>
        </HireGate>
      </PageShell>
    );
  }
  let body;
  if (projects.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void projects.refetch()} />;
  } else if (!projects.data) {
    body = <Skeleton shape="card" />;
  } else if (projects.data.length === 0) {
    body = (
      <div className="flex flex-col items-start gap-3">
        <InlineNotice title={text("inquiries.choose.none")} />
        <Button href={href("projects")}>{text("inquiries.toProjects")}</Button>
      </div>
    );
  } else {
    const list = projects.data;
    const pick = list.find((p) => p.id === chosen) ?? list[0]!;
    body = (
      <Card>
        <form
          data-choose-project=""
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate(chosenProjectPath(pick, connections));
          }}
        >
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiries.choose.body")}</p>
          <div className="max-w-[420px]">
            <Field label={text("inquiries.choose.project")}>
              <Select name="inquiry-project" value={pick.id} onChange={setChosen} options={list.map((p) => ({ value: p.id, label: p.name }))} />
            </Field>
          </div>
          <div>
            <Button variant="primary" type="submit">
              {text("inquiries.choose.submit")}
            </Button>
          </div>
        </form>
      </Card>
    );
  }
  return (
    <PageShell title={title} primaryAction={null} back={back}>
      <div data-page="inquiry-choose" className="flex max-w-[760px] flex-col gap-6">
        {body}
      </div>
    </PageShell>
  );
}
