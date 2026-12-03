/**
 * The tooling layers: what each adds to a project to lint and format it, Kirana's rules included,
 * at the root of a single app or of a workspace (where one configuration reads `apps/*` and
 * `packages/*` alike, so every pattern is `**\/`-prefixed); the type check is each package's own
 * script. ESLint and Oxlint run `@kirana-style/eslint-plugin` (the compiler's
 * diagnostics in the editor, `sx` last, no `className` beside `sx` …), Biome the GritQL rules of
 * `@kirana-style/biome-plugin`; Vite+ runs Oxlint and Oxfmt itself (`vp check`), with the ESLint
 * plugin's rules through `lint.jsPlugins` in `vite.config.ts`.
 */
import type { AppSkeleton, Dependency } from "./app.ts"
import type { Framework, Tooling } from "./catalog.ts"
import { renderJson } from "./manifest.ts"
import { BIOME_SCHEMA, BIOME_VERSION } from "./versions.ts"

export type Layer = {
  files: Record<string, string>
  scripts: Record<string, string>
  devDependencies: Dependency[]
}

/**
 * Kirana's rules as this repository runs them on the registry, which the installed components
 * must pass: the recommended set but `no-dark-variant` (a few ports keep upstream's
 * `prefers-color-scheme` for an effect that follows the system on purpose), and the compiler's
 * diagnostics without `relation-unused`, since a relation anchored by one component is read by
 * another the project may not have installed.
 */
export const KIRANA_RULES: Record<string, "error" | ["error", object]> = {
  "kirana/diagnostics": ["error", { ignore: ["relation-unused"] }],
  "kirana/sx-last": "error",
  "kirana/no-conflicting-props": "error",
  "kirana/override-keeps-conditions": "error",
  "kirana/no-classname-on-sx": "error",
  "kirana/no-unused": "error",
}

/**
 * ESLint's spelling: Kirana's recommended config, then what this repository turns off; and the
 * rules the registry's components mark for Oxlint where they break them on purpose (an `any` at a
 * library's boundary, a state set in an effect as upstream does), which ESLint cannot read. A
 * name starting with `_` is unused on purpose, as Oxlint reads it (a key dropped from a rest
 * spread: `const { id: _id, ...rest } = options`).
 */
const UNUSED = `"@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],`
const ESLINT_RULES = `rules: {
      "kirana/diagnostics": ["error", { ignore: ["relation-unused"] }],
      "kirana/no-dark-variant": "off",
      "@typescript-eslint/no-explicit-any": "off",
      ${UNUSED}
    },`
const ESLINT_REACT_RULES = `rules: {
      "kirana/diagnostics": ["error", { ignore: ["relation-unused"] }],
      "kirana/no-dark-variant": "off",
      "@typescript-eslint/no-explicit-any": "off",
      ${UNUSED}
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
      // A component's file exports its variants and hooks too, as shadcn/ui's do.
      "react-refresh/only-export-components": "off",
    },`

/**
 * What no linter or formatter should read: builds, caches, generated files, each a folder or file
 * name that matches at any depth (`dist`, `src/routeTree.gen.ts`).
 */
export function ignored(app: AppSkeleton): string[] {
  return [
    "node_modules",
    "dist",
    // turbo's cache in a workspace: JSON a formatter would otherwise reflow.
    ".turbo",
    ...(app.ignore ?? []).map((entry) => entry.replace(/\/$/, "")),
    ...(app.generated ?? []),
  ]
}

/** The names as globs matching at any depth, for a tool that takes globs. */
const anywhere = (names: readonly string[], suffix = "") =>
  names.map((entry) => `**/${entry}${suffix}`)

const PRETTIER = {
  endOfLine: "lf",
  semi: false,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  printWidth: 80,
}

/** ESLint's flat config for the framework, Kirana's rules last. */
function eslintConfig(framework: Framework, app: AppSkeleton): string {
  // eslint-disable-next-line typescript/switch-exhaustiveness-check -- every framework returns.
  const ignores = JSON.stringify(
    anywhere(ignored(app).filter((e) => e !== "node_modules"))
  )
  const head = [
    'import js from "@eslint/js"',
    'import kirana from "@kirana-style/eslint-plugin"',
  ]
  const common = ["js.configs.recommended", "tseslint.configs.recommended"]
  switch (framework) {
    case "react": {
      const next = app.template === "next-turbopack"
      return `${head.join("\n")}
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(${ignores}),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      ${common.join(",\n      ")},
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.${next ? "next" : "vite"},
      kirana.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    ${ESLINT_REACT_RULES}
  },
])
`
    }
    case "vue":
      return `${head.join("\n")}
import pluginVue from "eslint-plugin-vue"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(${ignores}),
  {
    files: ["**/*.{ts,vue}"],
    extends: [
      ${common.join(",\n      ")},
      pluginVue.configs["flat/recommended"],
      kirana.configs.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { parser: tseslint.parser },
    },
    ${ESLINT_RULES}
  },
  // The registry's components keep shadcn/ui's names (Button.vue, Card.vue) and their own layout.
  {
    files: ["**/components/**/*.vue"],
    rules: {
      "vue/multi-word-component-names": "off",
      "vue/max-attributes-per-line": "off",
      "vue/singleline-html-element-content-newline": "off",
    },
  },
])
`
    case "svelte":
      return `${head.join("\n")}
import svelte from "eslint-plugin-svelte"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(${ignores}),
  {
    files: ["**/*.{ts,svelte}"],
    extends: [
      ${common.join(",\n      ")},
      svelte.configs.recommended,
      kirana.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    ${ESLINT_RULES}
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
])
`
    case "solid":
      return `${head.join("\n")}
import solid from "eslint-plugin-solid/configs/typescript"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(${ignores}),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      ${common.join(",\n      ")},
      solid,
      kirana.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    ${ESLINT_RULES}
  },
])
`
    case "angular":
      return `${head.join("\n")}
import angular from "angular-eslint"
import { defineConfig, globalIgnores } from "eslint/config"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(${ignores}),
  {
    files: ["**/*.ts"],
    extends: [
      ${common.join(",\n      ")},
      angular.configs.tsRecommended,
      kirana.configs.recommended,
    ],
    // Inline templates are not run through angular-eslint's processor: it reads a template's
    // \`{\` as an ICU expression, which Angular's own compiler does not. Two of its rules name the
    // registry's API, which mirrors React's (an output named like a DOM event, an aliased input).
    rules: {
      "kirana/diagnostics": ["error", { ignore: ["relation-unused"] }],
      "kirana/no-dark-variant": "off",
      "@typescript-eslint/no-explicit-any": "off",
      ${UNUSED}
      "@angular-eslint/no-output-native": "off",
      "@angular-eslint/no-input-rename": "off",
    },
  },
  {
    files: ["**/*.html"],
    extends: [angular.configs.templateRecommended],
  },
])
`
  }
}

/** ESLint's packages for the framework. */
function eslintPackages(framework: Framework): Dependency[] {
  const base: Dependency[] = [
    "eslint",
    "@eslint/js",
    "globals",
    "typescript-eslint",
    "prettier",
  ]
  const byFramework: Record<Framework, Dependency[]> = {
    react: ["eslint-plugin-react-hooks", "eslint-plugin-react-refresh"],
    // The plugin's parser is its peer, which Yarn does not install unasked.
    vue: ["eslint-plugin-vue", "vue-eslint-parser"],
    svelte: ["eslint-plugin-svelte", "prettier-plugin-svelte"],
    solid: ["eslint-plugin-solid"],
    angular: ["angular-eslint"],
  }
  return [...base, ...byFramework[framework]]
}

/** Oxlint's built-in plugins the framework's code wants: React's rules for React alone. */
function oxlintPlugins(framework: Framework): string[] {
  const base = ["typescript", "unicorn", "oxc", "import"]
  return framework === "react" ? [...base, "react"] : base
}

/**
 * The tooling's layer for a project holding `app`: its files at the project's root, the scripts it
 * adds beside `dev`, `build` and `typecheck`, and its packages.
 */
export function toolingLayer(tooling: Tooling, app: AppSkeleton): Layer {
  const ignores = ignored(app)
  switch (tooling) {
    case "eslint":
      return {
        files: {
          "eslint.config.js": eslintConfig(app.framework, app),
          ".prettierrc": renderJson(
            app.framework === "svelte"
              ? { ...PRETTIER, plugins: ["prettier-plugin-svelte"] }
              : PRETTIER
          ),
          // Gitignore syntax: a name matches at any depth, a path is anchored unless prefixed.
          ".prettierignore": `${ignores
            .map((entry) => (entry.includes("/") ? `**/${entry}` : entry))
            .join("\n")}\n`,
        },
        scripts: {
          lint: "eslint .",
          format: "prettier --write .",
          "format:check": "prettier --check .",
        },
        devDependencies: [
          ...eslintPackages(app.framework),
          { name: "@kirana-style/eslint-plugin", version: "kirana" },
        ],
      }
    case "oxlint":
      return {
        files: {
          ".oxlintrc.json": renderJson({
            $schema: "./node_modules/oxlint/configuration_schema.json",
            plugins: oxlintPlugins(app.framework),
            jsPlugins: [
              { name: "kirana", specifier: "@kirana-style/eslint-plugin" },
            ],
            categories: { correctness: "error" },
            env: { builtin: true, browser: true },
            ignorePatterns: anywhere(ignores, "/**"),
            rules: KIRANA_RULES,
          }),
          ".oxfmtrc.json": renderJson({
            $schema: "./node_modules/oxfmt/configuration_schema.json",
            ...PRETTIER,
            ignorePatterns: anywhere(ignores, "/**"),
          }),
        },
        scripts: {
          lint: "oxlint",
          format: "oxfmt",
          "format:check": "oxfmt --check",
        },
        devDependencies: [
          "oxlint",
          "oxfmt",
          { name: "@kirana-style/eslint-plugin", version: "kirana" },
        ],
      }
    case "biome":
      return {
        files: {
          // The plugin's rule files named one by one, not its `recommended` preset, which carries
          // `no-dark-variant` too: this repository leaves that rule out, and a Biome plugin cannot
          // be turned off once a preset lists it. Biome's recommended lint rules are its default.
          "biome.json": renderJson({
            $schema: BIOME_SCHEMA,
            // On Solid, `no-conflicting-props` is left out until Kirana's fix (KF-168, after
            // 0.4.5): the Biome rule reports a `style` beside a `class` read from `styleProps()`
            // and a `style` on a part whose child spreads `styleProps()`, neither of which
            // drops a compiled style; ESLint's rule of the same name reports neither.
            plugins: [
              "sx-last",
              ...(app.framework === "solid" ? [] : ["no-conflicting-props"]),
            ].map(
              (rule) =>
                `./node_modules/@kirana-style/biome-plugin/rules/${rule}.grit`
            ),
            // Single-file components are left to `vue-tsc` and `svelte-check`: Biome reads their
            // script, not their template, and calls what the template uses unused.
            files: {
              includes: [
                "**",
                ...anywhere(ignores).map((entry) => `!${entry}`),
                ...(app.framework === "vue" || app.framework === "svelte"
                  ? [`!**/*.${app.framework}`]
                  : []),
              ],
            },
            // Biome's recommended rules, less what the registry's ports keep as upstream has it:
            // a breadcrumb's span with role="link", a field's role on a div, an index key for its
            // error list, a label part without a control, a block's `href="#"`, the sidebar's
            // cookie, `import * as React` read for types alone, a non-null assertion at a
            // library's boundary, the reset's `!important`, the quoted keys of the generated
            // colour modules, an input group's addon that focuses its input on a click (the
            // input takes the keys), and an `aria-label` on an element whose role the headless
            // library spreads onto it, a calendar's table as a grid of cells (the pattern a date
            // grid is built by), and upstream's `role="navigation"` on a pagination's `nav`.
            // `@kirana` is the at-rule Kirana's stylesheet is placed by. `noSvgWithoutTitle` is off
            // until Kirana's fix (KF-169, after 0.4.5): an icon the installer writes into a file
            // as an `<svg>` carries no `aria-hidden`, so Biome asks each one for a title.
            linter: {
              rules: {
                a11y: {
                  useKeyWithClickEvents: "off",
                  useAriaPropsSupportedByRole: "off",
                  noSvgWithoutTitle: "off",
                  noNoninteractiveElementToInteractiveRole: "off",
                  noRedundantRoles: "off",
                  useFocusableInteractive: "off",
                  useSemanticElements: "off",
                  noLabelWithoutControl: "off",
                  useValidAnchor: "off",
                },
                suspicious: {
                  noArrayIndexKey: "off",
                  noDocumentCookie: "off",
                  noUnknownAtRules: {
                    level: "error",
                    options: { ignore: ["kirana"] },
                  },
                },
                style: { useImportType: "off", noNonNullAssertion: "off" },
                complexity: {
                  noImportantStyles: "off",
                  useLiteralKeys: "off",
                },
              },
            },
            formatter: { indentStyle: "space" },
            javascript: {
              formatter: { semicolons: "asNeeded", trailingCommas: "es5" },
            },
            // The installed components keep the import order this repository's formatter gives
            // them; Biome's sorting would rewrite every file `check` reads.
            assist: {
              actions: { source: { organizeImports: "off" } },
            },
          }),
        },
        scripts: {
          lint: "biome lint .",
          format: "biome format --write .",
          check: "biome check .",
        },
        devDependencies: [
          { name: "@biomejs/biome", version: BIOME_VERSION },
          { name: "@kirana-style/biome-plugin", version: "kirana" },
        ],
      }
    case "vite-plus":
      return {
        // `vite.config.ts` carries `fmt` and `lint` (`renderVite`); `vp check` runs both and types.
        files: {},
        scripts: {
          check: "vp check",
          lint: "vp lint",
          format: "vp fmt",
        },
        devDependencies: [
          "vite-plus",
          { name: "@kirana-style/eslint-plugin", version: "kirana" },
        ],
      }
  }
}

/** Vite+'s `fmt` and `lint` options, as `defineConfig` from `vite-plus` takes them. */
export function vitePlusOptions(ignores: readonly string[]): string[] {
  const patterns = JSON.stringify(anywhere(ignores, "/**"))
  return [
    `fmt: ${JSON.stringify({ ...PRETTIER })
      .replace(/"(\w+)":/g, "$1: ")
      .replace(/,/g, ", ")
      .replace(/^\{/, "{ ")
      .replace(/\}$/, " }")}`,
    `lint: {
    jsPlugins: [{ name: "kirana", specifier: "@kirana-style/eslint-plugin" }],
    categories: { correctness: "error" },
    env: { builtin: true, browser: true },
    ignorePatterns: ${patterns},
    rules: ${JSON.stringify(KIRANA_RULES, null, 6).replace(/\n\s*\}$/, "\n    }")},
  }`,
  ]
}
