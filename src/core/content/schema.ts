// The head of a Markdown file per kind (ARCHITECTUUR 3.26). The schema lives in _shared, so save-post
// checks exactly what the build checks (ARCHITECTUUR 3.49).
// The build plugin loads this file before the aliases of Vite exist, so this one path is relative.
// eslint-disable-next-line no-restricted-imports
export { KORDIS, learnSchema, legalSchema, postSchema, schemas } from "../../../supabase/functions/_shared/contentSchema.ts";
