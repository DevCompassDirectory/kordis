import { Outlet } from "react-router";
import { cx } from "~/core/ui";
import { siteWrap } from "~/site/blocks/Section";
import { AuthAside } from "./AuthAside";
import { SiteFrame } from "./SiteFrame";

/**
 * The header and the footer of the site around the pages of logging in (ARCHITECTUUR 3.38): a route
 * layout, so the module of logging in never imports the site. The pages fill the screen between the two,
 * and count no visit. On a wide screen the page stands in the left half and the Planbord in the right
 * (O.30, ARCHITECTUUR 3.166).
 */
export default function SiteLayout() {
  return (
    <SiteFrame fill count={false}>
      <div
        data-auth-layout
        className={cx(siteWrap, "grid w-full flex-1 gap-6 pt-4 pb-10 lg:grid-cols-[1fr_1.1fr] lg:pt-10 lg:pb-16 min-[90rem]:pt-16 min-[90rem]:pb-24")}
      >
        <div className="flex flex-col">
          <Outlet />
        </div>
        <AuthAside />
      </div>
    </SiteFrame>
  );
}
