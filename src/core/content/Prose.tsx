import type { ReactNode } from "react";
import type { ContentPart } from "~/core/content/types";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui/focus";

/**
 * Text to read: at most 68 characters a line (DESIGN, Leesbare tekst), with subheadings, lists, quotes,
 * links and tables that scroll sideways on a phone (A17 8). Only the tokens, no typography package.
 */
const shared = cx(
  "max-w-[68ch] text-text-secondary",
  "[&_p]:my-0 [&_strong]:font-semibold [&_strong]:text-text-primary",
  "[&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24 [&_h2]:text-text-primary [&_h3]:text-text-primary",
  "[&>:first-child]:mt-0",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:pl-1",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border-strong [&_blockquote]:pl-4 [&_blockquote]:text-text-primary",
  "[&_code]:rounded-sm [&_code]:bg-surface-sunken [&_code]:px-1",
  "[&_hr]:border-border-subtle",
  "[&_[data-table-scroll]]:overflow-x-auto",
  // A table of two columns fits on a phone; a wider one keeps its width and scrolls sideways (O.28).
  "[&_table]:w-full [&_table:has(th:nth-child(3))]:min-w-[480px] [&_table]:border-collapse",
  "[&_th]:border-b [&_th]:border-border-default [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_th]:text-text-primary",
  "[&_td]:border-b [&_td]:border-border-subtle [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
);

/** The size of the site: an article or a legal text. */
const site = cx(
  "text-[17px] leading-[1.7]",
  "[&_p+p]:mt-4",
  "[&_h2]:mt-11 [&_h2]:mb-3 [&_h2]:text-[26px] [&_h2]:leading-[1.2] [&_h2]:font-[650] [&_h2]:tracking-[-0.015em]",
  "[&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-[19px] [&_h3]:leading-[1.3] [&_h3]:font-[650]",
  "[&_ul]:my-4 [&_ol]:my-4 [&_li]:mt-1.5",
  "[&_blockquote]:my-5 [&_code]:text-[15px] [&_hr]:my-8",
  "[&_[data-table-scroll]]:my-5 [&_table]:text-[15px]",
);

/**
 * The size of a document inside the app, such as the text to sign (D3): the running text of the app
 * (14px/22), and a heading of the document as large as the head of its card (14px/20), never larger. The
 * page already names the document, so its own heading of level 1 is there for a screen reader only.
 */
const app = cx(
  "text-[14px] leading-[22px]",
  "[&_p+p]:mt-3",
  "[&_h1]:sr-only [&_h1+*]:mt-0!",
  "[&_h2]:mt-6 [&_h2]:mb-1.5 [&_h2]:text-[14px] [&_h2]:leading-5 [&_h2]:font-semibold",
  "[&_h3]:mt-5 [&_h3]:mb-1 [&_h3]:text-[13px] [&_h3]:leading-5 [&_h3]:font-semibold",
  "[&_ul]:my-3 [&_ol]:my-3 [&_li]:mt-1",
  "[&_blockquote]:my-4 [&_code]:text-[13px] [&_hr]:my-6",
  "[&_[data-table-scroll]]:my-4 [&_table]:text-[13px]",
);

export interface ProseProps {
  children: ReactNode;
  /** "site" (the default) for an article or a legal text, "app" for a document shown inside the app. */
  size?: "site" | "app";
}

export function Prose({ children, size = "site" }: ProseProps) {
  return (
    <div data-prose={size} className={cx(shared, size === "app" ? app : site)}>
      {children}
    </div>
  );
}

const asideTitle = {
  open: "site.article.open.title",
  kordis: "site.article.kordis.title",
} as const;

/** The anchors of the two blocks and of In het kort, for Op deze pagina (ARCHITECTUUR 3.27). */
export const proseAnchors = {
  summary: "in-het-kort",
  open: "wat-niet-vaststaat",
  kordis: "zo-werkt-dit-in-kordis",
} as const;

/** Splits the first paragraph off a part, for In het kort. */
/** Everything before the first subheading: the short version of a legal text (B1 3, B2 3). */
function beforeFirstHeading(html: string): [string, string] {
  const end = html.indexOf("<h2");
  if (end <= 0) return ["", html];
  return [html.slice(0, end), html.slice(end)];
}

function firstParagraph(html: string): [string, string] {
  const end = html.indexOf("</p>");
  if (!html.startsWith("<p>") || end === -1) return ["", html];
  return [html.slice(0, end + 4), html.slice(end + 4)];
}

/**
 * The body of a built Markdown file. The two separate blocks of A17 3 get a surface of their own and
 * their heading from the texts, so they stand apart from the explanation. Wat niet vaststaat is sunken,
 * Zo werkt dit in Kordis has the brand edge.
 */
export function ProseParts({
  parts,
  summary = false,
  kordisExtra,
}: {
  parts: ContentPart[];
  /**
   * The first paragraph is the answer in short (A17 3), larger, with a heading for a screen reader.
   * "intro": everything before the first subheading is In het kort, as on a legal page.
   */
  summary?: boolean | "intro";
  /** Something from the app under the text of Zo werkt dit in Kordis. */
  kordisExtra?: ReactNode;
}) {
  const text = useText();
  return (
    <Prose>
      {parts.map((part, index) => {
        if (part.kind === "text" && summary && index === 0) {
          const [first, rest] =
            summary === "intro"
              ? beforeFirstHeading(part.html)
              : firstParagraph(part.html);
          return (
            <div key={index}>
              {first && (
                <section
                  id={proseAnchors.summary}
                  data-summary=""
                  className="mb-8 scroll-mt-24 rounded-2xl bg-surface-tint px-5 py-5 md:px-7 md:py-6"
                >
                  <h2 className="mt-0! mb-2! text-[15px]! leading-6! font-semibold! text-text-primary!">
                    {text("site.article.summary")}
                  </h2>
                  <div
                    className={cx(
                      "text-text-primary [&>:first-child]:mt-0 [&>:last-child]:mb-0",
                      summary === "intro"
                        ? "text-[17px] leading-[1.6]"
                        : "text-[19px] leading-[1.6]",
                    )}
                    dangerouslySetInnerHTML={{ __html: first }}
                  />
                </section>
              )}
              <div
                className="[&>:first-child]:mt-0"
                dangerouslySetInnerHTML={{ __html: rest }}
              />
            </div>
          );
        }
        return part.kind === "text" ? (
          <div
            key={index}
            className="[&+*]:mt-4 [&>:first-child]:mt-0"
            dangerouslySetInnerHTML={{ __html: part.html }}
          />
        ) : (
          <aside
            key={index}
            id={proseAnchors[part.kind]}
            data-aside={part.kind}
            className={cx(
              "my-8 scroll-mt-24 rounded-2xl px-5 py-5 md:px-7 md:py-6",
              part.kind === "open"
                ? "bg-surface-sunken"
                : "border border-border-subtle bg-surface-raised",
            )}
          >
            <h2 className="mt-0! mb-2! text-[17px]! leading-[1.4]! font-semibold">
              {text(asideTitle[part.kind])}
            </h2>
            <div
              className="[&>:first-child]:mt-0"
              dangerouslySetInnerHTML={{ __html: part.html }}
            />
            {part.kind === "kordis" && kordisExtra && (
              <div data-aside-example="" className="mt-5 max-w-[460px]">
                {kordisExtra}
              </div>
            )}
          </aside>
        );
      })}
    </Prose>
  );
}
