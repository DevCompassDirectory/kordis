// The head of an article as fields (T05 3), in three parts for the layout of T5: the title and the
// description above the text, the details and publishing in the column beside it, the sources below.
import type { PostFolder, PostSummary } from "~/core/auth/admin";
import { postCategories } from "~/core/content/types";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, Select, TextInput, Textarea } from "~/core/ui";
import type { PostFields as Fields, PostSourceInput } from "~/modules/admin/postSource";

type Set = (part: Partial<Fields>) => void;

export function TitleFields({ fields, set }: { fields: Fields; set: Set }) {
  const text = useText();
  return (
    <div className="flex flex-col gap-4">
      <Field label={text("admin.posts.field.title")} wide>
        <TextInput name="title" value={fields.title} onChange={(title) => set({ title })} />
      </Field>
      <Field label={text("admin.posts.field.description")} wide>
        <Textarea name="description" rows={2} value={fields.description} onChange={(description) => set({ description })} />
      </Field>
    </div>
  );
}

export function DetailFields({ folder, fields, set, slug, learnOptions }: { folder: PostFolder; fields: Fields; set: Set; slug: string; learnOptions: PostSummary[] }) {
  const text = useText();
  return (
    <div className="flex flex-col gap-4">
      <Field label={text("admin.posts.field.slug")} locked={text("admin.posts.field.slug.hint")}>
        <TextInput name="slug" value={slug} onChange={() => undefined} />
      </Field>
      {folder === "blog" ? (
        <>
          <Field label={text("admin.posts.field.category")}>
            <Select
              name="category"
              value={fields.category}
              onChange={(category) => set({ category })}
              options={postCategories.map((c) => ({ value: c, label: text(`site.blog.category.${c}` as TextKey) }))}
            />
          </Field>
          <Field label={text("admin.posts.field.date")} hint={text("admin.posts.field.day.hint")}>
            <TextInput name="date" value={fields.date} onChange={(date) => set({ date })} />
          </Field>
          <Checkbox name="aboutRules" checked={fields.aboutRules} onChange={(aboutRules) => set({ aboutRules })}>
            {text("admin.posts.field.aboutRules")}
          </Checkbox>
          <Field label={text("admin.posts.field.learn")}>
            <Select
              name="learn"
              value={fields.learn}
              onChange={(learn) => set({ learn })}
              options={[{ value: "", label: text("admin.posts.field.learn.none") }, ...learnOptions.map((p) => ({ value: p.slug, label: p.title }))]}
            />
          </Field>
        </>
      ) : (
        <>
          <Field label={text("admin.posts.field.version")}>
            <TextInput name="version" value={fields.version} onChange={(version) => set({ version })} />
          </Field>
          <Field label={text("admin.posts.field.lastCheckedAt")} hint={text("admin.posts.field.day.hint")}>
            <TextInput name="lastCheckedAt" value={fields.lastCheckedAt} onChange={(lastCheckedAt) => set({ lastCheckedAt })} />
          </Field>
        </>
      )}
    </div>
  );
}

export function PublishField({ fields, set }: { fields: Fields; set: Set }) {
  const text = useText();
  return (
    <div className="flex flex-col gap-2">
      <Checkbox name="draft" checked={fields.draft} onChange={(draft) => set({ draft })}>
        {text("admin.posts.field.draft")}
      </Checkbox>
      <p className="text-[13px] text-text-secondary">{text(fields.draft ? "admin.posts.panel.publish.draft" : "admin.posts.panel.publish.live")}</p>
    </div>
  );
}

export function SourcesFields({ fields, set }: { fields: Fields; set: Set }) {
  const text = useText();
  const sources = fields.sources;
  const onChange = (next: PostSourceInput[]) => set({ sources: next });
  const change = (index: number, part: Partial<PostSourceInput>) => onChange(sources.map((s, i) => (i === index ? { ...s, ...part } : s)));
  return (
    <div className="flex flex-col gap-3">
      {sources.map((source, index) => (
        <div key={index} data-source={index} className="flex flex-col gap-3 rounded-md border border-border-subtle p-3">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-text-secondary">{text("admin.posts.source.label", { number: index + 1 })}</p>
            <Button variant="ghost" size="sm" onClick={() => onChange(sources.filter((_, i) => i !== index))}>
              {text("admin.posts.source.remove")}
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px]">
            <Field label={text("admin.posts.source.name")}>
              <TextInput name={`source-${index}-name`} value={source.name} onChange={(name) => change(index, { name })} />
            </Field>
            <Field label={text("admin.posts.source.url")}>
              <TextInput name={`source-${index}-url`} value={source.url} onChange={(url) => change(index, { url })} />
            </Field>
            <Field label={text("admin.posts.source.consultedAt")}>
              <TextInput name={`source-${index}-day`} value={source.consultedAt} onChange={(consultedAt) => change(index, { consultedAt })} />
            </Field>
          </div>
        </div>
      ))}
      <div>
        <Button variant="secondary" size="sm" onClick={() => onChange([...sources, { name: "", url: "", consultedAt: "" }])}>
          {text("admin.posts.source.add")}
        </Button>
      </div>
    </div>
  );
}
