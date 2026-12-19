import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { routePath } from "./core/routing/paths";

// The paths come from the register in core/routing/paths.ts. A page is added here when it is built.
export default [
  index("site/pages/HomePage.tsx"),
  route(routePath("start"), "modules/start/pages/StartPage.tsx"),
] satisfies RouteConfig;
