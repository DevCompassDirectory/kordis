// The register of Help in the app (OMBOUWPLAN Deel A, De ? met uitleg en Meer in Help). The step of Help for
// the company (O.66) fills it from the articles per party and adds the routes /help and /help/:artikel. Until
// then it is empty, and HelpTip shows no Meer in Help.

/** The name of an article in Help, such as uitvragen-versturen. */
export type HelpArticle = string;

const articles = new Map<HelpArticle, string>();

/** Where the article stands in the app, or null when it is not in the register. */
export function helpPath(article: HelpArticle): string | null {
  return articles.get(article) ?? null;
}
