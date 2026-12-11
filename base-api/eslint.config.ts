import eslint from "@eslint/js";
import type { ESLint, Linter, Rule } from "eslint";
import { defineConfig } from "eslint/config";
import prettierConfig from "eslint-config-prettier";
import { createConfig as createBoundariesConfig } from "eslint-plugin-boundaries/config";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";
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

const moduleCaptured = { module: "{{ from.element.captured.module }}" };

const elements = [
  { type: "bootstrap", pattern: "src/bootstrap" },
  { type: "config", pattern: "src/config" },
  { type: "generated", pattern: "src/generated" },
  { type: "shared-domain", pattern: "src/shared/domain" },
  { type: "shared-application", pattern: "src/shared/application" },
  { type: "shared-infrastructure", pattern: "src/shared/infrastructure" },
  { type: "shared-http", pattern: "src/shared/http" },
  { type: "shared-i18n", pattern: "src/shared/i18n" },
  { type: "shared-tenancy", pattern: "src/shared/tenancy" },
  { type: "ports", pattern: "src/ports" },
  { type: "adapters", pattern: "src/adapters/*", capture: ["port"] },
  { type: "module-domain", pattern: "src/modules/*/domain", capture: ["module"] },
  { type: "module-application", pattern: "src/modules/*/application", capture: ["module"] },
  { type: "module-infrastructure", pattern: "src/modules/*/infrastructure", capture: ["module"] },
  { type: "module-http", pattern: "src/modules/*/http", capture: ["module"] },
  { type: "module-root", pattern: "src/modules/*", capture: ["module"] },
  { type: "main", pattern: "src" },
];

const sameModule = (type: string) => ({ element: { type, captured: moduleCaptured } });
const anyOf = (...types: string[]) => types.map((type) => ({ element: { type } }));

const SHARED_INNER = ["shared-domain", "shared-application"];
const SHARED_OUTER = ["shared-infrastructure", "shared-http", "shared-i18n", "shared-tenancy"];

const dependencyPolicies = [
  { from: { element: { type: "main" } }, allow: { to: anyOf("bootstrap", "config") } },
  {
    from: { element: { type: "bootstrap" } },
    allow: {
      to: [
        ...anyOf(
          "bootstrap",
          "config",
          "generated",
          "ports",
          "adapters",
          ...SHARED_INNER,
          ...SHARED_OUTER,
        ),
        ...anyOf("module-root", "module-infrastructure", "module-http"),
      ],
    },
  },
  { from: { element: { type: "config" } }, allow: { to: anyOf("config") } },
  { from: { element: { type: "shared-domain" } }, allow: { to: anyOf("shared-domain") } },
  { from: { element: { type: "shared-application" } }, allow: { to: anyOf(...SHARED_INNER) } },
  { from: { element: { type: "ports" } }, allow: { to: anyOf("ports", "shared-domain") } },
  {
    from: { element: { types: SHARED_OUTER } },
    allow: { to: anyOf("config", "generated", "ports", ...SHARED_INNER, ...SHARED_OUTER) },
  },
  {
    from: { element: { type: "adapters" } },
    allow: {
      to: [
        { element: { type: "adapters", captured: { port: "{{ from.element.captured.port }}" } } },
        ...anyOf("config", "ports", "shared-domain", "shared-application", "shared-infrastructure"),
      ],
    },
  },
  {
    from: { element: { type: "module-domain" } },
    allow: { to: [...anyOf("shared-domain"), sameModule("module-domain")] },
  },
  {
    from: { element: { type: "module-application" } },
    allow: {
      to: [
        ...anyOf("ports", ...SHARED_INNER),
        sameModule("module-domain"),
        sameModule("module-application"),
      ],
    },
  },
  {
    from: { element: { types: ["module-infrastructure", "module-http"] } },
    allow: {
      to: [
        ...anyOf("config", "generated", "ports", ...SHARED_INNER, ...SHARED_OUTER),
        sameModule("module-domain"),
        sameModule("module-application"),
        sameModule("module-infrastructure"),
        sameModule("module-http"),
      ],
    },
  },
  {
    from: { element: { type: "module-root" } },
    allow: {
      to: [
        ...anyOf("config", "generated", "ports", ...SHARED_INNER, ...SHARED_OUTER),
        sameModule("module-domain"),
        sameModule("module-application"),
        sameModule("module-infrastructure"),
        sameModule("module-http"),
      ],
    },
  },
];

const PURE_LAYER_FILES = [
  "src/shared/domain/**/*.ts",
  "src/shared/application/**/*.ts",
  "src/modules/*/domain/**/*.ts",
  "src/modules/*/application/**/*.ts",
  "src/ports/**/*.ts",
];

const noExternalPackages: Linter.RulesRecord = {
  "no-restricted-imports": [
    "error",
    {
      patterns: [
        {
          regex: "^(?![.#]|node:)",
          message: "Domain, application and port code must not import third-party packages.",
        },
      ],
    },
  ],
};

export default defineConfig(
  { ignores: ["node_modules", "coverage", "dist", "src/generated"] },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { unicorn, local: localPlugin },
    settings: { "import/resolver": { typescript: { alwaysTryTypes: true } } },
    rules: {
      "local/no-comments": "error",
      "no-console": "error",
      "no-restricted-syntax": [
        "error",
        { selector: "ExportDefaultDeclaration", message: "Use named exports." },
        { selector: "TSEnumDeclaration", message: "Use a const object or a union type." },
      ],
      "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: "Read configuration from src/config only." },
      ],
      "max-lines-per-function": ["error", { max: 40, skipBlankLines: true, skipComments: true }],
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  createBoundariesConfig({
    files: ["src/**/*.ts"],
    settings: {
      "boundaries/elements": elements,
    },
    rules: {
      "boundaries/dependencies": ["error", { default: "disallow", policies: dependencyPolicies }],
    },
  }),
  { files: PURE_LAYER_FILES, ignores: ["**/*.test.ts"], rules: noExternalPackages },
  {
    files: ["src/config/**/*.ts", "scripts/**/*.ts", "prisma.config.ts"],
    rules: { "no-restricted-properties": "off" },
  },
  {
    files: ["*.config.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["**/*.test.ts", "tests/**/*.ts"],
    rules: { "max-lines-per-function": "off" },
  },
  prettierConfig,
);
