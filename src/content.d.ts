// A Markdown file is built into its head, its HTML and its reading time (scripts/contentPlugin.ts).
declare module "*.md" {
  const content: import("~/core/content/types").CompiledContent;
  export default content;
}
