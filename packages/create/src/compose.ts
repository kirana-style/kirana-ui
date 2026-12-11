/**
 * A project's files from its choices: the app skeleton, the tooling's layer over it (at the app's
 * root alone, at the workspace's root otherwise), and the workspace around it. The result is what
 * the site serves as `templates/<id>.tgz`, which `kirana-style ui init --template` unpacks and
 * installs before it installs the design system; `ui add` then adds the components. Pure: the
 * same choices and versions give the same files.
 */
import type { AppSkeleton, Dependency, ViteConfig } from "./app.ts"
import { SUBSTITUTED, agentsGuide, readme } from "./guide.ts"
import { APPS } from "./apps/index.ts"
import { declaredOptions, templateOptions } from "./options.ts"
import { STARTER_ITEMS } from "./starter.ts"
import { PROJECT, WORKSPACE } from "./catalog.ts"
import type { Monorepo, Tooling } from "./catalog.ts"
import { skeletonId } from "./choices.ts"
import type { ProjectChoices } from "./choices.ts"
import {
  dependencyMap,
  kiranaPackages,
  renderJson,
  renderManifest,
  withKiranaRelease,
} from "./manifest.ts"
import type { Manifest } from "./manifest.ts"
import {
  gitignore,
  packedManagers,
  pnpmWorkspace,
  workspaceLayer,
  YARNRC,
} from "./monorepo.ts"
import type { PackedManager } from "./monorepo.ts"
import { editorFiles, toolingLayer, vitePlusOptions } from "./tooling.ts"
import { NODE_VERSION, PACKAGE_MANAGER, VITE_PLUS_VITE } from "./versions.ts"

export type Versions = {
  /** Kirana's release: `@kirana-style/*`, `kirana-style` and the lint plugins. */
  kirana: string
  /** Vite+'s release, recorded in the templates' index (`vite` resolves to `VITE_PLUS_VITE`). */
  vitePlus: string
}

export type Skeleton = Pick<ProjectChoices, "template" | "monorepo" | "tooling">

/**
 * `vite.config.ts`: the plugins, and for a single Vite+ app the format and lint settings with
 * Vite+'s `defineConfig`; every other app, a Vite+ monorepo's included, uses Vite's, which a type
 * checker reading the config (svelte-check) can load.
 */
export function renderVite(
  config: ViteConfig,
  app: AppSkeleton,
  tooling: Tooling,
  monorepo: Monorepo
): string {
  const vitePlus = tooling === "vite-plus" && monorepo === "none"
  const imports = [
    'import kirana from "@kirana-style/vite"',
    ...config.imports,
    `import { defineConfig } from "${vitePlus ? "vite-plus" : "vite"}"`,
  ]
    .filter((line) => !config.imports.includes(line) || true)
    .filter((line, index, all) => all.indexOf(line) === index)
    .sort((a, b) => {
      // Kirana first, the framework's next, `defineConfig` last: as the examples order them.
      const key = (line: string) =>
        line.includes("@kirana-style/vite")
          ? 0
          : line.startsWith("import { defineConfig }")
            ? 2
            : 1
      return key(a) - key(b) || a.localeCompare(b)
    })
  const needsKirana = config.plugins.some((plugin) =>
    plugin.startsWith("kirana(")
  )
  const lines = needsKirana
    ? imports
    : imports.filter((line) => !line.includes("@kirana-style/vite"))
  const options = [
    ...(config.options ?? []),
    ...(config.options?.some((option) => option.startsWith("resolve:"))
      ? []
      : ["resolve: { tsconfigPaths: true }"]),
    `plugins: [${config.plugins.join(", ")}]`,
    // A single Vite+ app checks itself here; in a Vite+ monorepo the root config does.
    ...(vitePlus ? vitePlusOptions(app) : []),
  ]
  return `${lines.join("\n")}

${config.code ? `${config.code.trim()}\n\n` : ""}${config.note ? `// ${config.note}\n` : ""}export default defineConfig({
  ${options.join(",\n  ")},
})
`
}

/**
 * A skeleton file's imports of what `init` installs, written for a single app (`@/components/ui/…`,
 * `@/lib/…`), as the workspace's package exports them (`@workspace/ui/components/…`): the aliases
 * `init --workspace` sets, `ui`, `lib` and `hook`.
 */
function workspaceAliases(content: string): string {
  return content
    .replaceAll('"@/components/ui/', `"${WORKSPACE.ui}/components/`)
    .replaceAll('"@/lib/', `"${WORKSPACE.ui}/lib/`)
    .replaceAll('"@/hooks/', `"${WORKSPACE.ui}/hooks/`)
}

/** The app's scripts under Vite+: `vp` in place of `vite`. */
function vitePlusScripts(scripts: Readonly<Record<string, string>>) {
  return Object.fromEntries(
    Object.entries(scripts).map(([name, command]) => [
      name,
      command.replace(/^vite(?= |$)/, "vp").replace(/^vp$/, "vp dev"),
    ])
  )
}

/**
 * The app's files, at `prefix` (`""` alone, `apps/web/` in a workspace).
 */
function appFiles(
  skeleton: Skeleton,
  versions: Versions,
  prefix: string,
  manager?: PackedManager
): Map<string, string> {
  const app = APPS[skeleton.template]
  const alone = skeleton.monorepo === "none"
  // A single app carries its tooling; a workspace's root does (`workspaceLayer`).
  const tooling = alone
    ? toolingLayer(skeleton.tooling, app)
    : { files: {}, scripts: {}, devDependencies: [] }
  const vitePlus = skeleton.tooling === "vite-plus"
  const files = new Map<string, string>()
  for (const [path, content] of Object.entries(app.files))
    files.set(prefix + path, alone ? content : workspaceAliases(content))
  for (const [path, content] of Object.entries(tooling.files))
    files.set(prefix + path, content)
  // Kirana's `init --workspace` maps the package in `.nuxt/tsconfig.app.json`, which
  // `nuxt prepare` writes again without it. Nuxt's own alias is what its tsconfigs and Vite read.
  const nuxtConfig = files.get(`${prefix}nuxt.config.ts`)
  if (!alone && nuxtConfig !== undefined)
    files.set(
      `${prefix}nuxt.config.ts`,
      nuxtConfig.replace(
        "export default defineNuxtConfig({\n",
        `export default defineNuxtConfig({
  // The workspace's components, as the app imports them.
  alias: {
    "${WORKSPACE.ui}": new URL("../../${WORKSPACE.uiPath}/src", import.meta.url)
      .pathname,
  },
`
      )
    )
  // The alias every installed file imports by, and Vite told to read it; a framework that maps it
  // itself keeps its generated tsconfig's paths.
  files.set(
    `${prefix}tsconfig.json`,
    renderJson(
      app.source === null
        ? app.tsconfig
        : {
            ...app.tsconfig,
            compilerOptions: {
              ...app.tsconfig.compilerOptions,
              paths: {
                "@/*": [app.source === "." ? "./*" : `./${app.source}/*`],
              },
            },
          }
    )
  )
  if (app.vite)
    files.set(
      `${prefix}vite.config.ts`,
      renderVite(app.vite, app, skeleton.tooling, skeleton.monorepo)
    )
  if (alone) files.set(`${prefix}.gitignore`, gitignore(app))
  if (alone) {
    const project = {
      app,
      monorepo: skeleton.monorepo,
      tooling: skeleton.tooling,
    }
    files.set(
      "README.md",
      readme(
        project,
        `${app.title.replace("Kirana on ", "")} with Kirana UI: shadcn/ui's components on Kirana, installed into this project as source.`
      )
    )
    files.set("AGENTS.md", agentsGuide(project))
  }
  if (alone && manager === "pnpm")
    files.set("pnpm-workspace.yaml", pnpmWorkspace(false))
  const dependencies: Dependency[] = [
    // Under Vite+ `vite` is its core, below: a second entry here would install Vite itself
    // beside it, and a plugin typed by the one is not the other's.
    ...app.dependencies.filter((entry) => !(vitePlus && entry === "vite")),
    ...kiranaPackages(
      ["@kirana-style/core", ...(app.kirana.dependencies ?? [])],
      versions.kirana
    ),
  ]
  const devDependencies: Dependency[] = [
    ...app.devDependencies.filter(
      (entry) => !(vitePlus && typeof entry === "string" && entry === "vite")
    ),
    ...(vitePlus
      ? [
          {
            name: "vite",
            version: VITE_PLUS_VITE,
          },
        ]
      : []),
    ...kiranaPackages(
      [
        "kirana-style",
        "@kirana-style/registry",
        ...(app.kirana.devDependencies ?? []),
      ],
      versions.kirana
    ),
    ...withKiranaRelease(tooling.devDependencies, versions.kirana),
  ]
  // `styles` is Kirana's own check of every style; a workspace's root runs it over its packages.
  const scripts = {
    ...app.scripts,
    typecheck: app.typecheck,
    ...(alone ? { styles: "kirana-style check" } : {}),
  }
  const manifest: Manifest = {
    name: alone ? PROJECT.directory : PROJECT.app,
    private: true,
    type: "module",
    // Vite+ reads the package manager it drives from here: the one that starts the project.
    ...(alone && vitePlus ? { packageManager: PACKAGE_MANAGER } : {}),
    // The files `init` writes the package manager's commands into.
    ...(alone
      ? {
          "kirana-template": {
            substitute: SUBSTITUTED,
            items: STARTER_ITEMS,
            ...declaredOptions(skeleton.tooling),
          },
        }
      : {}),
    scripts: {
      ...(vitePlus ? vitePlusScripts(scripts) : scripts),
      ...tooling.scripts,
    },
    dependencies: dependencyMap(dependencies),
    devDependencies: dependencyMap(devDependencies),
  }
  files.set(`${prefix}package.json`, renderManifest(manifest))
  return files
}

/**
 * Every file of the project, by path, sorted; `options.manager` the package manager the archive
 * is for, where the workspace differs by it (`packedManagers`).
 */
export function composeProject(
  skeleton: Skeleton,
  versions: Versions,
  options: { manager?: PackedManager } = {}
): Map<string, string> {
  const app = APPS[skeleton.template]
  const prefix = skeleton.monorepo === "none" ? "" : `apps/${PROJECT.app}/`
  const files = new Map<string, string>([
    ...appFiles(skeleton, versions, prefix, options.manager),
    ...Object.entries(
      workspaceLayer(
        skeleton.monorepo,
        skeleton.tooling,
        app,
        versions,
        options.manager
      )
    ),
    ...(options.manager === "yarn" ? [[".yarnrc.yml", YARNRC] as const] : []),
    ...Object.entries(
      editorFiles(skeleton.tooling, app, skeleton.monorepo !== "none")
    ),
    // The files of the template's options, which `init` writes only when `--with` names one.
    ...Object.values(templateOptions(skeleton.tooling)).flatMap((option) =>
      Object.entries(option.files)
    ),
    // The Node.js `vp` runs the project on, and a CI's `setup-vp` installs.
    ...(skeleton.tooling === "vite-plus"
      ? [[".node-version", `${NODE_VERSION}\n`] as const]
      : []),
  ])
  return new Map([...files].sort(([a], [b]) => a.localeCompare(b)))
}

export { packedManagers, skeletonId }
export type { PackedManager }
