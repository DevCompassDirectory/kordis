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

const nodeGlobals = { console: "readonly", process: "readonly", URL: "readonly" };

export default tseslint.config(
  { ignores: ["build/", ".react-router/", "node_modules/", "docs/", "supabase/functions/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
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
    rules: restrict("^~/(?!core/|site/)", "site imports only from core and site, never from a module"),
  },

  // The app (guards, shells) uses core and the public entry of a module.
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: restrict(
      "^~/(?!core/|app/|modules/[^/]+$)",
      "app imports from core, app and the index.ts of a module",
    ),
  },

  // A module uses core, itself, and only the index.ts of another module.
  ...moduleNames.map((name) => ({
    files: [`src/modules/${name}/**/*.{ts,tsx}`],
    rules: restrict(
      `^~/(?!core/|modules/${name}(/|$)|modules/[^/]+$)`,
      "a module imports from core, from itself, and only the index.ts of another module",
    ),
  })),
);
