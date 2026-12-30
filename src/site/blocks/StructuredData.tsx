/**
 * Structured data for search engines, in the page itself and not in the head (ARCHITECTUUR 3.157). A script
 * in the head is placed by React among the tags the dev server rewrites, and a change of page then failed
 * with Er ging iets mis. Search engines read JSON-LD anywhere in the page. A < in the text is escaped, so a
 * question can never close the script.
 */
export function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json" data-structured="" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
