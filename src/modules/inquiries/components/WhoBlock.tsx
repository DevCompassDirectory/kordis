// Blok 2 Aan wie (E14 3): people from the network, one by one or by group, with whether there is a signed
// standing agreement. Who already stands on a project from the list does not get that line (E14 5). With rows
// chosen, each person gets the strip of those days: can be asked or not, never why (step 3.1, ARCHITECTUUR 3.82).
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/availability";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { AvailabilityStrip } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, Checkbox, InlineNotice } from "~/core/ui";
import { askedDays, type ContextPerson, type ContextProject, type DraftContext, fetchPeopleAvailability, type Line } from "~/modules/inquiries/inquiries";

export function WhoBlock({
  context,
  lines,
  chosen,
  onChange,
  error,
}: {
  context: DraftContext;
  lines: Line[];
  chosen: string[];
  onChange: (connections: string[]) => void;
  error?: string;
}) {
  const text = useText();
  const days = askedDays(lines);
  const ids = context.people.map((p) => p.connectionId);
  const availability = useQuery({
    queryKey: ["inquiryAvailability", ids.join(), days.join()],
    queryFn: () => fetchPeopleAvailability(ids, days),
    enabled: ids.length > 0 && days.length > 0,
  });
  if (context.people.length === 0) {
    return (
      <Card title={text("inquiry.new.who")}>
        <div className="flex flex-col items-start gap-3">
          <InlineNotice title={text("inquiries.empty.noNetwork")} />
          <Button href={href("network")}>{text("inquiries.toNetwork")}</Button>
        </div>
      </Card>
    );
  }
  const projects = new Map<string, ContextProject>(context.projects.map((p) => [p.id, p]));
  const inList = [...new Set(lines.map((l) => l.projectId))];
  const toggle = (id: string, on: boolean) => onChange(on ? [...chosen, id] : chosen.filter((c) => c !== id));
  const addGroup = (groupId: string) =>
    onChange([...new Set([...chosen, ...context.people.filter((p) => p.groups.includes(groupId)).map((p) => p.connectionId)])]);
  const already = (p: ContextPerson) => inList.filter((id) => p.projects.includes(id)).map((id) => projects.get(id)?.name ?? "");
  const withoutAgreement = context.people.filter((p) => chosen.includes(p.connectionId) && !p.hasAgreement).length;

  return (
    <Card title={text("inquiry.new.who")}>
      <div data-block="who" className="flex flex-col gap-5">
        {error && <p role="alert" className="m-0 text-[14px] leading-5 text-alert-fg">{error}</p>}
        {context.groups.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="m-0 text-[13px] leading-5 font-medium">{text("inquiry.new.groups")}</p>
            <div className="flex flex-wrap gap-2">
              {context.groups.map((g) => (
                <Button key={g.id} onClick={() => addGroup(g.id)}>
                  {g.name}
                </Button>
              ))}
            </div>
          </div>
        )}
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-2 p-0 text-[13px] leading-5 font-medium">{text("inquiry.new.people")}</legend>
          {availability.data && availability.data.size > 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("network.available.note")}</p>}
          {context.people.map((p) => (
            <div key={p.connectionId} data-person={p.connectionId} className="flex flex-col gap-1">
              <Checkbox name={`who-${p.connectionId}`} checked={chosen.includes(p.connectionId)} onChange={(on) => toggle(p.connectionId, on)}>
                <span className="font-medium">{p.name}</span>
                {p.orgName && p.orgName !== p.name ? <span className="text-text-secondary"> · {p.orgName}</span> : null}
              </Checkbox>
              <p className="m-0 pl-7 text-[13px] leading-5 text-text-secondary">
                {p.hasAgreement ? text("inquiry.new.who.agreement") : text("inquiry.new.who.noAgreement")}
              </p>
              {(availability.data?.get(p.connectionId)?.length ?? 0) > 0 && (
                <div className="pl-7">
                  <AvailabilityStrip days={availability.data!.get(p.connectionId)!} />
                </div>
              )}
              {already(p).map((name) => (
                <p key={name} className="m-0 pl-7 text-[13px] leading-5 text-text-secondary">
                  {text("inquiry.new.who.already", { projectName: name, name: p.name })}
                </p>
              ))}
            </div>
          ))}
        </fieldset>
        {withoutAgreement > 0 && <InlineNotice title={text("inquiry.new.noAgreementCount", { count: withoutAgreement })} />}
      </div>
    </Card>
  );
}
