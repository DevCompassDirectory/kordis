// E4.7 Kosten (O.54, proef bedrijf/project-kosten.html, ARCHITECTUUR 3.203). What the people on the places cost,
// from the agreements with each of them: the tiles, Per persoon and where it comes from. Only owner and planner;
// a project lead or an employee gets I2 at the address, and the tab does not stand in his bar. Kordis counts with
// the agreements only and proposes no price.
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { useOwnerName } from "~/core/auth/projectLead";
import { startOfParty } from "~/core/auth/signIn";
import { formatShortDay } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Forbidden } from "~/core/patterns/system";
import { href } from "~/core/routing/paths";
import { Button, Card, EmptyState, ErrorState, Select, Skeleton } from "~/core/ui";
import { CostBreakdown } from "~/modules/projects/components/costs/CostBreakdown";
import { CostTable } from "~/modules/projects/components/costs/CostTable";
import { CostTiles } from "~/modules/projects/components/costs/CostTiles";
import { costsCsv, csvMoney, download, hoursOf, type ProjectCosts, sumDays, useProjectCosts } from "~/modules/projects/costs";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

function NotAllowed() {
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const ownerName = useOwnerName(ready?.orgId ?? null);
  if (!ready || ownerName === null) return <Skeleton shape="text" count={3} />;
  return <Forbidden reason={{ kind: "role", orgName: ready.name, ownerName }} startHref={startOfParty(ready)} />;
}

export default function ProjectCostsTab() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="text" count={3} />;
  if (!hasPermission(party.party.role, "project.costs")) return <NotAllowed />;
  return <Costs />;
}

function useExport(costs: ProjectCosts, name: string) {
  const text = useText();
  return () => {
    const rows = costs.people.flatMap((p) =>
      p.days.map((d) => {
        const sum = sumDays([d]);
        return [
          p.name ?? "",
          text(`cost.kind.${p.kind}`),
          d.day,
          d.shifts,
          hoursOf(d.minutes),
          csvMoney(sum.hoursCents),
          csvMoney(sum.surchargeCents),
          csvMoney(sum.totalCents),
        ];
      }),
    );
    const head = [
      text("cost.col.who"),
      text("cost.export.kind"),
      text("cost.export.day"),
      text("cost.export.shifts"),
      text("cost.col.hours"),
      text("cost.export.hoursAmount"),
      text("cost.col.surcharge"),
      text("cost.col.total"),
    ];
    download(text("cost.export.file", { name: name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() }), costsCsv(head, rows));
  };
}

function Costs() {
  const text = useText();
  const { project } = useProjectOutlet();
  const costs = useProjectCosts(project.id);
  if (costs.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void costs.refetch()}
      />
    );
  }
  // The database says null to anyone but owner and planner: the same gate as the role.
  if (costs.data === null) return <NotAllowed />;
  if (!costs.data) return <Skeleton shape="text" count={4} />;
  return <CostsBody costs={costs.data} projectId={project.id} name={project.name} />;
}

function CostsBody({ costs, projectId, name }: { costs: ProjectCosts; projectId: string; name: string }) {
  const text = useText();
  const [day, setDay] = useState<string>("");
  const onExport = useExport(costs, name);
  const shown = day && costs.days.includes(day) ? day : null;
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 max-w-[72ch] text-[13.5px] leading-5 text-text-secondary">{text("cost.lead")}</p>
      <CostTiles costs={costs} projectId={projectId} />
      {costs.people.length === 0 ? (
        <EmptyState
          title={text("cost.people.title")}
          body={text("cost.empty")}
          action={
            <Button size="sm" href={href("projectTeam", { id: projectId })}>
              {text("cost.tile.open.go")}
            </Button>
          }
        />
      ) : (
        <>
          <Card
            as="h2"
            title={text("cost.people.title")}
            count={text("cost.people.vat")}
            flush
            action={
              <div className="flex items-center gap-2">
                <Select
                  name="day"
                  size="sm"
                  label={text("cost.people.day")}
                  value={day}
                  onChange={setDay}
                  options={[
                    { value: "", label: text("cost.people.day.all") },
                    ...costs.days.map((d) => ({ value: d, label: formatShortDay(d) })),
                  ]}
                />
                <Button size="sm" onClick={onExport}>
                  {text("cost.people.export")}
                </Button>
              </div>
            }
          >
            <CostTable costs={costs} day={shown} />
          </Card>
          <CostBreakdown costs={costs} />
        </>
      )}
    </div>
  );
}
