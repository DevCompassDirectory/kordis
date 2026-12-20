// The text in Markdown and a preview as it comes on the site (T05 3), built with the compile step of the
// build itself. Three views: writing, the preview, or both side by side. The preview shows only when the
// head passes.
import { useMemo, useState } from "react";
import type { PostFolder } from "~/core/auth/admin";
import { compileContent } from "~/core/content/compile";
import { ProseParts } from "~/core/content/Prose";
import { useText } from "~/core/i18n/useText";
import { cx, Field, tabPanelProps, Tabs, Textarea } from "~/core/ui";

type View = "write" | "preview" | "both";

function Preview({ folder, source }: { folder: PostFolder; source: string }) {
  const text = useText();
  const compiled = useMemo(() => {
    try {
      return compileContent(source, `content/${folder}/voorbeeld.md`);
    } catch {
      return null;
    }
  }, [folder, source]);
  return (
    <section aria-label={text("admin.posts.preview")} data-preview="" className="min-w-0 rounded-md border border-border-subtle bg-surface-sunken/40 p-5">
      {compiled ? (
        <>
          <p className="mb-4 text-[24px] leading-8 font-semibold text-text-primary">{compiled.meta.title}</p>
          <ProseParts parts={compiled.parts} summary={folder === "uitleg"} />
        </>
      ) : (
        <p className="text-[14px] text-text-secondary">{text("admin.posts.preview.invalid")}</p>
      )}
    </section>
  );
}

export function MarkdownEditor({ folder, source, body, onChange }: { folder: PostFolder; source: string; body: string; onChange: (body: string) => void }) {
  const text = useText();
  const [view, setView] = useState<View>("write");
  const tabs = [
    { key: "write", label: text("admin.posts.view.write") },
    { key: "preview", label: text("admin.posts.preview") },
    { key: "both", label: text("admin.posts.view.both") },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div aria-label={text("admin.posts.view.label")} role="group">
        <Tabs tabs={tabs} active={view} onChange={(key) => setView(key as View)} />
      </div>
      <div {...tabPanelProps(view)} className={cx("grid grid-cols-1 gap-4", view === "both" && "xl:grid-cols-2")}>
        {view !== "preview" && (
          <div>
            <Field label={text("admin.posts.field.body")} wide>
              <Textarea name="body" rows={24} value={body} onChange={onChange} />
            </Field>
          </div>
        )}
        {view !== "write" && <Preview folder={folder} source={source} />}
      </div>
    </div>
  );
}
