import { type RouteConfig, index, route } from "@react-router/dev/routes";

// From F.2 the paths come from the register in src/core/routing/paths.ts.
export default [
  index("site/pages/HomePage.tsx"),
  route("start", "modules/start/pages/StartPage.tsx"),
] satisfies RouteConfig;
