// A Markdown file is built into its head, its HTML and its reading time (scripts/contentPlugin.ts).
/** The day of the build in Amsterdam, from vite.config.ts. */
declare const __BUILD_DAY__: string;
/** The version of the app: the first seven characters of the commit on Vercel, dev on the laptop. */
declare const __RELEASE__: string;

declare module "*.md" {
  const content: import("~/core/content/types").CompiledContent;
  export default content;
}
