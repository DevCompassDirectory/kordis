import { existsSync, readdirSync } from "node:fs";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// The layers from KORDIS-COMPONENTS 1.3 and CLAUDE.md, enforced from day one.
// Across folders, imports always use the alias ~/. A parent import (../) is never allowed,
// so every rule below can read the target from the import itself.

const noParent = {
  regex: "^\\.\\./",
  message: "Import from another folder with ~/, never with ../",
};

const restrict = (deny, message) => ({
  "no-restricted-imports": ["error", { patterns: [noParent, { regex: deny, message }] }],
});

const modulesDir = new URL("./src/modules/", import.meta.url);
const moduleNames = existsSync(modulesDir)
  ? readdirSync(modulesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

// No visible text in a component (CLAUDE.md). Every text is a key from the TEKSTEN documents.
// eslint-plugin-react does not support eslint 10, so this is our own small rule (ARCHITECTUUR 3.12).
const hasLetter = (value) => /\p{L}/u.test(String(value));
const textAttributes = new Set(["aria-label", "aria-description", "title", "alt", "placeholder"]);
const isTextLiteral = (node) =>
  (node?.type === "Literal" && typeof node.value === "string" && hasLetter(node.value)) ||
  (node?.type === "TemplateLiteral" && node.quasis.some((q) => hasLetter(q.value.raw)));

const kordis = {
  rules: {
    "no-visible-text": {
      meta: {
        type: "problem",
        schema: [],
        messages: { text: "Visible text belongs in the TEKSTEN documents: use useText() with a key" },
      },
      create(context) {
        const report = (node) => context.report({ node, messageId: "text" });
        return {
          JSXText(node) {
            if (hasLetter(node.value)) report(node);
          },
          JSXExpressionContainer(node) {
            if (node.parent.type !== "JSXAttribute" && isTextLiteral(node.expression)) report(node);
          },
          JSXAttribute(node) {
            if (node.name.type !== "JSXIdentifier" || !textAttributes.has(node.name.name)) return;
            const value = node.value?.type === "JSXExpressionContainer" ? node.value.expression : node.value;
            if (isTextLiteral(value)) report(node);
          },
        };
      },
    },
  },
};

const nodeGlobals = { console: "readonly", process: "readonly", URL: "readonly", fetch: "readonly" };

export default tseslint.config(
  { ignores: ["build/", ".react-router/", "node_modules/", "docs/", "supabase/functions/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  // Not in tests and not in src/dev: neither ever reaches the site (ARCHITECTUUR 3.15).
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx", "src/dev/**"],
    plugins: { kordis },
    rules: { "kordis/no-visible-text": "error" },
  },
  {
    files: ["*.{js,ts}", "scripts/**/*.{js,mjs}"],
    languageOptions: { globals: nodeGlobals },
  },

  // Everything in src: no parent imports.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [noParent] }] },
  },

  // Primitives know nothing of Kordis: only other primitives and the shared texts.
  {
    files: ["src/core/ui/**/*.{ts,tsx}"],
    rules: restrict("^~/(?!core/(ui|i18n)(/|$))", "core/ui imports only from core/ui and core/i18n"),
  },

  // Patterns get everything as props: primitives and the status registers.
  {
    files: ["src/core/patterns/**/*.{ts,tsx}"],
    rules: restrict(
      "^~/(?!core/(ui|status|patterns|i18n)(/|$))",
      "core/patterns imports only from core/ui, core/status, core/i18n and core/patterns",
    ),
  },

  // The rest of core never reaches into the site, a module or the app.
  {
    files: ["src/core/**/*.{ts,tsx}"],
    ignores: ["src/core/ui/**", "src/core/patterns/**"],
    rules: restrict("^~/(?!core/)", "core imports only from core"),
  },

  // The site uses core, never a module.
  {
    files: ["src/site/**/*.{ts,tsx}"],
    // Nor the client of Supabase or the session: a visitor of the site never loads them (ARCHITECTUUR 3.36).
    rules: restrict(
      "^~/(?!core/|site/)|^~/core/data/supabase$|^~/core/auth/(session|activeParty)$|^@supabase/",
      "site imports only from core and site, never from a module, the Supabase client or the session",
    ),
  },

  // The app (guards, shells) uses core and the public entry of a module.
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: restrict(
      "^~/(?!core/|app/|modules/[^/]+$)",
      "app imports from core, app and the index.ts of a module",
    ),
  },

  // The look-at pages use core, the site, the shell of the app and themselves (ARCHITECTUUR 3.15, 3.17
  // and 3.40). Nothing imports them.
  {
    files: ["src/dev/**/*.{ts,tsx}"],
    rules: restrict("^~/(?!core/|site/|app/|dev/)", "dev imports only from core, site, app and dev"),
  },

  // A module uses core, itself, and only the index.ts of another module.
  ...moduleNames.map((name) => ({
    files: [`src/modules/${name}/**/*.{ts,tsx}`],
    rules: restrict(
      `^~/(?!core/|modules/${name}(/|$)|modules/[^/]+$)`,
      "a module imports from core, from itself, and only the index.ts of another module",
    ),
  })),
  // A test may also use the helpers in src/test. The test itself never reaches the site.
  {
    files: ["src/**/*.test.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [noParent] }] },
  },
);
