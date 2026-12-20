// T5, one article: new on /beheer/berichten/nieuw, or edit on /beheer/berichten/:folder/:slug (T05,
// ARCHITECTUUR 3.49). Saving goes through save-post: the head is checked as in the build, then the file
// is committed as Kordis and Vercel builds again.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { wordingIssues } from "~shared/wording.ts";
import { getPost, listPosts, type PostFolder, type SaveAnswer, savePost } from "~/core/auth/admin";
import { today } from "~/core/content/stale";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, Card, ErrorState, Field, InlineNotice, Select, Skeleton, useToast } from "~/core/ui";
import { MarkdownEditor } from "~/modules/admin/components/posts/MarkdownEditor";
import { IssuesNotice, WordingNotice } from "~/modules/admin/components/posts/Notices";
import { DetailFields, PublishField, SourcesFields, TitleFields } from "~/modules/admin/components/posts/PostFields";
import { emptyFields, type PostFields as Fields, slugFrom, toFields, toSource } from "~/modules/admin/postSource";

type Problem = { kind: "issues"; issues: Extract<SaveAnswer, { saved: false }>["issues"] } | { kind: "failed" } | { kind: "exists" };

function Editor({
  initialFolder,
  initial,
  initialSha,
  fixedSlug,
  conflicted = false,
  onConflict,
}: {
  initialFolder: PostFolder;
  initial: Fields;
  initialSha: string | null;
  fixedSlug: string | null;
  /** The form was started again with the newer version from GitHub. */
  conflicted?: boolean;
  onConflict?: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queries = useQueryClient();
  const [folder, setFolder] = useState<PostFolder>(initialFolder);
  const [fields, setFields] = useState(initial);
  const [sha, setSha] = useState(initialSha);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const posts = useQuery({ queryKey: ["adminPosts"], queryFn: listPosts, retry: false });
  const set = (part: Partial<Fields>) => setFields((current) => ({ ...current, ...part }));
  const slug = fixedSlug ?? slugFrom(fields.title);
  const source = useMemo(() => toSource(folder, fields), [folder, fields]);
  const wording = useMemo(() => wordingIssues(`${fields.title}\n${fields.description}\n${fields.body}`), [fields]);

  async function save() {
    setSaving(true);
    setProblem(null);
    const result = await savePost(folder, slug, source, sha).catch(() => null);
    setSaving(false);
    if (!result || (!result.ok && result.error.code !== "conflict")) return setProblem({ kind: "failed" });
    if (!result.ok) {
      if (!fixedSlug) return setProblem({ kind: "exists" });
      onConflict?.();
      await queries.invalidateQueries({ queryKey: ["adminPost", folder, fixedSlug] });
      return;
    }
    if (!result.data.saved) return setProblem({ kind: "issues", issues: result.data.issues });
    setSha(result.data.sha);
    toast.confirm(text(fields.draft ? "admin.posts.saved.draft" : "admin.posts.saved"));
    await queries.invalidateQueries({ queryKey: ["adminPosts"] });
    if (!fixedSlug) navigate(href("adminPost", { folder, slug }), { replace: true });
  }

  return (
    <PageShell
      title={fixedSlug ? text("admin.posts.edit.title") : text("admin.posts.new")}
      back={{ label: text("admin.posts.back"), href: href("adminPosts") }}
      primaryAction={{ label: text("admin.posts.save"), onClick: () => void save(), loading: saving, disabled: !slug }}
      width="wide"
    >
      <div className="flex flex-col gap-6">
        {problem?.kind === "issues" && <IssuesNotice issues={problem.issues} />}
        {problem?.kind === "failed" && (
          <InlineNotice variant="alert" title={text("admin.posts.failed")} action={<Button variant="secondary" size="sm" onClick={() => void save()}>{text("common.retry")}</Button>} />
        )}
        {conflicted && !problem && <InlineNotice variant="alert" title={text("admin.posts.conflict")} />}
        {problem?.kind === "exists" && <InlineNotice variant="alert" title={text("admin.posts.exists")} />}
        <WordingNotice words={wording.words} dash={wording.dash} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-6">
            <TitleFields fields={fields} set={set} />
            <MarkdownEditor folder={folder} source={source} body={fields.body} onChange={(body) => set({ body })} />
            {folder === "blog" && (
              <Card title={text("admin.posts.sources")}>
                <SourcesFields fields={fields} set={set} />
              </Card>
            )}
          </div>
          <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
            <Card title={text("admin.posts.panel.publish")}>
              <PublishField fields={fields} set={set} />
            </Card>
            <Card title={text("admin.posts.panel.details")}>
              <div className="flex flex-col gap-4">
                {!fixedSlug && (
                  <Field label={text("admin.posts.field.folder")}>
                    <Select
                      name="folder"
                      value={folder}
                      onChange={(value) => setFolder(value)}
                      options={[
                        { value: "blog" as PostFolder, label: text("admin.posts.folder.blog") },
                        { value: "uitleg" as PostFolder, label: text("admin.posts.folder.uitleg") },
                      ]}
                    />
                  </Field>
                )}
                <DetailFields folder={folder} fields={fields} set={set} slug={slug} learnOptions={(posts.data ?? []).filter((p) => p.folder === "uitleg")} />
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}

function EditPost({ folder, slug }: { folder: PostFolder; slug: string }) {
  const text = useText();
  const post = useQuery({ queryKey: ["adminPost", folder, slug], queryFn: () => getPost(folder, slug), retry: false });
  const [conflicted, setConflicted] = useState(false);
  const initial = useMemo(() => (post.data ? toFields(post.data.source) : null), [post.data]);
  if (post.isError)
    return (
      <PageShell title={text("admin.posts.edit.title")} back={{ label: text("admin.posts.back"), href: href("adminPosts") }} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void post.refetch()} />
      </PageShell>
    );
  if (!initial || !post.data)
    return (
      <PageShell title={null} primaryAction={null}>
        <Skeleton shape="text" count={6} />
      </PageShell>
    );
  // A new version from GitHub (after a conflict) starts the form again with that version.
  return (
    <Editor
      key={post.data.sha}
      initialFolder={folder}
      initial={initial}
      initialSha={post.data.sha}
      fixedSlug={slug}
      conflicted={conflicted}
      onConflict={() => setConflicted(true)}
    />
  );
}

export default function AdminPostPage() {
  const { folder, slug } = useParams();
  if (folder !== undefined && folder !== "blog" && folder !== "uitleg") notFound();
  const fresh = useMemo(() => emptyFields(today()), []);
  return (
    <div data-page="admin-post">
      {folder === undefined ? (
        <Editor initialFolder="blog" initial={fresh} initialSha={null} fixedSlug={null} />
      ) : (
        <EditPost folder={folder as PostFolder} slug={slug ?? ""} />
      )}
    </div>
  );
}
