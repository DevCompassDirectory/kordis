// De keten als boom (E4.5 3.2). Per person who brings people along: his own job, and under it his people, as
// deep as the chain goes. Per link the name, the roles, the days, the price, the difference with the link
// above, a number of missing certificates and yes or no for a locked dossier. Never an outcome.
import { formatDay, formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import { type ChainLink, type ChainRoot, difference, linksUnder, type Rate } from "~/modules/projects/chain";

export function useRateText() {
  const text = useText();
  return (rate: Rate) => {
    if (rate.cents === null || rate.unit === null) return text("chain.rate.none");
    const amount = formatMoney(rate.cents);
    if (rate.unit === "day") return text("chain.rate.day", { amount, hours: String(rate.hoursPerDay ?? "") });
    return text(`chain.rate.${rate.unit}`, { amount });
  };
}

function LinkRow({ link, above, all }: { link: ChainLink; above: Rate; all: ChainLink[] }) {
  const text = useText();
  const rateText = useRateText();
  const diff = difference(above, link.rate);
  const under = linksUnder(all, link.bookingId);
  return (
    <li data-chain-link={link.bookingId} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 border-l-2 border-border-subtle pl-4 text-[15px] leading-6">
        <p className="m-0 font-medium">
          {link.name}
          {link.orgName && link.orgName !== link.name ? <span className="font-normal text-text-secondary"> · {link.orgName}</span> : null}
        </p>
        {link.roleNames.length > 0 && <p className="m-0">{link.roleNames.join(", ")}</p>}
        <p className="m-0 text-text-secondary tabular-nums">{text("chain.days", { from: formatDay(link.startsOn), to: formatDay(link.endsOn) })}</p>
        <p className="m-0 tabular-nums">{rateText(link.rate)}</p>
        <p className="m-0 text-text-secondary tabular-nums">
          {diff ? text("chain.difference", { amount: formatMoney(diff.cents), unit: text(`chain.unit.${diff.unit}`) }) : text("chain.difference.none")}
        </p>
        <p className="m-0">{link.missing === 0 ? text("chain.missing.none") : text("chain.missing", { count: link.missing })}</p>
        <p className="m-0">{link.hasLockedDossier ? text("chain.dossier.yes") : text("chain.dossier.no")}</p>
      </div>
      {under.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-4 pl-6">
          {under.map((l) => (
            <LinkRow key={l.bookingId} link={l} above={link.rate} all={all} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function ChainTree({ root, projectId, onMessage }: { root: ChainRoot; projectId: string; onMessage: () => void }) {
  const text = useText();
  const rateText = useRateText();
  const first = linksUnder(root.links, root.bookingId);
  return (
    <section data-chain-root={root.bookingId}>
      <Card>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 text-[15px] leading-6">
            <h3 className="m-0 text-[17px] leading-[26px] font-medium">{text("chain.via", { name: root.name })}</h3>
            <p className="m-0">{text("chain.own", { name: root.name })}</p>
            {root.roleNames.length > 0 && <p className="m-0">{root.roleNames.join(", ")}</p>}
            <p className="m-0 text-text-secondary tabular-nums">{text("chain.days", { from: formatDay(root.startsOn), to: formatDay(root.endsOn) })}</p>
            <p className="m-0 tabular-nums">{rateText(root.rate)}</p>
          </div>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {first.map((l) => (
              <LinkRow key={l.bookingId} link={l} above={root.rate} all={root.links} />
            ))}
          </ul>
          <p className="m-0 text-[14px] text-text-secondary">{text("chain.readonly", { name: root.name })}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onMessage}>
              {text("chain.message", { name: root.name })}
            </Button>
            <Button variant="ghost" href={href("projectTeam", { id: projectId })}>
              {text("chain.open.team")}
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
