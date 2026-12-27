/**
 * The workspace layers: a Turborepo or a Vite+ monorepo around the app, which becomes `apps/web`,
 * with the components in `packages/ui`, as shadcn/ui's monorepo has them: `kirana-style ui init
 * --workspace packages/ui`, run in the app, makes the package the Kirana project the components
 * install into, and the app imports them as `@workspace/ui/components/button`. The skeleton gives
 * the package its `package.json` and a `tsconfig.json` with the framework's options, so it
 * type-checks on its own; `init` writes its `kirana.config.ts`, the components and the lockfile.
 * The tooling's configuration sits at the root, over `apps/*` and `packages/*` alike.
 */
import { declaredOptions } from "./options.ts"
import { STARTER_ITEMS } from "./starter.ts"
import { agentsGuide, readme, substituted } from "./guide.ts"
import type { AppSkeleton, Dependency } from "./app.ts"
import type { Framework, Monorepo, Runtime, Tooling } from "./catalog.ts"
import { PROJECT, TEMPLATE_RUNTIMES, WORKSPACE } from "./catalog.ts"
import {
  dependencyMap,
  kiranaPackages,
  renderJson,
  renderManifest,
  withKiranaRelease,
} from "./manifest.ts"
import type { Manifest } from "./manifest.ts"
import {
  KIRANA_RULES,
  VITE_PLUS_HOOKS,
  ignored,
  toolingLayer,
  vitePlusOptions,
} from "./tooling.ts"
import { PACKAGE_MANAGER, VITE_PLUS_VITE, solid2 } from "./versions.ts"

export const GITIGNORE = `node_modules
dist
.cache
*.log
.env
.env.*
!.env.example
.DS_Store
`

/** `.gitignore` for an app, with what its framework writes. */
export function gitignore(app: AppSkeleton): string {
  const extra = (app.ignore ?? []).filter(
    (entry) => !GITIGNORE.includes(`${entry.replace(/\/$/, "")}\n`)
  )
  return extra.length
    ? `${GITIGNORE}\n# ${app.title.replace("Kirana on ", "")}\n${extra.join("\n")}\n`
    : GITIGNORE
}

const WORKSPACES = ["apps/*", "packages/*"]

/**
 * A workspace's `styles` script: Kirana's check from the root, which reads each package that has
 * a `kirana.config.ts` under its own.
 */
const STYLES = "kirana-style check"

/**
 * What `packages/ui` needs of its own to hold and type-check the framework's components: the
 * framework at runtime, its types and type checker, and the compiler options its components are
 * written for (the same the apps have), per framework, or per runtime where its template is on
 * one of its own (Solid 2's). `ui add` adds each component's own packages to it.
 */
const UI_PACKAGE: Record<
  Framework | Runtime,
  {
    dependencies: Dependency[]
    devDependencies: Dependency[]
    typecheck: string
    compilerOptions: Record<string, unknown>
    /** Files the checker needs beside the manifest and the tsconfig. */
    files?: Record<string, string>
    [key: string]: unknown
  }
> = {
  react: {
    dependencies: ["react", "react-dom"],
    devDependencies: ["@types/react", "@types/react-dom", "typescript"],
    typecheck: "tsc --noEmit",
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/react"],
    },
  },
  vue: {
    dependencies: ["vue"],
    devDependencies: ["typescript", "vue-tsc"],
    typecheck: "vue-tsc --noEmit",
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/vue"],
    },
    // A component's stylesheet import (`vue-sonner/style.css`), which the app's bundler reads and
    // the package's checker needs declared; the app has it from `vite/client`.
    files: {
      "env.d.ts": `declare module "*.css"\n`,
    },
    include: ["env.d.ts", "src/**/*.ts", "src/**/*.vue"],
  },
  svelte: {
    dependencies: ["svelte"],
    devDependencies: [
      "@sveltejs/vite-plugin-svelte",
      "svelte-check",
      "typescript",
    ],
    typecheck: "svelte-check --tsconfig ./tsconfig.json",
    // svelte-check reads the Svelte config, or a Vite config with the plugin; the package has
    // no build of its own, so it gets the former (a plain Svelte package, not SvelteKit).
    files: {
      "svelte.config.js": `import { vitePreprocess } from "@sveltejs/vite-plugin-svelte"

export default { preprocess: vitePreprocess() }
`,
    },
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      verbatimModuleSyntax: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/svelte"],
    },
    include: ["src/**/*.ts", "src/**/*.svelte"],
  },
  solid: {
    dependencies: ["solid-js"],
    devDependencies: ["typescript"],
    typecheck: "tsc --noEmit",
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "preserve",
      jsxImportSource: "solid-js",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/solid"],
    },
  },
  solid2: {
    dependencies: [solid2("solid-js"), solid2("@solidjs/web")],
    devDependencies: ["typescript"],
    typecheck: "tsc --noEmit",
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "preserve",
      jsxImportSource: "@solidjs/web",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/solid"],
    },
  },
  angular: {
    dependencies: ["@angular/common", "@angular/core", "rxjs", "tslib"],
    devDependencies: ["typescript"],
    // The components' TypeScript; their templates are checked where an app compiles them.
    typecheck: "tsc --noEmit",
    compilerOptions: {
      ignoreDeprecations: "6.0",
      strict: true,
      experimentalDecorators: true,
      moduleResolution: "bundler",
      isolatedModules: true,
      importHelpers: true,
      target: "ES2022",
      module: "ES2022",
      lib: ["ES2022", "dom"],
      useDefineForClassFields: false,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
    },
  },
}

/** `packages/ui`'s own files, before `init` fills it. */
function uiPackage(
  app: AppSkeleton,
  versions: { kirana: string }
): Record<string, string> {
  const spec = UI_PACKAGE[TEMPLATE_RUNTIMES[app.template] ?? app.framework]
  const {
    compilerOptions,
    typecheck,
    dependencies,
    devDependencies,
    files = {},
    ...rest
  } = spec
  const manifest: Manifest = {
    name: WORKSPACE.ui,
    private: true,
    type: "module",
    scripts: { typecheck },
    dependencies: dependencyMap([
      ...dependencies,
      ...kiranaPackages(["@kirana-style/core"], versions.kirana),
    ]),
    devDependencies: dependencyMap(devDependencies),
  }
  return {
    [`${WORKSPACE.uiPath}/package.json`]: renderManifest(manifest),
    [`${WORKSPACE.uiPath}/tsconfig.json`]: renderJson({
      ...rest,
      compilerOptions: {
        ...compilerOptions,
        paths: { [`${WORKSPACE.ui}/*`]: ["./src/*"] },
      },
      include: rest.include ?? ["src"],
    }),
    ...Object.fromEntries(
      Object.entries(files).map(([path, content]) => [
        `${WORKSPACE.uiPath}/${path}`,
        content,
      ])
    ),
  }
}

/** A package manager a project has an archive of its own for (`packedManagers`). */
export type PackedManager = "pnpm" | "yarn"

/**
 * The package managers a project is packed apart for, `undefined` being the archive for every
 * other (npm's). pnpm alone reads `pnpm-workspace.yaml`: a Turborepo's packages, and for every
 * project the setting that lets an install finish where a package has a build script nobody
 * approved (esbuild, lmdb, sharp …), which pnpm 11 and later stop at. So pnpm's archive has the
 * file and the others have not. Yarn's archive has `.yarnrc.yml` (`YARNRC`), for every project Get
 * Code offers Yarn on (`runnersFor`: not one Vite+ checks, which runs on pnpm). A Turborepo's
 * README names its commands as `{run}` and `{exec}`, which `init` writes in the package manager
 * that starts the project. A Vite+ monorepo runs on pnpm whatever starts it (`vp`), and keeps the
 * file in its one archive.
 */
export function packedManagers(skeleton: {
  monorepo: Monorepo
  tooling: Tooling
}): readonly (PackedManager | undefined)[] {
  if (skeleton.monorepo === "vite-plus") return [undefined]
  if (skeleton.tooling === "vite-plus") return [undefined, "pnpm"]
  return [undefined, "pnpm", "yarn"]
}

/**
 * `.yarnrc.yml`: packages installed into `node_modules`, not Yarn's default Plug'n'Play. Kirana's
 * compiler reads Plug'n'Play, but most skeletons' other tools do not: measured on Yarn 4.19 with
 * the install test, Vite warns that Plug'n'Play is discouraged and its bugs are no longer worked
 * on; Next.js's Turbopack does not plan to support it; Oxlint loads no JS plugin from it;
 * Astro's React integration and Analog's Nitro plugin miss a dependency; Nuxt's
 * `nuxt prepare` cannot find `@nuxt/kit`; and SvelteKit's tsconfig extends a package in
 * `node_modules`. Only the Vite React and Vite Vue apps with ESLint passed every step,
 * and Vite still warns there, so every skeleton keeps the setting.
 */
export const YARNRC = `# Packages go in node_modules: Vite, Turbopack, Oxlint's plugins and several frameworks do
# not support Yarn's default, Plug'n'Play.
nodeLinker: node-modules
`

/**
 * `pnpm-workspace.yaml`: a workspace's packages, if any, and installs that finish with the
 * packages' build scripts left for the reader to approve (`pnpm approve-builds`).
 */
export function pnpmWorkspace(workspace: boolean): string {
  return `${workspace ? `packages:\n${WORKSPACES.map((entry) => `  - "${entry}"`).join("\n")}\n` : ""}# A package's build script runs once approved (pnpm approve-builds); until then the install
# finishes without it.
strictDepBuilds: false
`
}

/**
 * The root files of a workspace holding the app at `apps/web` and the components in
 * `packages/ui`; none for a single app. `kirana` is Kirana's release, for the root's lint plugin;
 * `manager` the package manager the archive is for (`packedManagers`).
 */
export function workspaceLayer(
  monorepo: Monorepo,
  tooling: Tooling,
  app: AppSkeleton,
  versions: { kirana: string; vitePlus: string },
  manager?: PackedManager
): Record<string, string> {
  if (monorepo === "none") return {}
  const ignores = ignored(app)
  const pnpm = monorepo === "vite-plus" || manager === "pnpm"
  const common = {
    ...(pnpm
      ? {
          "pnpm-workspace.yaml": pnpmWorkspace(true),
        }
      : {}),
    ".gitignore": `${GITIGNORE}\n# What the app writes\n${ignores
      .filter(
        (entry) =>
          !GITIGNORE.includes(`${entry}\n`) &&
          !(app.generated ?? []).includes(entry)
      )
      .map((entry) => `apps/${PROJECT.app}/${entry}`)
      .join("\n")}\n.turbo\n`,
    ...uiPackage(app, versions),
    "AGENTS.md": agentsGuide({ app, monorepo, tooling }),
  }
  // The sections every project's README has, after the workspace's own lead.
  const guide = (lead: string) => readme({ app, monorepo, tooling }, lead)
  // `init --template` reads which folder it goes on in from the root.
  const template = {
    "kirana-template": {
      project: `apps/${PROJECT.app}`,
      substitute: substituted(app, `apps/${PROJECT.app}/`),
      items: STARTER_ITEMS,
      ...declaredOptions(tooling),
    },
  }
  // Vite+'s own from the root of its monorepo (`vp -C`, no `cd`); otherwise `init` writes the
  // package manager that starts the project in place of `{exec}` and `{run}`.
  const add =
    monorepo === "vite-plus"
      ? `Add components to the app from the root: \`vp -C apps/${PROJECT.app} exec kirana-style ui add button\`.`
      : `Add components from the app: \`cd apps/${PROJECT.app} && {exec} kirana-style ui add button\`.`
  const about = `The app is \`apps/${PROJECT.app}\`; the components live in \`${WORKSPACE.uiPath}\` (\`${WORKSPACE.ui}\`), which the app imports as \`${WORKSPACE.ui}/components/button\`. ${add}`
  if (monorepo === "turbo") {
    // The tooling's configuration at the root reads every package; turbo runs the rest.
    const layer = toolingLayer(tooling, app)
    const manifest: Manifest = {
      name: PROJECT.directory,
      private: true,
      // turbo resolves the workspace from `packageManager`: the one `init` runs with.
      packageManager: PACKAGE_MANAGER,
      workspaces: WORKSPACES,
      ...template,
      scripts: {
        dev: "turbo dev",
        build: "turbo build",
        typecheck: "turbo typecheck",
        styles: STYLES,
        ...layer.scripts,
      },
      devDependencies: dependencyMap([
        "turbo",
        { name: "kirana-style", version: versions.kirana },
        // `kirana-style ui mcp` at the root, where an assistant keeps its servers, loads the
        // registry package from here and reads the app.
        { name: "@kirana-style/registry", version: versions.kirana },
        ...withKiranaRelease(layer.devDependencies, versions.kirana),
      ]),
    }
    return {
      ...common,
      ...layer.files,
      "package.json": renderManifest(manifest),
      "turbo.json": renderJson({
        $schema: "https://turbo.build/schema.json",
        ui: "tui",
        tasks: {
          build: {
            dependsOn: ["^build"],
            inputs: ["$TURBO_DEFAULT$", ".env*"],
            outputs: [`${app.output.split("/")[0]}/**`],
          },
          typecheck: { dependsOn: ["^typecheck"] },
          dev: { cache: false, persistent: true },
        },
      }),
      "README.md": guide(
        `A Turborepo workspace with a Kirana UI app. ${about} Every script below runs from the root.`
      ),
    }
  }
  // Vite+: the root runs the tasks of every package (`vp run -r`), and holds the format and lint
  // settings, Kirana's rules among them.
  const devDependencies: Dependency[] = [
    "vite-plus",
    {
      name: "vite",
      version: VITE_PLUS_VITE,
    },
    { name: "@kirana-style/eslint-plugin", version: versions.kirana },
    { name: "kirana-style", version: versions.kirana },
    // `kirana-style ui mcp` at the root, where an assistant keeps its servers, loads the registry
    // package from here and reads the app.
    { name: "@kirana-style/registry", version: versions.kirana },
  ]
  const manifest: Manifest = {
    name: PROJECT.directory,
    private: true,
    type: "module",
    // Vite+ reads the package manager it drives from here: the one that starts the project.
    packageManager: PACKAGE_MANAGER,
    workspaces: WORKSPACES,
    ...template,
    scripts: {
      // `vp config` installs the hooks (`.vite-hooks/`), on every install.
      prepare: "vp config",
      // Every app at once, each line labelled; `dev:<app>` starts one.
      dev: "vp run -r --parallel --log labeled dev",
      [`dev:${PROJECT.app}`]: `vp run ${PROJECT.app}#dev`,
      build: "vp run -r build",
      check: "vp check",
      lint: "vp lint",
      format: "vp fmt",
      styles: STYLES,
      typecheck: "vp run -r typecheck",
    },
    devDependencies: dependencyMap(devDependencies),
  }
  return {
    ...common,
    ...VITE_PLUS_HOOKS,
    "package.json": renderManifest(manifest),
    "vite.config.ts": `import { defineConfig } from "vite-plus"

// The workspace's format and lint settings (\`vp check\`), Kirana's rules through its ESLint plugin,
// and its hooks' tasks; each package builds with its own \`vite.config.ts\`.
export default defineConfig({
  ${vitePlusOptions(app).join(",\n  ")},
})
`,
    "tsconfig.json": renderJson({
      compilerOptions: {
        noEmit: true,
        module: "nodenext",
        moduleResolution: "nodenext",
        allowImportingTsExtensions: true,
        esModuleInterop: true,
        skipLibCheck: true,
      },
      include: ["vite.config.ts"],
    }),
    "README.md": guide(
      `A Vite+ monorepo with a Kirana UI app. ${about} Every script below runs from the root.`
    ),
  }
}

export { KIRANA_RULES }
