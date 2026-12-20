import { Link, useParams } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ArticleHeader } from "~/site/blocks/ArticleHeader";
import { ArticleSources } from "~/site/blocks/ArticleSources";
import { ProseParts } from "~/site/blocks/Prose";
import { StaleNotice } from "~/site/blocks/StaleNotice";
import { h1 } from "~/site/blocks/heading";
import { AppExample } from "~/site/examples/AppExample";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { articleHref, articleIcon, findArticle, groupHref, groupOf, relatedArticles, staleAtBuild } from "~/site/learn";
import { ArticleFacts, ArticleToc } from "./learn/ArticleAside";
import { ArticleCard } from "./learn/ArticleCard";
import { ArticleCover } from "./learn/ArticleCover";

/** The own title and description of each article, and the article as structured data (A17 8). The pattern of the titles of the site comes at V.18. */
export function meta({ params }: { params: { slug?: string } }) {
  const article = findArticle(params.slug);
  if (!article) return [];
  return [
    { title: article.meta.title },
    { name: "description", content: article.meta.description },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.meta.title,
        description: article.meta.description,
        dateModified: article.meta.lastCheckedAt,
        inLanguage: "nl",
        publisher: { "@type": "Organization", name: "Kordis" },
      },
    },
  ];
}

// A17 An article in Leren: the head, the answer in short, the text, Wat niet vaststaat, Zo werkt dit in
// Kordis with an example from the app, the sources, at most three related articles, and the line that
// this is explanation and no advice. An address that does not exist shows a link to the overview.
export default function LearnArticlePage() {
  const text = useText();
  const article = findArticle(useParams().slug);
  if (!article) {
    return (
      <SiteFrame page="learn-not-found">
        <div className="mx-auto max-w-[1120px] px-5 py-20 md:px-8">
          <h1 className={h1}>{text("site.learn.notFound.title")}</h1>
          <p className="m-0 mt-5 text-[17px]">
            <Link to={href("learn")}>{text("site.learn.notFound.link")}</Link>
          </p>
        </div>
      </SiteFrame>
    );
  }
  const { meta } = article;
  const related = relatedArticles(article);
  return (
    <SiteFrame page="learn-article">
      <article data-learn-article={article.slug} className="mx-auto flex max-w-[1120px] flex-col gap-10 px-5 pt-11 pb-20 md:px-8 md:pt-16">
        <StaleNotice kind="learn" since={meta.lastCheckedAt} staleAtBuild={staleAtBuild(article)} />
        <div data-article-hero="" className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          <ArticleHeader
            kind="learn"
            title={meta.title}
            description={meta.description}
            readingMinutes={article.readingMinutes}
            version={meta.version}
            lastCheckedAt={meta.lastCheckedAt}
            group={{ label: text(groupOf(article).label), href: groupHref(article) }}
            learnHref={href("learn")}
          />
          <div className="max-w-[400px]">
            <ArticleCover icon={articleIcon(article)} seed={article.slug} size="large" />
          </div>
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <div className="flex min-w-0 flex-col gap-10">
            <ProseParts parts={article.parts} summary kordisExtra={meta.example && <AppExample name={meta.example} />} />
            <ArticleSources sources={meta.sources} />
          </div>
          <aside data-article-sidebar="" className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <div className="hidden lg:block">
              <ArticleToc toc={article.toc} />
            </div>
            <ArticleFacts article={article} />
          </aside>
        </div>
        {related.length > 0 && (
          <section id="verwante-artikelen" data-learn-related="" className="border-t border-border-subtle pt-8">
            <h2 className="m-0 text-[22px] leading-[1.25] font-[650]">{text("site.article.related")}</h2>
            <ul className="m-0 mt-5 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => (
                <li key={other.slug}>
                  <ArticleCard
                    title={other.meta.title}
                    summary={other.meta.description}
                    checkedAt={other.meta.lastCheckedAt}
                    readingMinutes={other.readingMinutes}
                    href={articleHref(other.slug)}
                    topic={text(groupOf(other).label)}
                    icon={articleIcon(other)}
                    seed={other.slug}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <p data-learn-disclaimer="" className="m-0 max-w-[68ch] text-[15px] leading-[1.6] text-text-muted">
          {text("site.article.disclaimer")}
        </p>
      </article>
    </SiteFrame>
  );
}
