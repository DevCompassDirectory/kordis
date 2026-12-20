// T5 Berichten, the list (T05 3, ARCHITECTUUR 3.49): every article of Backstage and Uitleg, concepts too,
// read through save-post. Only through AdminLayout, after the code.
import { useQuery } from "@tanstack/react-query";
import { listPosts, type PostSummary } from "~/core/auth/admin";
import { isStale } from "~/core/content/stale";
import "~/core/i18n/admin";
import { formatDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Card, EmptyState, ErrorState, Skeleton } from "~/core/ui";

function Badge({ children }: { children: string }) {
  return <span className="rounded-sm border border-border-subtle px-1.5 py-0.5 text-[12px] text-text-secondary">{children}</span>;
}

function PostRow({ post }: { post: PostSummary }) {
  const text = useText();
  const day = post.folder === "blog" ? post.date : post.lastCheckedAt;
  return (
    <li data-post={`${post.folder}/${post.slug}`} className="flex flex-col gap-2 border-b border-border-subtle py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-[15px] font-medium text-text-primary">{post.title}</span>
        <span className="flex flex-wrap items-center gap-2 text-[13px] text-text-secondary">
          <span>{text(`admin.posts.folder.${post.folder}`)}</span>
          {post.category && post.folder === "blog" && <span>· {text(`site.blog.category.${post.category}` as TextKey)}</span>}
          {day && <span>· {post.folder === "blog" ? formatDay(day) : text("admin.posts.checkedOn", { date: formatDay(day) })}</span>}
          {post.draft && <Badge>{text("admin.posts.draft")}</Badge>}
          {post.folder === "uitleg" && post.lastCheckedAt && isStale(post.lastCheckedAt) && <Badge>{text("admin.posts.stale")}</Badge>}
          {post.invalid && <Badge>{text("admin.posts.invalid")}</Badge>}
        </span>
      </div>
      <Button variant="secondary" size="sm" href={href("adminPost", { folder: post.folder, slug: post.slug })}>
        {text("admin.posts.edit")}
      </Button>
    </li>
  );
}

export default function AdminPostsPage() {
  const text = useText();
  const posts = useQuery({ queryKey: ["adminPosts"], queryFn: listPosts, retry: false });
  return (
    <div data-page="admin-posts">
      <PageShell title={text("admin.posts.title")} primaryAction={{ label: text("admin.posts.new"), href: href("adminPostNew") }} width="wide">
        <Card>
          {posts.isError ? (
            <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void posts.refetch()} />
          ) : !posts.data ? (
            <Skeleton shape="text" count={4} />
          ) : posts.data.length === 0 ? (
            <EmptyState title={text("admin.posts.empty")} />
          ) : (
            <ul>
              {posts.data.map((post) => (
                <PostRow key={`${post.folder}/${post.slug}`} post={post} />
              ))}
            </ul>
          )}
        </Card>
      </PageShell>
    </div>
  );
}
