// The top pages, where visitors come from, phone or computer, and the clicks on the pilot button (T04 3).
import { useQuery } from "@tanstack/react-query";
import type { VisitBlocks, VisitPeriod } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { postTitles } from "~/modules/admin/postTitles";
import { FillTrack } from "~/core/patterns";
import { Empty, VisitBlock } from "./VisitBlock";

function PageList({ data }: { data: VisitBlocks["pages"] }) {
  const titles = useQuery({ queryKey: ["postTitles", data.map((p) => p.path)], queryFn: () => postTitles(data.map((p) => p.path)) });
  return (
    <ol className="flex flex-col gap-3">
      {data.map((p) => (
        <li key={p.path} data-page-path={p.path} className="text-[14px]">
          <div className="flex justify-between gap-3">
            <span className="min-w-0 truncate text-text-primary">{titles.data?.[p.path] ?? p.path}</span>
            <span className="flex-none text-text-secondary tabular-nums">
              {p.views} · {p.share}%
            </span>
          </div>
          <div className="mt-1.5">
            <FillTrack firm={p.share} total={100} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function TopPages({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="pages" days={days} title={text("admin.visits.pages")}>
      {(data: VisitBlocks["pages"]) => (data.length === 0 ? <Empty /> : <PageList data={data} />)}
    </VisitBlock>
  );
}

export function Referrers({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="referrers" days={days} title={text("admin.visits.referrers")}>
      {(data: VisitBlocks["referrers"]) => {
        if (data.length === 0) return <Empty />;
        const total = data.reduce((sum, r) => sum + r.visits, 0);
        return (
          <ol className="flex flex-col gap-3">
            {data.map((r) => (
              <li key={r.host ?? "direct"} className="text-[14px]">
                <div className="flex justify-between gap-3">
                  <span className="min-w-0 truncate text-text-primary">{r.host ?? text("admin.visits.direct")}</span>
                  <span className="flex-none text-text-secondary tabular-nums">{r.visits}</span>
                </div>
                <div className="mt-1.5">
                  <FillTrack firm={r.visits} total={total} />
                </div>
              </li>
            ))}
          </ol>
        );
      }}
    </VisitBlock>
  );
}

export function Devices({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="devices" days={days} title={text("admin.visits.devices")}>
      {(data: VisitBlocks["devices"]) => {
        const total = data.mobile + data.desktop;
        if (total === 0) return <Empty />;
        const mobile = Math.round((100 * data.mobile) / total);
        return (
          <div className="flex flex-col gap-3">
            <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full bg-surface-sunken">
              <span className="bg-interactive" style={{ width: `${mobile}%` }} />
              <span className="bg-interactive-subtle" style={{ width: `${100 - mobile}%` }} />
            </div>
            <dl className="flex justify-between text-[14px]">
              <div className="flex gap-2">
                <dt className="text-text-secondary">{text("admin.visits.mobile")}</dt>
                <dd className="text-text-primary tabular-nums">{mobile}%</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-text-secondary">{text("admin.visits.desktop")}</dt>
                <dd className="text-text-primary tabular-nums">{100 - mobile}%</dd>
              </div>
            </dl>
          </div>
        );
      }}
    </VisitBlock>
  );
}

export function CtaClicks({ days }: { days: VisitPeriod }) {
  const text = useText();
  return (
    <VisitBlock block="cta" days={days} title={text("admin.visits.cta")}>
      {(data: VisitBlocks["cta"]) => (
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-text-secondary">{text("admin.visits.cta.note")}</p>
          {data.length === 0 ? (
            <Empty />
          ) : (
            <ol className="flex flex-col gap-2">
              {data.map((c) => (
                <li key={`${c.path}-${c.place}`} className="flex justify-between gap-3 text-[14px]">
                  <span className="min-w-0 truncate text-text-primary">
                    {c.path} <span className="text-text-muted">{c.place}</span>
                  </span>
                  <span className="flex-none text-text-secondary tabular-nums">{c.clicks}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </VisitBlock>
  );
}
