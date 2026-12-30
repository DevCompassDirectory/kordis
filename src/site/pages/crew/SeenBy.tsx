import { EyeOff, MapPin } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { BeforeAfter } from "~/site/blocks/BeforeAfter";
import { Avatar } from "~/site/pages/home/Avatar";
import { member, request, sentNames, supplier } from "./fixtures";

const card = "min-w-0 rounded-[16px] bg-surface p-4 ring-1 ring-border-subtle ring-inset";

/** Wat Dijkman ziet: the names Verhoef Crew sent, with role, days and certificates. A picture: the text is in company.sr. */
function Company() {
  const text = useText();
  return (
    <div aria-hidden="true" className="grid items-start gap-3 min-[861px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className={card}>
        <b className="mb-1 block text-[14px] font-semibold">{text("site.crew.seen.names")}</b>
        <ul className="m-0 list-none p-0">
          {sentNames.map((row) => (
            <li key={row.name} className="flex items-center gap-3 border-t border-border-faint py-2 first:border-t-0">
              <Avatar name={row.name} />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[13.5px] font-semibold">{row.name}</b>
                <small className="block text-[12px] text-text-muted">
                  {row.role} · {row.days}
                </small>
              </div>
              <span className="flex-none rounded-full bg-surface-sunken px-2.5 py-0.5 text-[11.5px] font-semibold text-text-secondary">{row.certificates}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={cx(card, "flex gap-2 text-[13px] leading-[1.5] text-text-secondary")}>
        <EyeOff aria-hidden="true" size={15} className="mt-0.5 flex-none" />
        {text("site.crew.seen.notSent")}
      </div>
    </div>
  );
}

/** Wat Tom ziet: his shift on Festival Zuid through Verhoef Crew, and not the agreement above him. A picture: the text is in member.sr. */
function Member() {
  const text = useText();
  return (
    <div aria-hidden="true" className="grid items-start gap-3 min-[861px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className={card}>
        <b className="mb-2 block text-[14px] font-semibold">{text("site.crew.seen.shift")}</b>
        <div className="rounded-[12px] p-3 ring-1 ring-border-subtle ring-inset">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <b className="text-[14px] font-semibold">{member.shift}</b>
            <span className="text-[13px] font-semibold">{member.time}</span>
          </div>
          <small className="block text-[12px] text-text-muted">
            {request.project} · {member.role}
          </small>
          <small className="mt-1 flex items-center gap-1.5 text-[12px] text-text-secondary">
            <MapPin aria-hidden="true" size={12} className="flex-none" />
            {request.place}
          </small>
        </div>
        <small className="mt-3 flex items-center gap-2 text-[12.5px] text-text-secondary">
          <Avatar name={supplier.org} tone="brand" />
          {text("site.crew.seen.via", { org: supplier.org })}
        </small>
      </div>
      <div className={cx(card, "flex gap-2 text-[13px] leading-[1.5] text-text-secondary")}>
        <EyeOff aria-hidden="true" size={15} className="mt-0.5 flex-none" />
        {text("site.crew.seen.hidden")}
      </div>
    </div>
  );
}

/** Wat Dijkman ziet, en wat je mensen zien (A13 4): the same job, from the company above and from Tom below. */
export function CrewSeenBy() {
  const text = useText();
  return (
    <BeforeAfter
      label={text("site.crew.seen.label")}
      nowLabel={text("site.crew.seen.company")}
      nextLabel={text("site.crew.seen.member")}
      sample={text("site.crew.seen.sample")}
      nowText={text("site.crew.seen.company.sr")}
      nextText={text("site.crew.seen.member.sr")}
      now={<Company />}
      next={<Member />}
    />
  );
}
