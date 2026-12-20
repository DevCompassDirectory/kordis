// What stopped saving, and the words Kordis does not use (T05 4 and 6). The words are reported, not
// refused: a text about rules may explain such a word.
import type { PostIssueCode } from "~/core/auth/admin";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { InlineNotice } from "~/core/ui";

const fieldKeys: Record<string, TextKey> = {
  title: "admin.posts.field.title",
  description: "admin.posts.field.description",
  category: "admin.posts.field.category",
  date: "admin.posts.field.date",
  aboutRules: "admin.posts.field.aboutRules",
  learn: "admin.posts.field.learn",
  version: "admin.posts.field.version",
  lastCheckedAt: "admin.posts.field.lastCheckedAt",
  draft: "admin.posts.field.draft",
  sources: "admin.posts.sources",
};
const sourceKeys: Record<string, TextKey> = {
  name: "admin.posts.source.name",
  url: "admin.posts.source.url",
  consultedAt: "admin.posts.source.consultedAt",
};

export function IssuesNotice({ issues }: { issues: Array<{ field: string; code: PostIssueCode }> }) {
  const text = useText();
  const label = (field: string) => {
    const [first, index, part] = field.split(".");
    if (first === "sources" && index !== undefined && part && sourceKeys[part])
      return `${text("admin.posts.source.label", { number: Number(index) + 1 })}, ${text(sourceKeys[part])}`;
    return fieldKeys[first ?? ""] ? text(fieldKeys[first!]!) : field;
  };
  const line = (issue: { field: string; code: PostIssueCode }) => {
    switch (issue.code) {
      case "rules_source":
        return text("admin.posts.issue.rulesSource");
      case "rules_learn":
        return text("admin.posts.issue.rulesLearn");
      case "learn_unknown":
        return text("admin.posts.issue.learnUnknown");
      case "no_head":
        return text("admin.posts.issue.noHead");
      case "missing":
        return text("admin.posts.issue.missing", { field: label(issue.field) });
      default:
        return text("admin.posts.issue.invalid", { field: label(issue.field) });
    }
  };
  return (
    <div data-issues="">
      <InlineNotice
        variant="alert"
        title={text("admin.posts.issues.title")}
        body={
          <ul className="list-disc pl-5">
            {issues.map((issue, i) => (
              <li key={i}>{line(issue)}</li>
            ))}
          </ul>
        }
      />
    </div>
  );
}

export function WordingNotice({ words, dash }: { words: string[]; dash: boolean }) {
  const text = useText();
  if (words.length === 0 && !dash) return null;
  return (
    <div data-wording="">
      <InlineNotice
        variant="alert"
        title={text("admin.posts.wording.title")}
        body={
          <>
            {words.length > 0 && <p>{text("admin.posts.wording.words", { words: words.join(", ") })}</p>}
            {dash && <p>{text("admin.posts.wording.dash")}</p>}
          </>
        }
      />
    </div>
  );
}
