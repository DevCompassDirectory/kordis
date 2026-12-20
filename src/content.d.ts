// A Markdown file is built into its head, its HTML and its reading time (scripts/contentPlugin.ts).
/** The day of the build in Amsterdam, from vite.config.ts. */
declare const __BUILD_DAY__: string;

declare module "*.md" {
  const content: import("~/core/content/types").CompiledContent;
  export default content;
}
