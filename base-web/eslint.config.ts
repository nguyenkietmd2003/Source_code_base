import eslint from "@eslint/js";
import type { ESLint, Linter, Rule } from "eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettierConfig from "eslint-config-prettier";
import { createConfig as createBoundariesConfig } from "eslint-plugin-boundaries/config";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";

const ALLOWED_COMMENT = /^\s*(eslint-|@ts-expect-error\s+\S|global\s)/;

const noCommentsRule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: { description: "Code must explain itself; comments are not allowed" },
    messages: { noComments: "Comments are not allowed. Use clear names instead." },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!ALLOWED_COMMENT.test(comment.value)) {
            context.report({
              loc: comment.loc ?? context.sourceCode.ast.loc,
              messageId: "noComments",
            });
          }
        }
      },
    };
  },
};

const localPlugin: ESLint.Plugin = { rules: { "no-comments": noCommentsRule } };

const elements = [
  { type: "app", pattern: "src/app" },
  { type: "feature", pattern: "src/features/*", capture: ["feature"] },
  { type: "shared-ui", pattern: "src/shared/ui" },
  { type: "shared", pattern: "src/shared/*", capture: ["area"] },
  { type: "messages", pattern: "src/messages" },
];

const SHARED = ["shared", "shared-ui", "messages"];
const anyOf = (...types: string[]) => types.map((type) => ({ element: { type } }));

const dependencyPolicies = [
  { from: { element: { type: "app" } }, allow: { to: anyOf("app", "feature", ...SHARED) } },
  {
    from: { element: { type: "feature" } },
    allow: {
      to: [
        {
          element: {
            type: "feature",
            captured: { feature: "{{ from.element.captured.feature }}" },
          },
        },
        ...anyOf(...SHARED),
      ],
    },
  },
  { from: { element: { type: "shared-ui" } }, allow: { to: anyOf("shared-ui", "shared") } },
  { from: { element: { type: "shared" } }, allow: { to: anyOf(...SHARED) } },
];

const NEXT_SPECIAL_FILES = [
  "src/app/**/{page,layout,not-found,error,loading,template,default,global-error}.tsx",
  "src/proxy.ts",
  "*.config.{ts,mjs}",
  "src/shared/i18n/request.ts",
];

const noProcessEnv: Linter.RulesRecord = {
  "no-restricted-properties": [
    "error",
    {
      object: "process",
      property: "env",
      message: "Read configuration from src/shared/config only.",
    },
  ],
};

export default defineConfig(
  globalIgnores([
    "node_modules",
    ".next",
    "coverage",
    "playwright-report",
    "test-results",
    "next-env.d.ts",
    "src/shared/lib/api/schema.d.ts",
    "postcss.config.mjs",
  ]),
  ...nextVitals,
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { unicorn, local: localPlugin },
    settings: { "import/resolver": { typescript: { alwaysTryTypes: true } } },
    rules: {
      ...noProcessEnv,
      "local/no-comments": "error",
      "no-console": "error",
      "no-restricted-syntax": [
        "error",
        { selector: "ExportDefaultDeclaration", message: "Use named exports." },
        { selector: "TSEnumDeclaration", message: "Use a const object or a union type." },
      ],
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    files: ["src/**/*.ts"],
    ignores: ["src/**/*.test.ts", "src/**/*.d.ts"],
    rules: { "unicorn/filename-case": ["error", { case: "kebabCase", checkDirectories: false }] },
  },
  {
    files: ["src/features/**/components/*.tsx", "src/shared/components/*.tsx"],
    ignores: ["**/*.test.tsx"],
    rules: { "unicorn/filename-case": ["error", { case: "pascalCase", checkDirectories: false }] },
  },
  createBoundariesConfig({
    files: ["src/**/*.{ts,tsx}"],
    settings: { "boundaries/elements": elements },
    rules: {
      "boundaries/dependencies": ["error", { default: "disallow", policies: dependencyPolicies }],
    },
  }),
  { files: NEXT_SPECIAL_FILES, rules: { "no-restricted-syntax": "off" } },
  {
    files: ["src/shared/config/**/*.ts", "scripts/**/*.ts", "playwright.config.ts"],
    rules: { "no-restricted-properties": "off" },
  },
  {
    files: ["src/shared/ui/**/*.tsx"],
    rules: {
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/consistent-type-imports": "off",
      "@typescript-eslint/consistent-type-assertions": "off",
    },
  },
  {
    files: ["**/*.d.ts"],
    rules: { "@typescript-eslint/consistent-type-definitions": "off" },
  },
  prettierConfig,
);
