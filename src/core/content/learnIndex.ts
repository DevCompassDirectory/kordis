// The titles of the published articles in Uitleg, for HelpLink (step 1.1, ARCHITECTUUR 3.56). The glob
// takes only `title` from each compiled article, so the text of the article stays out of the app. A
// concept has the title null and stands nowhere.
const titles = import.meta.glob<string | null>("/content/uitleg/*.md", { eager: true, import: "title" });

const bySlug = new Map(
  Object.entries(titles)
    .filter((entry): entry is [string, string] => typeof entry[1] === "string")
    .map(([path, title]) => [path.slice(path.lastIndexOf("/") + 1, -3), title]),
);

/** The slug of an article in content/uitleg, such as twijfel. */
export type LearnSlug = string;

export function learnTitle(slug: LearnSlug): string | null {
  return bySlug.get(slug) ?? null;
}
