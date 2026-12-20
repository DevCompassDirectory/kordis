import { sitemapXml, fileResponse } from "./build";

// sitemap for search engines and readers, built in advance (ARCHITECTUUR 3.33). A route without a page.
export function loader(): Response {
  return fileResponse(sitemapXml(), "application/xml");
}
