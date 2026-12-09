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

/**
 * What an agent's skills bring into a project (`npx skills add`): other people's files, in their
 * own layout, with scripts no rule of the project's was written for. Formatting them is the wrong
 * fix, since `skills-lock.json` records each skill's hash and the next `skills add` writes them
 * back; so no linter or formatter reads them, nor the lockfile.
 */
const VENDORED = [".agents", ".claude"]
const VENDORED_FILES = ["skills-lock.json"]

/**
 * What pnpm writes in its own layout and writes again on the next install: its lockfile, and its
 * workspace file, where it records the packages a reader let past its release-age rule.
 */
const PNPM_FILES = ["pnpm-lock.yaml", "pnpm-workspace.yaml"]

/** Everything a linter or a formatter leaves alone: what the app writes, the vendored skills, pnpm's files. */
export function unchecked(app: AppSkeleton): string[] {
  return [...ignored(app), ...VENDORED, ...VENDORED_FILES, ...PNPM_FILES]
}

/** Which of `unchecked`'s names are files, matched by their own name (`anywhere`). */
export function uncheckedFiles(app: AppSkeleton): string[] {
  return [...(app.generated ?? []), ...VENDORED_FILES, ...PNPM_FILES]
}

/**
 * The names as globs matching at any depth, for a tool that takes globs. `suffix` is for a tool
 * that wants a folder's contents named (`/**`); a file (`files`: the app's generated ones) is
 * matched by its own name, since `routeTree.gen.ts/**` matches nothing.
 */
const anywhere = (
  names: readonly string[],
  suffix = "",
  files: readonly string[] = []
) => names.map((entry) => `**/${entry}${files.includes(entry) ? "" : suffix}`)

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
    anywhere(unchecked(app).filter((e) => e !== "node_modules"))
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
    // A link's address here is data (a navigation's items, an address outside the site), which
    // the rule cannot tell from a route of the app's own that SvelteKit's resolve() should wrap.
    rules: { "svelte/no-navigation-without-resolve": "off" },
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
  const ignores = unchecked(app)
  const files = uncheckedFiles(app)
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
            ignorePatterns: anywhere(ignores, "/**", files),
            rules: KIRANA_RULES,
          }),
          ".oxfmtrc.json": renderJson({
            $schema: "./node_modules/oxfmt/configuration_schema.json",
            ...PRETTIER,
            ignorePatterns: anywhere(ignores, "/**", files),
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
            plugins: ["sx-last", "no-conflicting-props"].map(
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
            // grid is built by), upstream's `role="navigation"` on a pagination's `nav`, and a code
            // block's `<pre>` in the tab order, so a keyboard can scroll it (Biome reads Solid's
            // `tabindex` as React's `tabIndex`). `@kirana` is the at-rule Kirana's stylesheet is
            // placed by.
            linter: {
              rules: {
                a11y: {
                  useKeyWithClickEvents: "off",
                  useAriaPropsSupportedByRole: "off",
                  noNoninteractiveElementToInteractiveRole: "off",
                  noRedundantRoles: "off",
                  useFocusableInteractive: "off",
                  useSemanticElements: "off",
                  noLabelWithoutControl: "off",
                  useValidAnchor: "off",
                  noNoninteractiveTabindex: "off",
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
          "format:check": "biome format .",
          check: "biome check .",
        },
        devDependencies: [
          { name: "@biomejs/biome", version: BIOME_VERSION },
          { name: "@kirana-style/biome-plugin", version: "kirana" },
        ],
      }
    case "vite-plus":
      return {
        // `vite.config.ts` carries `fmt`, `lint`, `staged` and the `prepush` task (`renderVite`);
        // `vp check` runs the first two and types, and `vp config` installs the hooks.
        files: VITE_PLUS_HOOKS,
        scripts: {
          prepare: "vp config",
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

/**
 * The git hooks of a project on Vite+, which `vp config` (the `prepare` script, run by every
 * install) points git at: a commit formats and lints what is staged, a push runs the project's
 * checks, the same task a CI would. Vite+ runs each with `sh`, the project's binaries on the path.
 */
export const VITE_PLUS_HOOKS: Record<string, string> = {
  ".vite-hooks/pre-commit": "vp staged\n",
  ".vite-hooks/pre-push": "vp run prepush\n",
}

/** The scripts `prepush` runs, in the order a project's guide names them after `format`. */
export const PREPUSH = ["check", "styles", "typecheck", "build"]

/** Vite+'s `fmt` options as data: what `vitePlusOptions` writes into `vite.config.ts`. */
export const vitePlusFmt = (app: AppSkeleton) => ({
  ...PRETTIER,
  ignorePatterns: anywhere(unchecked(app), "/**", uncheckedFiles(app)),
})

/**
 * Vite+'s `fmt`, `lint`, `staged` and `run` options, as `defineConfig` from `vite-plus` takes
 * them.
 */
export function vitePlusOptions(app: AppSkeleton): string[] {
  const patterns = JSON.stringify(
    anywhere(unchecked(app), "/**", uncheckedFiles(app))
  )
  return [
    `// Neither reads what the app writes, nor an agent's skills (\`.agents/\`, \`.claude/\`), which
  // are other people's files: \`skills-lock.json\` holds their hashes.
  fmt: {
    ${JSON.stringify({ ...PRETTIER })
      .replace(/"(\w+)":/g, "$1: ")
      .replace(/,/g, ", ")
      .replace(/^\{/, "")
      .replace(/\}$/, "")},
    ignorePatterns: ${patterns},
  }`,
    `lint: {
    jsPlugins: [{ name: "kirana", specifier: "@kirana-style/eslint-plugin" }],
    categories: { correctness: "error" },
    env: { builtin: true, browser: true },
    ignorePatterns: ${patterns},
    rules: ${JSON.stringify(KIRANA_RULES, null, 6).replace(/\n\s*\}$/, "\n    }")},
  }`,
    `// \`vp staged\` on commit (\`.vite-hooks/pre-commit\`): the staged files formatted and linted.
  staged: { "*": "vp check --fix" }`,
    `// \`vp run prepush\` on push (\`.vite-hooks/pre-push\`): every check, each a script of
  // package.json. A task whose inputs did not change replays its result.
  run: {
    cache: true,
    tasks: {
      prepush: {
        command: "echo All checks passed.",
        dependsOn: ${JSON.stringify(PREPUSH)},
        cache: false,
      },
    },
  }`,
  ]
}

const FORMATTERS: Record<Tooling, string> = {
  eslint: "esbenp.prettier-vscode",
  oxlint: "oxc.oxc-vscode",
  biome: "biomejs.biome",
  "vite-plus": "oxc.oxc-vscode",
}

/** The framework's own language extension, where its files are not plain TypeScript. */
const FRAMEWORK_EXTENSIONS: Partial<Record<Framework, string>> = {
  vue: "Vue.volar",
  svelte: "svelte.svelte-vscode",
  angular: "Angular.ng-template",
}

/**
 * `.vscode/` at the project's root, for VS Code and the editors that read it: Kirana's extension
 * (hovers, the summary after each `sx`, diagnostics and `trace` in the editor) and the chosen
 * tooling's, the ones that would fight them listed as unwanted, the tooling's formatter on save,
 * and the files the framework writes read-only. Plain JSON, so every formatter reads it. The
 * TypeScript server is the editor's own.
 */
export function editorFiles(
  tooling: Tooling,
  app: AppSkeleton,
  workspace: boolean
): Record<string, string> {
  const linters =
    tooling === "eslint" ? ["dbaeumer.vscode-eslint", FORMATTERS.eslint] : []
  const framework = [
    FRAMEWORK_EXTENSIONS[app.framework],
    app.template === "astro-react" ? "astro-build.astro-vscode" : undefined,
  ].filter((id): id is string => id !== undefined)
  const recommendations = [
    "kirana-style.kirana",
    ...(linters.length ? linters : [FORMATTERS[tooling]]),
    ...framework,
  ]
  // Another tooling's extension formats or lints the same files on save; Tailwind's reads every
  // style object as class names of a framework the project does not have.
  const unwanted = [
    ...new Set([...Object.values(FORMATTERS), "dbaeumer.vscode-eslint"]),
    "bradlc.vscode-tailwindcss",
  ].filter((id) => !recommendations.includes(id))
  const generated = Object.fromEntries(
    (app.generated ?? []).map((file) => [`**/${file.split("/").pop()}`, true])
  )
  return {
    ".vscode/extensions.json": renderJson({
      recommendations,
      unwantedRecommendations: unwanted,
    }),
    ".vscode/settings.json": renderJson({
      "editor.formatOnSave": true,
      "editor.defaultFormatter": FORMATTERS[tooling],
      // One configuration at a Vite+ monorepo's root, as `vp check` applies it: an app's own
      // `vite.config.ts` is its build's, not a nested lint configuration.
      ...(tooling === "vite-plus" && workspace
        ? {
            "oxc.disableNestedConfig": true,
            "oxc.fmt.disableNestedConfig": true,
          }
        : {}),
      ...(Object.keys(generated).length
        ? { "files.readonlyInclude": generated }
        : {}),
      "files.eol": "\n",
      // Kirana's summary after each `sx` is an inlay hint, shown whole.
      "editor.inlayHints.enabled": "on",
      "editor.inlayHints.maximumLength": 0,
    }),
  }
}
