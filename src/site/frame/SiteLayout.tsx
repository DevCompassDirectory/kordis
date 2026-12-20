import { Outlet } from "react-router";
import { SiteFrame } from "./SiteFrame";

/**
 * The header and the footer of the site around the pages of logging in (ARCHITECTUUR 3.38): a route
 * layout, so the module of logging in never imports the site. The pages fill the screen between the two,
 * and count no visit.
 */
export default function SiteLayout() {
  return (
    <SiteFrame fill count={false}>
      <Outlet />
    </SiteFrame>
  );
}
