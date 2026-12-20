// The head of an article as fields (T05 3): per kind what the schema of the build asks.
import type { PostFolder, PostSummary } from "~/core/auth/admin";
import { postCategories } from "~/core/content/types";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, Select, TextInput, Textarea } from "~/core/ui";
import type { PostFields as Fields, PostSourceInput } from "~/modules/admin/postSource";

export interface PostFieldsProps {
  folder: PostFolder;
  fields: Fields;
  onChange: (fields: Fields) => void;
  /** The address, fixed once saved. */
  slug: string;
  learnOptions: PostSummary[];
}

function Sources({ sources, onChange }: { sources: PostSourceInput[]; onChange: (sources: PostSourceInput[]) => void }) {
  const text = useText();
  const set = (index: number, part: Partial<PostSourceInput>) => onChange(sources.map((s, i) => (i === index ? { ...s, ...part } : s)));
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-[15px] font-medium text-text-primary">{text("admin.posts.sources")}</legend>
      {sources.map((source, index) => (
        <div key={index} data-source={index} className="flex flex-col gap-3 rounded-md border border-border-subtle p-3">
          <p className="text-[13px] text-text-secondary">{text("admin.posts.source.label", { number: index + 1 })}</p>
          <Field label={text("admin.posts.source.name")}>
            <TextInput name={`source-${index}-name`} value={source.name} onChange={(name) => set(index, { name })} />
          </Field>
          <Field label={text("admin.posts.source.url")}>
            <TextInput name={`source-${index}-url`} value={source.url} onChange={(url) => set(index, { url })} />
          </Field>
          <Field label={text("admin.posts.source.consultedAt")} hint={text("admin.posts.field.day.hint")}>
            <TextInput name={`source-${index}-day`} value={source.consultedAt} onChange={(consultedAt) => set(index, { consultedAt })} />
          </Field>
          <div>
            <Button variant="ghost" size="sm" onClick={() => onChange(sources.filter((_, i) => i !== index))}>
              {text("admin.posts.source.remove")}
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button variant="secondary" size="sm" onClick={() => onChange([...sources, { name: "", url: "", consultedAt: "" }])}>
          {text("admin.posts.source.add")}
        </Button>
      </div>
    </fieldset>
  );
}

export function PostFields({ folder, fields, onChange, slug, learnOptions }: PostFieldsProps) {
  const text = useText();
  const set = (part: Partial<Fields>) => onChange({ ...fields, ...part });
  return (
    <div className="flex flex-col gap-4">
      <Field label={text("admin.posts.field.title")}>
        <TextInput name="title" value={fields.title} onChange={(title) => set({ title })} />
      </Field>
      <Field label={text("admin.posts.field.slug")} locked={text("admin.posts.field.slug.hint")}>
        <TextInput name="slug" value={slug} onChange={() => undefined} />
      </Field>
      <Field label={text("admin.posts.field.description")}>
        <Textarea name="description" rows={2} value={fields.description} onChange={(description) => set({ description })} />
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
      <Sources sources={fields.sources} onChange={(sources) => set({ sources })} />
      <Checkbox name="draft" checked={fields.draft} onChange={(draft) => set({ draft })}>
        {text("admin.posts.field.draft")}
      </Checkbox>
    </div>
  );
}
