import { feedXml, fileResponse } from "./build";

// feed for search engines and readers, built in advance (ARCHITECTUUR 3.33). A route without a page.
export function loader(): Response {
  return fileResponse(feedXml(), "application/rss+xml");
}
