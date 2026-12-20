import { robotsTxt, fileResponse } from "./build";

// robots for search engines and readers, built in advance (ARCHITECTUUR 3.33). A route without a page.
export function loader(): Response {
  return fileResponse(robotsTxt(), "text/plain");
}
