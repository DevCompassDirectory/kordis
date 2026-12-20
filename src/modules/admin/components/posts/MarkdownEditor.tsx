// The text in Markdown with, beside it, a preview as it comes on the site (T05 3), built with the
// compile step of the build itself. The preview shows only when the head passes.
import { useMemo } from "react";
import type { PostFolder } from "~/core/auth/admin";
import { compileContent } from "~/core/content/compile";
import { ProseParts } from "~/core/content/Prose";
import { useText } from "~/core/i18n/useText";
import { Field, Textarea } from "~/core/ui";

export function MarkdownEditor({ folder, source, body, onChange }: { folder: PostFolder; source: string; body: string; onChange: (body: string) => void }) {
  const text = useText();
  const compiled = useMemo(() => {
    try {
      return compileContent(source, `content/${folder}/voorbeeld.md`);
    } catch {
      return null;
    }
  }, [folder, source]);
  return (
    <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
      <Field label={text("admin.posts.field.body")}>
        <Textarea name="body" rows={18} value={body} onChange={onChange} />
      </Field>
      <section aria-label={text("admin.posts.preview")} data-preview="" className="min-w-0 rounded-md border border-border-subtle bg-surface p-4">
        <h2 className="mb-3 text-[13px] font-medium text-text-secondary">{text("admin.posts.preview")}</h2>
        {compiled ? (
          <>
            <p className="mb-4 text-[22px] leading-7 font-semibold text-text-primary">{compiled.meta.title}</p>
            <ProseParts parts={compiled.parts} summary={folder === "uitleg"} />
          </>
        ) : (
          <p className="text-[14px] text-text-secondary">{text("admin.posts.preview.invalid")}</p>
        )}
      </section>
    </div>
  );
}
