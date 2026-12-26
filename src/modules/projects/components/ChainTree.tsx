// De keten als boom (E4.5 3.2). Per person who brings people along: his own job, and under it his people, as
// deep as the chain goes. Per link the name, the roles, the days, the price, the difference with the link
// above, a number of missing certificates and yes or no for a locked dossier. Never an outcome. Each link is one row:
// who, the roles and the days, and what is missing on the left; the price and the difference on the right.
import { Link } from "react-router";
import { formatDay, formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card, cx, focusRing } from "~/core/ui";
import {
  type ChainLink,
  type ChainRoot,
  difference,
  linksUnder,
  type Rate,
} from "~/modules/projects/chain";

export function useRateText() {
  const text = useText();
  return (rate: Rate) => {
    if (rate.cents === null || rate.unit === null)
      return text("chain.rate.none");
    const amount = formatMoney(rate.cents);
    if (rate.unit === "day")
      return text("chain.rate.day", {
        amount,
        hours: String(rate.hoursPerDay ?? ""),
      });
    return text(`chain.rate.${rate.unit}`, { amount });
  };
}

/** The rate on the right of a row, with the difference with the link above under it (E4.5 3.2). */
function RateCell({ rate, above }: { rate: Rate; above?: Rate }) {
  const text = useText();
  const rateText = useRateText();
  const diff = above ? difference(above, rate) : null;
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:max-w-[16rem] sm:items-end sm:text-right">
      <p className="m-0 text-[14px] leading-5 font-medium tabular-nums">
        {rateText(rate)}
      </p>
      {above && (
        <p className="m-0 text-[12px] leading-[18px] text-text-muted tabular-nums">
          {diff
            ? text("chain.difference", {
                amount: formatMoney(diff.cents),
                unit: text(`chain.unit.${diff.unit}`),
              })
            : text("chain.difference.none")}
        </p>
      )}
    </div>
  );
}

/**
 * One row of the tree: on the left who it is, the roles and the days, on the right the price. The rows run from
 * edge to edge under a line; how deep a link is shows as an indent with a line before it, and on a phone the price
 * goes under the name.
 */
const rowClass =
  "grid gap-x-6 gap-y-2 border-t border-border-subtle py-3 pr-4 [--chain-step:0.75rem] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:[--chain-step:1.5rem]";

function LinkRow({
  link,
  above,
  all,
  depth,
}: {
  link: ChainLink;
  above: Rate;
  all: ChainLink[];
  depth: number;
}) {
  const text = useText();
  const under = linksUnder(all, link.bookingId);
  const facts = [
    link.roleNames.join(", "),
    text("chain.days", {
      from: formatDay(link.startsOn),
      to: formatDay(link.endsOn),
    }),
  ].filter(Boolean);
  return (
    <li data-chain-link={link.bookingId}>
      <div
        className={rowClass}
        // From the second level each level steps in a little further; on a phone less, so the text keeps room.
        style={{
          paddingLeft: `calc(1rem + ${Math.min(depth - 1, 4)} * var(--chain-step))`,
        }}
      >
        <div className="flex min-w-0 flex-col gap-0.5 border-l-2 border-border-subtle pl-3">
          <p className="m-0 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
            {link.name}
            {link.orgName && link.orgName !== link.name ? (
              <span className="font-normal text-text-secondary">
                {" "}
                · {link.orgName}
              </span>
            ) : null}
          </p>
          <p className="m-0 text-[13px] leading-5 text-text-secondary tabular-nums">
            {facts.join(" · ")}
          </p>
          <p className="m-0 flex flex-wrap gap-x-1 text-[12px] leading-[18px] text-text-muted">
            <span>
              {link.missing === 0
                ? text("chain.missing.none")
                : text("chain.missing", { count: link.missing })}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {link.hasLockedDossier
                ? text("chain.dossier.yes")
                : text("chain.dossier.no")}
            </span>
          </p>
        </div>
        <div className="max-sm:pl-[14px]">
          <RateCell rate={link.rate} above={above} />
        </div>
      </div>
      {under.length > 0 && (
        <ul className="m-0 list-none p-0">
          {under.map((l) => (
            <LinkRow
              key={l.bookingId}
              link={l}
              above={link.rate}
              all={all}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function ChainTree({
  root,
  projectId,
  onMessage,
}: {
  root: ChainRoot;
  projectId: string;
  onMessage: () => void;
}) {
  const text = useText();
  const first = linksUnder(root.links, root.bookingId);
  const own = [
    root.roleNames.join(", "),
    text("chain.days", {
      from: formatDay(root.startsOn),
      to: formatDay(root.endsOn),
    }),
  ].filter(Boolean);
  return (
    <div data-chain-root={root.bookingId}>
      {/* One card per person who brings people along: his own job first, his people under it, the way on in the
          head (a message to him) and in the foot (to Inhuur). It changes nothing. */}
      <Card
        title={text("chain.via", { name: root.name })}
        region
        flush
        action={
          <Button variant="secondary" onClick={onMessage}>
            {text("chain.message", { name: root.name })}
          </Button>
        }
        footer={
          <>
            <p className="m-0 min-w-0 flex-[1_1_16rem] text-[13px] leading-5 text-text-secondary">
              {text("chain.readonly", { name: root.name })}
            </p>
            <Link
              to={href("projectTeam", { id: projectId })}
              className={cx(
                "rounded-sm text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover",
                focusRing,
              )}
            >
              {text("chain.open.team")}
            </Link>
          </>
        }
      >
        <div
          data-chain-own=""
          className="grid gap-x-6 gap-y-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="m-0 text-[14px] leading-5 font-medium">
              {text("chain.own", { name: root.name })}
            </p>
            <p className="m-0 text-[13px] leading-5 text-text-secondary tabular-nums">
              {own.join(" · ")}
            </p>
          </div>
          <RateCell rate={root.rate} />
        </div>
        <ul className="m-0 list-none p-0">
          {first.map((l) => (
            <LinkRow
              key={l.bookingId}
              link={l}
              above={root.rate}
              all={root.links}
              depth={1}
            />
          ))}
        </ul>
      </Card>
    </div>
  );
}
