import { defineConfig } from "vite-plus"

import {
  SHADCN_STATIC,
  SITE_OUTPUT,
  SITE_STATIC,
} from "./packages/vite-config/site-output.js"

/**
 * The workspace's sources, named rather than traced, for the tasks that read most of it. Tracing a
 * task's file access makes starting a native binary fail with EBUSY (tsgolint under `vp check`),
 * and it can miss reads of workspace packages; the Kirana repository found both (kirana's root
 * vite.config.ts). The apps' builds are traced (`BUILD_INPUT`).
 */
const SOURCES = [
  "**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,json,jsonc,md,css,yml,yaml,html,vue,svelte}",
  "!**/node_modules/**",
  "!**/dist/**",
  "!**/coverage/**",
  "!**/.tanstack/**",
  "!**/.wrangler/**",
  // The site's Build Output and the Cloudflare plugin's local state (`cloudflare.config.ts`).
  "!**/.cloudflare/**",
  "!**/.angular/**",
  // Generated from `apps/site/content`, which is in: the `content` task writes them.
  "!apps/site/src/generated/**",
  "!apps/site/public/llms*.txt",
  "!apps/site/public/docs/**",
  // shadcn/ui's export, which the `registry` task writes for the `ui-shadcn` Worker.
  "!apps/shadcn-export/public/r/**",
  // Local agent files: never part of a build or a check.
  "!.agents/**",
  "!.claude/**",
  "bun.lock",
]

/** What no task reads, whatever it lists: `SOURCES`' exclusions. */
const EXCLUDED = SOURCES.filter((each) => each.startsWith("!"))

/**
 * The sources under some folders only, for a task that reads nothing else: a change outside them
 * (the docs' content, another app, a workflow) leaves its cached result standing. What every task
 * depends on is always in: the lockfile and the root's own configuration.
 */
const sourcesIn = (...folders: string[]) => [
  ...folders.map(
    (each) =>
      `${each}/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,json,jsonc,md,css,html,vue,svelte}`
  ),
  ...EXCLUDED,
  "bun.lock",
  "package.json",
  "tsconfig*.json",
  "vite.config.ts",
]

/**
 * An app's build, traced: Vite+ records the files it reads, so an app rebuilds only when one of
 * them changed (a Vue part rebuilds the Vue preview alone). Every program the task starts is
 * traced, Bun included (`bun run` reading `package.json`). The installed packages are left out
 * (`node_modules`), so the lockfile stands for them. The other apps' outputs, which the previews
 * write beside the site's own, are never its inputs.
 */
const BUILD_INPUT = [{ auto: true }, "bun.lock", ...EXCLUDED]

/**
 * The site's build, traced too, reading the docs content the `content` task wrote: a change to
 * the registry or the docs reruns the generator, and the site rebuilds only when what it wrote
 * differs.
 */
const SITE_INPUT = [
  { auto: true },
  "bun.lock",
  ...EXCLUDED.filter((each) => !each.startsWith("!apps/site/")),
]

/** Where each preview writes: the site's static files, which the `ui` Worker serves. */
const previewOut = (framework: string) =>
  `${SITE_STATIC}/preview/${framework}/**`

/**
 * The previews, one per framework, whose build is where the registry's components for it compile
 * (React's `react-base`, `react-aria`, `react-uisdk` and `react-kirana`; Vue's `vue-ark`, `vue-reka`,
 * `vue-uisdk` and `vue-kirana`; Svelte's `svelte-ark`, `svelte-bits`, `svelte-uisdk` and
 * `svelte-kirana`; Solid's `solid-ark`, and on Solid 2 `solid-uisdk` and `solid-kirana`; Angular's
 * `angular-ng`, `angular-kirana` and `angular-uisdk`). Each writes into the site's static files,
 * `preview/<framework>/`, after the site's build, which empties its Build Output (`SITE_OUTPUT`);
 * they do not read one another, so they run side by side.
 */
// `primitives` is not the registry's: Kirana Primitives' own components, raw and styled three
// ways, for their docs (`apps/preview-primitives`).
const PREVIEWS = [
  "react",
  "vue",
  "svelte",
  "solid",
  // Solid on ui-sdk and on Kirana Primitives, on Solid 2 (`apps/preview-solid2`).
  "solid2",
  "angular",
  "primitives",
]

/**
 * The registry's folders every framework's markup reads (its styles, tokens, icons and helpers):
 * a change there runs every framework's browser tests, a change to one base only its own.
 */
const REGISTRY_SHARED = [
  "registry/core",
  "registry/styles",
  "registry/lib",
  "registry/icons",
]

/** The preview apps with browser tests (`apps/<app>/test/`), each a Vitest project of its own. */
const BROWSER_PROJECTS = [
  "apps/preview-react",
  "apps/preview-vue",
  "apps/preview-svelte",
  "apps/preview-solid",
  "apps/preview-solid2",
  "apps/preview-angular",
]

/**
 * The ones that run side by side in one process. Angular's has a process of its own: Analog
 * compiles the app's whole program in one go, and the process that does answers no other
 * project's browser meanwhile, which gives up on it.
 */
const BROWSER_TOGETHER = BROWSER_PROJECTS.filter(
  (app) => app !== "apps/preview-angular"
)

/** The bases an app's tests mount, by its name: its framework's, or the ones on its major of Solid. */
const BASES_OF: Record<string, string> = {
  solid: "solid-ark",
  solid2: "solid-{uisdk,kirana}",
}

export default defineConfig({
  // Vitest: the unit tests in Node (`vp run test`), and each preview app's tests in a real browser
  // (`vp run browser`), compiled with that app's own plugins.
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: [
            "registry/**/*.test.ts",
            "packages/*/{src,test}/**/*.test.ts",
            "apps/site/src/**/*.test.ts",
            "scripts/**/*.test.ts",
            // The primitives' demos: how the build reads the parts their markup writes.
            "apps/preview-primitives/src/**/*.test.ts",
          ],
        },
      },
      ...BROWSER_PROJECTS,
    ],
  },
  // The workspace's tasks: `vp run <name>`. Each is cached (node_modules/.vite/task-cache) unless
  // it says otherwise; a hit replays its output and restores its files. `vp run prepush` is what
  // the pre-push hook runs, and CI runs the same tasks.
  run: {
    tasks: {
      // Every app: the site into its Build Output (`SITE_OUTPUT`, what `cf deploy --prebuilt`
      // uploads), then the previews into its static files side by side. The build prints Kirana's
      // diagnostics as file:line:column; an error fails it. Then the site's `_redirects` takes the
      // React preview's rewrites (`scripts/redirects.ts`), after both builds, either of which may
      // replay from the cache.
      build: {
        command: "bun scripts/redirects.ts",
        dependsOn: PREVIEWS.map((framework) => `build:${framework}`),
        cache: false,
      },
      // `vp build` itself rather than the app's `build` script, whose `prebuild` would generate
      // the content again, which the `content` task has just written. Then the Worker loses what
      // only the prerender used (`scripts/trim-worker.ts`), so the cache keeps the Worker as it
      // deploys. One command (`scripts/site-build.ts`), so one cache entry: joined with `&&`, each
      // would be cached apart. After `clean:site`, so a hit restores one build into an empty folder.
      "build:site": {
        command: "bun scripts/site-build.ts build",
        dependsOn: ["content", "clean:site"],
        cache: {
          input: SITE_INPUT,
          output: [
            `${SITE_OUTPUT}/**`,
            ...PREVIEWS.map((framework) => `!${previewOut(framework)}`),
            `!${SITE_STATIC}/r/**`,
          ],
        },
      },
      // The Build Output emptied before the site's build runs or is restored from the cache, which
      // writes its files over whatever the folder holds. Every task writing into it comes after.
      "clean:site": {
        command: "bun scripts/site-build.ts clean",
        cache: false,
      },
      ...Object.fromEntries(
        PREVIEWS.map((framework) => [
          `build:${framework}`,
          {
            command: `bun run --cwd apps/preview-${framework} build`,
            dependsOn: ["build:site"],
            cache: {
              input: BUILD_INPUT,
              output: [
                previewOut(framework),
                `apps/preview-${framework}/dist/**`,
              ],
            },
          },
        ])
      ),
      // The registry for every combination (`packages/builder`): each style module flattened to one
      // style and base, checked against the live module with Kirana (one `Driver` session), every
      // item validated against shadcn/ui's schema, written into the site's static files
      // (`r/` in `SITE_STATIC`), which the `ui` Worker serves at `/r`; shadcn/ui's export into the
      // `ui-shadcn` Worker's (`r/shadcn/` in `SHADCN_STATIC`), which serves it at `/r/shadcn`.
      registry: {
        command: "bun packages/builder/src/cli.ts",
        dependsOn: ["build"],
        cache: {
          input: SOURCES,
          output: [
            `${SITE_STATIC}/r/**`,
            `!${SITE_STATIC}/r/templates/**`,
            `${SHADCN_STATIC}/r/**`,
          ],
        },
      },
      // Each item of that registry checked as `kirana-style ui add` installs it, on every framework
      // and base, without installing anything (`packages/builder/src/installed.ts`): 2 minutes, so
      // it is CI's, not prepush's. `-- --item <name> --on <framework>/<base>` checks one.
      "registry:installed": {
        command: "bun packages/builder/src/installed.ts",
        dependsOn: ["registry"],
        cache: { input: SOURCES, output: [] },
      },
      // The same on the oldest Kirana release the items say they compile on
      // (`packages/builder/src/kirana-range.ts`), which it installs from npm.
      "registry:oldest": {
        command: "bun packages/builder/src/installed.ts --oldest",
        dependsOn: ["registry"],
        cache: { input: SOURCES, output: [] },
      },
      // The project skeletons Get Code offers (`packages/create`, `scripts/templates.ts`): every
      // combination composed and packed into the site's static files, in `r/templates` beside
      // the registry's index, where `kirana-style ui init --template @kirana/<id>` reads them.
      templates: {
        command: "bun scripts/templates.ts",
        dependsOn: ["build", "registry"],
        cache: {
          // With what `scripts/own-versions.ts` reads beside the sources.
          input: [...SOURCES, ".node-version", ".github/**/*.yml"],
          output: [`${SITE_STATIC}/r/templates/**`],
        },
      },
      // The built site against `budgets.json` (`scripts/budgets.ts`): each page's JavaScript and
      // stylesheet, the registry's files and the Worker's static file limits, gzip as Kirana
      // measures.
      // After `templates` too: a replay of `registry` restores `r/**`, which takes the templates
      // out of it until theirs is restored in turn.
      budgets: {
        command: "bun scripts/budgets.ts",
        dependsOn: ["build", "registry", "templates"],
        cache: false,
      },
      // The registry installed as a reader installs it: Get Code's command per framework,
      // `kirana-style ui init --template` from the skeletons the site serves, then `add`, the
      // skeleton's own scripts and the lockfile validated (`scripts/install-smoke.ts`). Installs
      // from npm, so it is not in prepush.
      install: {
        command: "bun scripts/install-smoke.ts",
        dependsOn: ["registry", "templates"],
        cache: false,
      },
      // The provenance manifest against shadcn/ui (`packages/builder/src/upstream-cli.ts`):
      // `vp run upstream -- scan [--ref main]` writes `upstream/report.md`, `-- accept [<item>…]`
      // stamps items. Reads upstream's repository, so it is not in prepush.
      upstream: {
        command: "bun packages/builder/src/upstream-cli.ts",
        cache: false,
      },
      // The registry's pages against shadcn/ui's own site (`scripts/conformance.ts`, kirana-lab's
      // harness): the pages a run names (`-- --pages tabs-example`), in Nova at rest unless it asks
      // for more; `conformance:pr` the pages a change since `origin/main` reaches, at most eight.
      // Needs the site's Worker, upstream's site and kirana-lab.
      conformance: { command: "bun scripts/conformance.ts", cache: false },
      "conformance:pr": {
        command: "bun scripts/conformance.ts --changed",
        cache: false,
      },
      // The site :3000 and the previews, Vue :3003, Svelte :3004, Solid :3005, Angular :3006 and
      // React :3007, side by side; the site forwards `/preview/<framework>/` to each.
      dev: {
        command: 'vp run --filter "./apps/*" --parallel dev',
        cache: false,
      },
      // Format, lint with the Kirana rules, and types. A lint warning fails it, as in CI, so
      // warnings cannot pile up; each check runs whatever an earlier one found, so one run lists
      // every problem. Under a minute for the whole repository.
      check: {
        command: "vp check --deny-warnings --continue-on-error",
        dependsOn: ["content"],
        cache: { input: SOURCES, output: [] },
      },
      // The site's docs content from `apps/site/content` (`@kirana-docs/core`'s `generate()`): the manifest,
      // each page parsed, the search records, the code colours, `llms.txt` and the markdown twins.
      // Not committed; the types and the build read it.
      content: {
        command: "bun run --cwd apps/site generate:content",
        cache: {
          input: SOURCES,
          output: [
            "apps/site/src/generated/**",
            "apps/site/public/llms*.txt",
            "apps/site/public/docs/**",
          ],
        },
      },
      // The registry's style modules, compiled with its own `kirana.config.ts`: no app builds them
      // yet, so this is where a diagnostic in one shows. A warning fails it too.
      styles: {
        command: "bun run --cwd registry styles",
        cache: { input: sourcesIn("registry"), output: [] },
      },
      // The primitives' demos in a real browser (`scripts/primitives-demo-checks.ts`): each one's three
      // stylings compute the same, under the site's theme and against the system's, and nothing moves
      // when its first control is used.
      "primitives:demos": {
        command: "bun scripts/primitives-demo-checks.ts",
        dependsOn: ["build:primitives"],
        cache: false,
      },
      // Vitest: the registry's codec, configuration and palettes, the builder, Get Code's
      // composer, the docs framework, the site's own helpers and how the primitives' demos are
      // read (each folder's `*.test.ts`).
      test: {
        command: "vp test run --project unit",
        cache: {
          input: [
            ...sourcesIn(
              "apps/site/src",
              "apps/preview-primitives/src",
              "packages",
              "registry",
              "scripts"
            ),
            // CI's browser jobs and the test files they are held to.
            "scripts/ci-changes.sh",
            "apps/preview-*/test/**/*.{ts,tsx}",
            // The icons page's table of packages, which a builder test holds to Kirana's.
            "apps/site/content/docs/design-system/icons.md",
          ],
          output: [],
        },
      },
      // The preview apps' tests in a real browser (`apps/<app>/test/`): what JSDOM cannot judge
      // (focus, a form's submission, an overlay opening, animation frames), in the engines
      // `BROWSERS` names (Chromium unless it says otherwise; CI runs Firefox and WebKit too).
      browser: {
        command: `vp test run ${BROWSER_TOGETHER.map((app) => `--project ${app.replace("apps/preview-", "browser-")}`).join(" ")}`,
        dependsOn: ["browser:angular"],
        cache: {
          input: [
            ...sourcesIn("registry", "packages/vite-config"),
            ...BROWSER_TOGETHER.map(
              (app) => `${app}/**/*.{ts,tsx,vue,svelte,json}`
            ),
          ],
          output: [],
          env: ["BROWSERS"],
        },
      },
      // One framework's preview tests alone (`browser:vue`), for CI's jobs per engine and framework:
      // its app and its bases, the registry's shared folders and the browser helpers.
      ...Object.fromEntries(
        BROWSER_PROJECTS.map((app) => {
          const framework = app.replace("apps/preview-", "")
          return [
            `browser:${framework}`,
            {
              command: `vp test run --project browser-${framework}`,
              cache: {
                input: [
                  ...sourcesIn(
                    `registry/bases/${BASES_OF[framework] ?? `${framework}-*`}`,
                    ...REGISTRY_SHARED,
                    "packages/vite-config"
                  ),
                  "registry/*.{ts,js,json}",
                  `${app}/**/*.{ts,tsx,vue,svelte,json}`,
                ],
                output: [],
                env: ["BROWSERS"],
              },
            },
          ]
        })
      ),
      // Every installed JavaScript dependency's licence against the policy in the script; it
      // changes only with the lockfile.
      licenses: {
        command: "bun scripts/check-licenses.ts",
        cache: { input: ["bun.lock", "scripts/check-licenses.ts"], output: [] },
      },
      // Everything CI requires of a pull request that runs on this machine; the pre-push hook.
      // But the browser tests (`vp run browser`, several minutes for every framework): CI
      // runs them one job per engine and framework, for the frameworks a change touches.
      prepush: {
        command: "echo All checks passed.",
        dependsOn: [
          "check",
          "styles",
          "test",
          "licenses",
          "build",
          "registry",
          "templates",
          "budgets",
        ],
        cache: false,
      },
    },
  },
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    endOfLine: "lf",
    semi: false,
    singleQuote: false,
    tabWidth: 2,
    trailingComma: "es5",
    printWidth: 80,
    sortPackageJson: false,
    ignorePatterns: [
      "**/dist/**",
      "**/build/**",
      "**/coverage/**",
      "**/.output/**",
      "**/.nitro/**",
      "**/.tanstack/**",
      "**/.vinxi/**",
      "**/.wrangler/**",
      "**/.cloudflare/**",
      "**/routeTree.gen.ts",
      "bun.lock",
      ".agents/**",
      ".claude/**",
      // shadcn/ui's export, written by the `registry` task.
      "apps/shadcn-export/public/r/**",
      // The primitives' skill, copied from their package byte for byte (`scripts/skills.ts`).
      "skills/kirana-ui-primitives/**",
    ],
  },
  lint: {
    plugins: ["import", "typescript", "unicorn", "react", "oxc"],
    jsPlugins: [
      { name: "kirana", specifier: "@kirana-style/eslint-plugin" },
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    ],
    categories: {
      correctness: "error",
    },
    env: {
      builtin: true,
      es2020: true,
      browser: true,
    },
    ignorePatterns: [
      "**/dist/**",
      "**/build/**",
      "**/coverage/**",
      "**/.output/**",
      "**/.nitro/**",
      "**/.tanstack/**",
      "**/.vinxi/**",
      "**/.wrangler/**",
      "**/.cloudflare/**",
      "**/routeTree.gen.ts",
      // The builder's scratch modules, removed when it finishes.
      "**/.flat/**",
      "**/vite.config.*.timestamp-*.*",
    ],
    rules: {
      // Type-aware rules that only find deliberate patterns, turned off for the reasons the Kirana
      // repository gives: `String(value)` on bridged values and on `cx()`, which the compiler
      // replaces with a class string, and `useSyncExternalStore(store.subscribe, …)` members.
      "typescript/unbound-method": "off",
      "typescript/no-base-to-string": "off",
      "typescript/restrict-template-expressions": "off",
      "typescript/no-implied-eval": "off",
      // `void` on a value that is not a call is how the ports read a signal or a getter for its
      // tracking alone (Solid, Svelte, Angular), force a layout read, and mark a prop taken and
      // not passed on: deliberate, every one.
      "typescript/no-meaningless-void-operator": "off",
      "kirana/diagnostics": "error",
      "kirana/sx-last": "error",
      "kirana/no-conflicting-props": "error",
      "kirana/override-keeps-conditions": "error",
      "kirana/no-classname-on-sx": "error",
      "kirana/no-unused": "error",
      // A value returned to `forEach`, or none to `map` or `filter`. Biome's recommended rules refuse
      // it too, so it would fail the check of a project on Biome that installs the component.
      "array-callback-return": ["error", { checkForEach: true }],
      "for-direction": "error",
      "no-async-promise-executor": "error",
      "no-case-declarations": "error",
      "no-class-assign": "error",
      "no-compare-neg-zero": "error",
      "no-cond-assign": "error",
      "no-constant-binary-expression": "error",
      "no-constant-condition": "error",
      "no-control-regex": "error",
      "no-debugger": "error",
      "no-delete-var": "error",
      "no-dupe-else-if": "error",
      "no-duplicate-case": "error",
      "no-empty-character-class": "error",
      "no-empty-pattern": "error",
      "no-empty-static-block": "error",
      "no-ex-assign": "error",
      "no-extra-boolean-cast": "error",
      "no-fallthrough": "error",
      "no-global-assign": "error",
      "no-invalid-regexp": "error",
      "no-irregular-whitespace": "error",
      "no-loss-of-precision": "error",
      "no-misleading-character-class": "error",
      "no-nonoctal-decimal-escape": "error",
      "no-regex-spaces": "error",
      "no-self-assign": "error",
      "no-shadow": "error",
      "no-shadow-restricted-names": "error",
      "no-sparse-arrays": "error",
      "no-unsafe-finally": "error",
      "no-unsafe-optional-chaining": "error",
      "no-unused-labels": "error",
      "no-unused-private-class-members": "error",
      "no-useless-backreference": "error",
      "no-useless-catch": "error",
      "no-useless-escape": "error",
      "no-var": "error",
      "no-with": "error",
      "prefer-const": "error",
      "require-yield": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
      "import/first": "error",
      "import/newline-after-import": "error",
      "import/no-commonjs": "error",
      "import/no-duplicates": "error",
      "unicorn/prefer-node-protocol": "error",
      "typescript/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": false,
          "ts-ignore": "allow-with-description",
        },
      ],
      "typescript/consistent-type-imports": [
        "error",
        {
          prefer: "type-imports",
        },
      ],
      "typescript/method-signature-style": ["error", "property"],
      "typescript/no-duplicate-enum-values": "error",
      "typescript/no-extra-non-null-assertion": "error",
      "typescript/no-inferrable-types": [
        "error",
        {
          ignoreParameters: true,
        },
      ],
      "typescript/no-misused-new": "error",
      "typescript/no-namespace": "error",
      "typescript/no-non-null-asserted-optional-chain": "error",
      "typescript/no-unsafe-function-type": "error",
      "typescript/no-wrapper-object-types": "error",
      "typescript/prefer-as-const": "error",
      "typescript/prefer-for-of": "error",
      "typescript/triple-slash-reference": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    // Solid's markup is JSX that React's rules misread: a store's fields are written in place
    // (`createMutable`), `children` is a prop like any other, and a component runs once, so a
    // `new Date()` in it is read once, not on every render.
    overrides: [
      {
        files: [
          "registry/bases/solid-ark/**",
          "registry/bases/solid-kirana/**",
          "registry/bases/solid-uisdk/**",
          "registry/lib/solid/**",
          "registry/lib/solid2/**",
          "apps/preview-solid/**",
          "apps/preview-solid2/**",
        ],
        rules: {
          "react/immutability": "off",
          "react/no-children-prop": "off",
          "react/purity": "off",
          "react/refs": "off",
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
})
