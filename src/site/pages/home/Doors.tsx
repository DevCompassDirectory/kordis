import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing } from "~/core/ui";
import { h2 } from "~/site/blocks/heading";

// Two doors next to each other and the same size: one filled in the brand colour, one sunken. Under
// them a line for who brings their own people (A01 3.7, DESIGN-SITE 4).
const door = "flex flex-col items-start rounded-2xl p-8 md:p-10";

export function Doors() {
  const text = useText();
  return (
    <>
      <div data-door="companies" className={cx(door, "bg-interactive text-on-interactive")}>
        <h3 className={cx(h2, "text-[clamp(24px,3vw,32px)]")}>{text("site.home.doors.companies.title")}</h3>
        <p className="m-0 mt-3.5 mb-7 flex-1 text-[17px] leading-[1.6] opacity-90">{text("site.home.doors.companies.body")}</p>
        <Button variant="secondary" href={href("forCompanies")}>
          {text("site.home.doors.companies.link")}
        </Button>
      </div>
      <div data-door="workers" className={cx(door, "border border-border-subtle bg-surface-sunken")}>
        <h3 className={cx(h2, "text-[clamp(24px,3vw,32px)]")}>{text("site.home.doors.workers.title")}</h3>
        <p className="m-0 mt-3.5 text-[17px] leading-[1.6] text-text-secondary">{text("site.home.doors.workers.body")}</p>
        <p className="m-0 mt-3 mb-7 flex-1 text-[17px] leading-[1.6] font-semibold">{text("site.home.doors.workers.free")}</p>
        <Button href={href("forWorkers")}>{text("site.home.doors.workers.link")}</Button>
      </div>
      <p className="m-0 text-[15px] leading-[1.6] text-text-secondary md:col-span-2">
        {text("site.home.doors.crew")}{" "}
        <Link to={href("ownCrew")} className={cx("rounded-sm font-semibold", focusRing)}>
          {text("site.nav.audience.crew")}
        </Link>
      </p>
    </>
  );
}
