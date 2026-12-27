// Blok 2 Aan wie (E14 3): people from the network, one by one or by group, with whether there is a signed
// standing agreement. Who already stands on a project from the list does not get that line (E14 5). With rows
// chosen, each person gets the strip of those days: can be asked or not, never why (step 3.1, ARCHITECTUUR 3.82).
// The same block in the panel Uitvraag in Inhuur (P.11): there a project lead does not see the agreements (E00).
// With a large network (27-12): search on a name, only who can on every asked day, Kies deze for what the list
// shows, and one compact row per person that says on how many days he can; the strip only for who is chosen.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "~/core/i18n/availability";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { AvailabilityStrip } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, Checkbox, cx, Field, InlineNotice, TextInput } from "~/core/ui";
import { fetchPeopleAvailability } from "~/modules/inquiries/inquiries";

/** A person of the network as both E14 and the panel read him. hasAgreement is null when he may not see it. */
export interface WhoPerson {
  connectionId: string;
  name: string;
  orgName: string | null;
  hasAgreement: boolean | null;
  groups: string[];
  projects: string[];
}

export interface WhoContext {
  projects: Array<{ id: string; name: string }>;
  people: WhoPerson[];
  groups: Array<{ id: string; name: string }>;
}

export function WhoBlock({
  context,
  days,
  projectIds,
  chosen,
  onChange,
  error,
}: {
  context: WhoContext;
  /** The days the lines ask, in order. */
  days: string[];
  /** The projects the lines are on. */
  projectIds: string[];
  chosen: string[];
  onChange: (connections: string[]) => void;
  error?: string;
}) {
  const text = useText();
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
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
  const projects = new Map(context.projects.map((p) => [p.id, p] as const));
  const inList = [...new Set(projectIds)];
  const toggle = (id: string, on: boolean) => onChange(on ? [...chosen, id] : chosen.filter((c) => c !== id));
  const addGroup = (groupId: string) =>
    onChange([...new Set([...chosen, ...context.people.filter((p) => p.groups.includes(groupId)).map((p) => p.connectionId)])]);
  const already = (p: WhoPerson) => inList.filter((id) => p.projects.includes(id)).map((id) => projects.get(id)?.name ?? "");
  const withoutAgreement = context.people.filter((p) => chosen.includes(p.connectionId) && p.hasAgreement === false).length;
  // Who has nothing filled in counts as available (network.available.note): a day he can is a day not marked busy.
  const canDays = (p: WhoPerson) => days.length - (availability.data?.get(p.connectionId) ?? []).filter((d) => !d.isAvailable).length;
  const needle = search.trim().toLocaleLowerCase("nl");
  const shown = context.people.filter(
    (p) =>
      (!needle || p.name.toLocaleLowerCase("nl").includes(needle) || (p.orgName ?? "").toLocaleLowerCase("nl").includes(needle)) &&
      (!onlyAvailable || canDays(p) === days.length),
  );
  const notChosen = shown.filter((p) => !chosen.includes(p.connectionId));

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
          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field label={text("inquiry.new.who.search")}>
              <TextInput name="who-search" value={search} onChange={setSearch} />
            </Field>
            <div className="flex h-10 items-center gap-3">
              <span className="text-[13px] leading-5 text-text-secondary tabular-nums">{text("inquiry.new.who.chosen", { count: chosen.length })}</span>
              <Button size="sm" disabled={notChosen.length === 0} onClick={() => onChange([...chosen, ...notChosen.map((p) => p.connectionId)])}>
                {text("inquiry.new.who.chooseAll", { count: notChosen.length })}
              </Button>
            </div>
          </div>
          {days.length > 0 && (
            <Checkbox name="who-only-available" checked={onlyAvailable} onChange={setOnlyAvailable}>
              {text("inquiry.new.who.onlyAvailable")}
            </Checkbox>
          )}
          {availability.data && availability.data.size > 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("network.available.note")}</p>}
          {shown.length === 0 ? (
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.new.who.nobody")}</p>
          ) : (
            <ul className="m-0 flex max-h-[480px] list-none flex-col gap-1 overflow-y-auto p-0">
              {shown.map((p) => {
                const on = chosen.includes(p.connectionId);
                const meta = [
                  p.hasAgreement === null ? null : p.hasAgreement ? text("inquiry.new.who.agreement") : text("inquiry.new.who.noAgreement"),
                  ...already(p).map((name) => text("inquiry.new.who.already", { projectName: name, name: p.name })),
                ].filter((m): m is string => m !== null);
                return (
                  <li
                    key={p.connectionId}
                    data-person={p.connectionId}
                    data-chosen={on ? "true" : "false"}
                    className={cx("flex flex-col gap-1 rounded-md px-3 py-2 transition-colors duration-[120ms]", on ? "bg-interactive-subtle" : "hover:bg-surface-sunken")}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <Checkbox name={`who-${p.connectionId}`} checked={on} onChange={(next) => toggle(p.connectionId, next)}>
                        <span className="font-medium">{p.name}</span>
                        {p.orgName && p.orgName !== p.name ? <span className="text-text-secondary"> · {p.orgName}</span> : null}
                      </Checkbox>
                      {days.length > 0 && availability.data && (
                        <span className="text-[13px] leading-[22px] text-text-secondary tabular-nums">
                          {text("inquiry.new.who.can", { can: canDays(p), total: days.length })}
                        </span>
                      )}
                    </div>
                    {meta.length > 0 && <p className="m-0 pl-7 text-[13px] leading-5 text-text-secondary">{meta.join(" · ")}</p>}
                    {on && (availability.data?.get(p.connectionId)?.length ?? 0) > 0 && (
                      <div className="pl-7">
                        <AvailabilityStrip days={availability.data!.get(p.connectionId)!} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </fieldset>
        {withoutAgreement > 0 && <InlineNotice title={text("inquiry.new.noAgreementCount", { count: withoutAgreement })} />}
      </div>
    </Card>
  );
}
