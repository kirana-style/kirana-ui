/**
 * What a project can be started as: the frameworks and their bases (the registry's), the templates
 * (each an app skeleton in `apps/`), the monorepos a template can sit in, the tooling that lints,
 * formats and type-checks it, and the runners (package managers, and Vite+'s `vp`) the commands are
 * written for. Get Code draws its cards from these lists, the composer builds a project from them,
 * and the install check runs them: adding a template, a monorepo or a tool is an entry here and its
 * layer, nothing in the dialog.
 */
import { SITE } from "./site.ts"
import { PACKAGE_MANAGERS } from "@workspace/docs-core/package-managers.ts"
import type { PackageManager } from "@workspace/docs-core/package-managers.ts"
import {
  BASE_RUNTIMES as REGISTRY_BASE_RUNTIMES,
  FRAMEWORK_BASES,
} from "@workspace/registry/core/config"
import type {
  Base,
  Framework,
  IconLibrary,
} from "@workspace/registry/core/config"

export { FRAMEWORK_BASES }

/**
 * A framework's bases in the order the dialog shows them, the registry's: Kirana Primitives first,
 * the default.
 */
export const shownBases = (framework: Framework): readonly Base[] =>
  FRAMEWORK_BASES[framework]
export type { Base, Framework }

export const FRAMEWORKS = [
  "react",
  "vue",
  "svelte",
  "solid",
  "angular",
] as const satisfies readonly Framework[]

export const FRAMEWORK_LABELS: Record<Framework, string> = {
  react: "React",
  vue: "Vue",
  svelte: "Svelte",
  solid: "Solid",
  angular: "Angular",
}

export const BASE_LABELS: Record<Base, string> = {
  base: "Base UI",
  aria: "React Aria",
  ark: "Ark UI",
  ng: "NG Primitives",
  reka: "Reka UI",
  bits: "Bits UI",
  uisdk: "UI SDK",
  kirana: "Kirana Primitives",
}

/**
 * The templates, named after Kirana's examples each was built from (`init --template` takes the
 * same names), in the order the dialog shows them: the framework's Vite app first.
 */
export const TEMPLATES = {
  react: [
    "vite-react",
    "tanstack-start",
    "react-router",
    "next-turbopack",
    "astro-react",
    "laravel-inertia",
  ],
  vue: ["vite-vue", "nuxt"],
  svelte: ["vite-svelte", "sveltekit"],
  solid: ["vite-solid", "solid-start", "tanstack-start-solid", "vite-solid2"],
  angular: ["analog-angular", "angular-cli"],
} as const satisfies Record<Framework, readonly string[]>

export type Template = (typeof TEMPLATES)[Framework][number]

export const TEMPLATE_LABELS: Record<Template, string> = {
  "vite-react": "Vite",
  "tanstack-start": "TanStack Start",
  "react-router": "React Router",
  "next-turbopack": "Next.js",
  "astro-react": "Astro",
  "laravel-inertia": "Laravel",
  "vite-vue": "Vite",
  nuxt: "Nuxt",
  "vite-svelte": "Vite",
  sveltekit: "SvelteKit",
  "vite-solid": "Vite",
  "solid-start": "SolidStart",
  "tanstack-start-solid": "TanStack Start",
  "vite-solid2": "Vite · Solid 2",
  "analog-angular": "Analog",
  "angular-cli": "Angular CLI",
}

/**
 * A major of a framework that only some templates and bases run on: Solid 2 (`solid-js` 2 with
 * `@solidjs/web`), which ui-sdk's and Kirana Primitives' Solid adapters require, while Solid on
 * Ark UI and Solid's other templates are on Solid 1. A template and a base go together when both
 * name the same runtime or neither names one (`templatesFor`, `basesFor` in `choices.ts`).
 */
export const RUNTIMES = ["solid2"] as const
export type Runtime = (typeof RUNTIMES)[number]

export const RUNTIME_LABELS: Record<Runtime, string> = { solid2: "Solid 2" }

/** The templates on a runtime of their own; the rest are on their framework's other major. */
export const TEMPLATE_RUNTIMES: Partial<Record<Template, Runtime>> = {
  "vite-solid2": "solid2",
}

/** The bases that need a runtime, per framework: the registry's, which its index names too. */
export const BASE_RUNTIMES: Partial<
  Record<Framework, Partial<Record<Base, Runtime>>>
> = REGISTRY_BASE_RUNTIMES

/** A template's framework. */
export function frameworkOf(template: Template): Framework {
  return FRAMEWORKS.find((framework) =>
    (TEMPLATES[framework] as readonly string[]).includes(template)
  )!
}

/** Where the app sits: alone, or as `apps/web` of a workspace. */
export const MONOREPOS = ["none", "turbo", "vite-plus"] as const
export type Monorepo = (typeof MONOREPOS)[number]

export const MONOREPO_LABELS: Record<Monorepo, string> = {
  none: "Single app",
  turbo: "Turborepo",
  "vite-plus": "Vite+ monorepo",
}

/**
 * What lints, formats and type-checks the project. Each is a layer: its configuration files, the
 * packages it needs and the `lint`, `format` and `typecheck` scripts, with Kirana's rules in each
 * (`@kirana-style/eslint-plugin` for ESLint and Oxlint, `@kirana-style/biome-plugin` for Biome;
 * Vite+'s `vp check` runs Oxlint and Oxfmt with the ESLint plugin's rules).
 */
export const TOOLINGS = ["eslint", "oxlint", "biome", "vite-plus"] as const
export type Tooling = (typeof TOOLINGS)[number]

export const TOOLING_LABELS: Record<Tooling, string> = {
  eslint: "ESLint + Prettier",
  oxlint: "Oxlint + Oxfmt",
  biome: "Biome",
  "vite-plus": "Vite+",
}

/**
 * The command lines are written for one of these: the package managers the docs' install blocks
 * offer, the same list. `vp` is Vite+'s, whose `vpx` runs a package through pnpm, so a template it
 * starts names pnpm as its package manager.
 */
export const RUNNERS = PACKAGE_MANAGERS
export type Runner = PackageManager

/** The folder a new project is written to, and the app's name inside a workspace. */
export const PROJECT = { directory: "my-app", app: "web" } as const

/** `init`'s directory for the folder the command runs in, which must be empty. */
export const CURRENT_FOLDER = "."

/**
 * The folder a project is created in: the name asked for when it is one a shell takes as it
 * stands, `.` for the folder the command runs in, else `my-app`.
 */
export function projectFolder(asked: string | undefined): string {
  const name = asked?.trim() ?? ""
  if (name === CURRENT_FOLDER) return CURRENT_FOLDER
  return /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) ? name : PROJECT.directory
}

/** The icon libraries as a reader knows them. */
export const ICON_LIBRARY_LABELS: Record<IconLibrary, string> = {
  lucide: "Lucide",
  hugeicons: "Hugeicons",
  tabler: "Tabler",
  phosphor: "Phosphor",
  remixicon: "Remix Icon",
}

/** In a workspace, the package the components install into (`init --workspace`), and its name. */
export const WORKSPACE = { uiPath: "packages/ui", ui: "@workspace/ui" } as const

/**
 * Where the site serves the registry, and beside it the composed
 * templates: `templates/index.json` next to the registry's index, where `kirana-style ui init
 * --template @kirana/<name>` looks for them, each archive relative to it.
 */
export { SITE }
export const REGISTRY = `${SITE}/r`
export const REGISTRY_NAMESPACE = "@kirana"
export const TEMPLATES_PATH = "r/templates"

/** What gives each base its reading direction, besides `<html>`'s `dir`. */
export const RTL_PROVIDERS: Record<Base, string> = {
  base: "Base UI's DirectionProvider",
  aria: "React Aria's I18nProvider",
  ark: "Ark UI's LocaleProvider (the registry's DirectionProvider, locale=\"ar\")",
  ng: "the Angular CDK's Directionality (the registry's kuiDirectionProvider)",
  reka: "Reka UI's ConfigProvider (the registry's DirectionProvider, locale=\"ar\")",
  bits: "the registry's DirectionProvider (locale=\"ar\"), which Bits UI's parts read",
  uisdk: "the registry's DirectionProvider, which ui-sdk's parts read",
  kirana:
    "Kirana Primitives' DirectionProvider (the registry's DirectionProvider)",
}

/**
 * The templates whose app `init --rtl` puts the base's direction provider around: a JSX document
 * the framework hydrates, or the one script a Vite page mounts its React app from. On the others
 * it prints the step to do by hand, which Get Code repeats.
 */
export const RTL_WRAPPED: readonly Template[] = [
  "vite-react",
  "tanstack-start",
  "react-router",
  "next-turbopack",
]
