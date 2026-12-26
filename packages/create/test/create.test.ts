import { posix } from "node:path"

import { describe, expect, it } from "vite-plus/test"

import { DEFAULT_DESIGN_SYSTEM } from "@workspace/registry/core/config"
import { encodePreset } from "@workspace/registry/core/preset"

import { APPS } from "../src/apps/index.ts"
import { FRAMEWORK_BASES, TEMPLATES, WORKSPACE } from "../src/catalog.ts"
import {
  DEFAULT_CHOICES,
  basesFor,
  everySkeleton,
  isResolved,
  parseSkeletonId,
  resolveChoices,
  runnersFor,
  skeletonId,
  templatesFor,
} from "../src/choices.ts"
import { commandLines, projectSteps } from "../src/commands.ts"
import { composeProject, packedManagers } from "../src/compose.ts"
import { agentPrompt } from "../src/prompt.ts"
import { tar, untar } from "../src/tar.ts"
import { ownVersions } from "../../../scripts/own-versions.ts"

const versions = {
  kirana: "0.4.1",
  vitePlus: "1.5.0",
  vite: "npm:@voidzero-dev/vite-plus-core@8.3.0",
  biome: "2.6.0",
  oxlint: "1.97.0",
  oxfmt: "0.82.0",
  node: "26.15.0",
  checkout: `actions/checkout@${"a".repeat(40)} # v7.0.1`,
  setupVp: `voidzero-dev/setup-vp@${"b".repeat(40)} # v1.23.1`,
}

describe("choices", () => {
  it("keeps the rules between them", () => {
    // A template follows its framework, the base too: its default, Kirana Primitives.
    expect(
      resolveChoices({ framework: "vue", template: "vite-react" })
    ).toMatchObject({ template: "vite-vue", base: "kirana" })
    expect(resolveChoices({ framework: "solid" })).toMatchObject({
      base: "kirana",
      template: "vite-solid2",
    })
    // Vite+'s monorepo is checked by Vite+ alone, and goes with Vite's build.
    expect(
      resolveChoices({ monorepo: "vite-plus", tooling: "biome" }).tooling
    ).toBe("vite-plus")
    expect(
      resolveChoices({ template: "next-turbopack", monorepo: "vite-plus" })
        .monorepo
    ).toBe("none")
    expect(
      resolveChoices({
        framework: "angular",
        template: "angular-cli",
        tooling: "vite-plus",
      }).tooling
    ).toBe("eslint")
    // Turborepo runs one of the other three.
    expect(
      resolveChoices({ monorepo: "turbo", tooling: "vite-plus" }).tooling
    ).toBe("eslint")
    expect(isResolved(DEFAULT_CHOICES)).toBe(true)
  })

  it("puts Solid on ui-sdk and on Kirana Primitives on Solid 2's template, and that template on them alone", () => {
    expect(templatesFor("solid", "uisdk")).toEqual(["vite-solid2"])
    expect(templatesFor("solid", "ark")).not.toContain("vite-solid2")
    expect(templatesFor("solid", "kirana")).toEqual(["vite-solid2"])
    expect(basesFor("solid", "vite-solid2")).toEqual(
      expect.arrayContaining(["uisdk", "kirana"])
    )
    expect(basesFor("solid", "vite-solid2")).not.toContain("ark")
    expect(basesFor("solid", "vite-solid")).toEqual(["ark"])
    // The base is the design's: a template it does not run on moves to one it does.
    expect(
      resolveChoices({
        framework: "solid",
        base: "uisdk",
        template: "solid-start",
      })
    ).toMatchObject({ base: "uisdk", template: "vite-solid2" })
    expect(
      resolveChoices({
        framework: "solid",
        base: "ark",
        template: "vite-solid2",
      })
    ).toMatchObject({ base: "ark", template: "vite-solid" })
    // Given no base, the template asked for picks one it runs.
    expect(
      resolveChoices({ framework: "solid", template: "vite-solid2" })
    ).toMatchObject({ base: "kirana", template: "vite-solid2" })
    // Every other framework's bases take every template.
    for (const framework of ["react", "vue", "svelte", "angular"] as const)
      for (const template of TEMPLATES[framework])
        expect(basesFor(framework, template)).toEqual(
          FRAMEWORK_BASES[framework]
        )
  })

  it("names every skeleton once, and reads the name back", () => {
    const all = everySkeleton()
    const ids = all.map(skeletonId)
    expect(new Set(ids).size).toBe(ids.length)
    // 16 templates: 11 on Vite (3 monorepos; none takes 4 toolings, turbo 3, vite-plus 1), 5 not
    // (2 monorepos × 3 toolings); SvelteKit alone takes no Vite+ tooling (svelte-check).
    expect(all).toHaveLength(11 * (4 + 3 + 1) - 1 + 5 * (3 + 3))
    expect(parseSkeletonId("sveltekit--none--vite-plus")).toBeUndefined()
    expect(parseSkeletonId("sveltekit--vite-plus--vite-plus")).toBeDefined()
    for (const skeleton of all) {
      const parsed = parseSkeletonId(skeletonId(skeleton))
      expect(parsed).toEqual(skeleton)
      expect(isResolved(resolveChoices(skeleton))).toBe(true)
    }
    expect(parseSkeletonId("vite-react--vite-plus--biome")).toBeUndefined()
    expect(parseSkeletonId("nope")).toBeUndefined()
  })
})

describe("compose", () => {
  it("writes an app with its scripts, aliases and Kirana's packages", () => {
    const files = composeProject(
      { template: "vite-react", monorepo: "none", tooling: "eslint" },
      versions
    )
    const manifest = JSON.parse(files.get("package.json")!)
    expect(Object.keys(manifest.scripts)).toEqual([
      "dev",
      "build",
      "preview",
      "typecheck",
      "styles",
      "lint",
      "format",
      "format:check",
    ])
    // Kirana's own check, as a script every guide names.
    expect(manifest.scripts.styles).toBe("kirana-style check")
    expect(manifest.dependencies["@kirana-style/core"]).toBe("0.4.1")
    expect(manifest.devDependencies["kirana-style"]).toBe("0.4.1")
    expect(manifest.devDependencies["@kirana-style/registry"]).toBe("0.4.1")
    expect(manifest.devDependencies["@kirana-style/eslint-plugin"]).toBe(
      "0.4.1"
    )
    expect(
      JSON.parse(files.get("tsconfig.json")!).compilerOptions.paths
    ).toEqual({
      "@/*": ["./src/*"],
    })
    expect(files.get("vite.config.ts")).toContain('from "vite"')
    expect(files.get("vite.config.ts")).toContain("tsconfigPaths: true")
    expect(files.get("eslint.config.js")).toContain(
      "kirana.configs.recommended"
    )
    expect(files.has(".prettierrc")).toBe(true)
    expect(files.has(".gitignore")).toBe(true)
  })

  it("gives each tooling its files and scripts", () => {
    const oxlint = composeProject(
      { template: "vite-vue", monorepo: "none", tooling: "oxlint" },
      versions
    )
    expect(JSON.parse(oxlint.get(".oxlintrc.json")!).jsPlugins[0].name).toBe(
      "kirana"
    )
    expect(JSON.parse(oxlint.get("package.json")!).scripts.typecheck).toBe(
      "vue-tsc --noEmit"
    )
    const biome = composeProject(
      { template: "angular-cli", monorepo: "none", tooling: "biome" },
      versions
    )
    expect(JSON.parse(biome.get("biome.json")!).plugins).toHaveLength(2)
    expect(biome.has("vite.config.ts")).toBe(false)
    const vitePlus = composeProject(
      { template: "vite-solid", monorepo: "none", tooling: "vite-plus" },
      versions
    )
    const manifest = JSON.parse(vitePlus.get("package.json")!)
    expect(manifest.scripts).toMatchObject({
      dev: "vp dev",
      build: "vp build",
      check: "vp check",
    })
    expect(manifest.devDependencies.vite).toBe(versions.vite)
    expect(vitePlus.get("vite.config.ts")).toContain('from "vite-plus"')
    expect(vitePlus.get("vite.config.ts")).toContain("kirana/diagnostics")
  })

  it("takes the versions it has in common with this repository from it", () => {
    // Every one of them is somewhere in the skeletons, and no place for one is left unfilled.
    const unused = new Set(Object.values(versions))
    for (const skeleton of everySkeleton())
      for (const [path, content] of composeProject(skeleton, versions)) {
        expect(content, `${skeletonId(skeleton)}: ${path}`).not.toContain(
          "{own:"
        )
        for (const version of unused)
          if (content.includes(version)) unused.delete(version)
      }
    expect([...unused]).toEqual([])
    // And this repository says each one.
    for (const [name, version] of Object.entries(ownVersions()))
      expect(version, name).toMatch(/\d+\.\d+\.\d+/)
  })

  it("gives a project on Vite+ its hooks, one task for its checks, and what vp reads", () => {
    for (const monorepo of ["none", "vite-plus"] as const) {
      const files = composeProject(
        { template: "tanstack-start", monorepo, tooling: "vite-plus" },
        versions
      )
      const root = JSON.parse(files.get("package.json")!)
      // `vp config` installs the hooks on every install; `init` names the package manager.
      expect(root.scripts.prepare).toBe("vp config")
      expect(root.packageManager).toBe("{packageManager}")
      expect(files.get(".node-version")).toMatch(/^\d+\.\d+\.\d+\n$/)
      expect(files.get(".vite-hooks/pre-commit")).toBe("vp staged\n")
      expect(files.get(".vite-hooks/pre-push")).toBe("vp run prepush\n")
      const config = files.get("vite.config.ts")!
      expect(config).toContain('staged: { "*": "vp check --fix" }')
      // Every script the task depends on is one the root has.
      const depends = JSON.parse(/dependsOn: (\[[^\]]+\])/.exec(config)![1]!)
      expect(depends).toEqual(["check", "styles", "typecheck", "build"])
      for (const script of depends)
        expect(root.scripts[script], script).toBeDefined()
      // A generated file is ignored by its own name: `…/routeTree.gen.ts/**` matches nothing.
      expect(config).toContain('"**/src/routeTree.gen.ts",')
      expect(config).not.toContain("routeTree.gen.ts/**")
      // An agent's skills are other people's files: neither the formatter nor the linter
      // reads them, nor the lockfile that holds their hashes.
      expect(
        config.match(
          /"\*\*\/\.agents\/\*\*","\*\*\/\.claude\/\*\*","\*\*\/skills-lock\.json"/g
        )
      ).toHaveLength(2)
      // At a workspace's root the check reads each package under its own kirana.config.ts.
      expect(root.scripts.styles).toBe("kirana-style check")
      expect(root.devDependencies["kirana-style"]).toBe(versions.kirana)
      // The MCP server starts at the root and loads the registry package there.
      expect(root.devDependencies["@kirana-style/registry"]).toBe(
        versions.kirana
      )
    }
    // Every app at once from a monorepo's root, and one by its name.
    const root = JSON.parse(
      composeProject(
        { template: "vite-vue", monorepo: "vite-plus", tooling: "vite-plus" },
        versions
      ).get("package.json")!
    )
    expect(root.scripts.dev).toBe("vp run -r --parallel --log labeled dev")
    expect(root.scripts["dev:web"]).toBe("vp run web#dev")
    // No other tooling gets Vite+'s files.
    const eslint = composeProject(
      { template: "vite-react", monorepo: "none", tooling: "eslint" },
      versions
    )
    expect(eslint.has(".node-version")).toBe(false)
    expect(eslint.has(".vite-hooks/pre-push")).toBe(false)
    expect(JSON.parse(eslint.get("package.json")!).packageManager).toBe(
      undefined
    )
  })

  it("starts every project on the starter page, its mode set before the first paint", () => {
    // Where each template keeps its own files, and what its framework calls the page.
    const SOURCES: Record<string, string> = {
      "next-turbopack": "",
      "react-router": "app/",
      "laravel-inertia": "resources/js/",
      nuxt: "app/",
    }
    const PAGES = {
      react: "home.tsx",
      vue: "Home.vue",
      svelte: "Home.svelte",
      solid: "home.tsx",
      angular: "home.ts",
    }
    const seen = new Set<string>()
    for (const skeleton of everySkeleton()) {
      if (skeleton.monorepo !== "none" || seen.has(skeleton.template)) continue
      seen.add(skeleton.template)
      const { template } = skeleton
      const files = composeProject(skeleton, versions)
      const source = SOURCES[template] ?? "src/"
      const page = files.get(
        `${source}components/${PAGES[skeleton.framework]}`
      )!
      const styles = files.get(`${source}components/home.styles.ts`)!
      const content = files.get(`${source}components/home.content.ts`)!
      const menu = files.get(`${source}components/home.menu.ts`)!
      const theme = files.get(`${source}lib/theme.ts`)!
      expect(page, template).toBeDefined()
      // From the tokens and scales `init` writes and the one item it adds for the template, the
      // Button's look: no component's markup (it differs by base), no icon library, no family
      // written by hand; and no italic.
      expect(styles).toContain('from "@/lib/kirana/tokens"')
      expect(styles).toContain("font.heading")
      expect(styles).toContain(
        'import { button } from "@/components/ui/button.styles"'
      )
      expect(page).not.toMatch(/components\/ui/)
      expect(page + styles.replace(/^import \{ button \}.*$/m, "")).not.toMatch(
        /components\/ui|from "lucide|from "@hugeicons|monospace|italic/
      )
      expect(
        JSON.parse(files.get("package.json")!)["kirana-template"].items
      ).toEqual(["button"])
      expect(files.get(`${source}components/home.icons.ts`)).toContain(
        "ISC License"
      )
      // The same words and links on every framework: Kirana at the top, Kirana UI at the foot,
      // the editor's extension among the first steps.
      expect(page).toContain("through every line of your styles.")
      expect(content).toContain('"https://github.com/kirana-style/kirana"')
      expect(content).toContain('"https://github.com/kirana-style/kirana-ui"')
      // The extension by what a reader does to get it, not by its id.
      expect(content).toContain('Extensions: search "Kirana"')
      expect(page.search(/href[^\n]*[={"](KIRANA|kirana)["}]/)).toBeGreaterThan(
        0
      )
      expect(page.search(/href[^\n]*[={"](KIRANA|kirana)["}]/)).toBeLessThan(
        page.search(/href[^\n]*(KIRANA_UI|kiranaUi)/)
      )
      // The project's own files import each other by relative paths, which a workspace's
      // aliases leave alone.
      expect(menu).toContain('from "../lib/theme"')
      expect(page + styles + menu).not.toContain('"@/lib/theme"')
      // The mode: the guide's cookie, on `<html>` before the first paint, by a script in the
      // document or, where a server renders it with the request in hand, as an attribute.
      expect(theme).toContain('MODE_COOKIE = "theme"')
      const applied = [...files.entries()].filter(
        ([path, text]) =>
          !path.endsWith("lib/theme.ts") &&
          (text.includes("MODE_SCRIPT") ||
            text.includes("data-mode={mode}") ||
            text.includes("document.documentElement.dataset.mode=mode"))
      )
      expect(applied.length, template).toBeGreaterThan(0)
      // A favicon, so the first request for one is not a 404; and the welcome line is gone.
      expect(
        [...files.keys()].some((path) => /(favicon|icon)\.svg$/.test(path)),
        template
      ).toBe(true)
      for (const text of files.values()) {
        expect(text, template).not.toContain("Hello, Kirana.")
        expect(text, template).not.toContain("\u2014")
      }
    }
    expect(seen.size).toBe(16)
    // Next.js renders server components by default: the page's menu needs the client.
    const next = composeProject(
      { template: "next-turbopack", monorepo: "none", tooling: "eslint" },
      versions
    )
    expect(next.get("components/home.tsx")).toMatch(/^"use client"\n/)
    expect(
      composeProject(
        { template: "vite-react", monorepo: "none", tooling: "eslint" },
        versions
      ).get("src/components/home.tsx")
    ).not.toContain("use client")
    // Solid 2 takes `Dynamic` from its own package.
    expect(
      composeProject(
        { template: "vite-solid2", monorepo: "none", tooling: "eslint" },
        versions
      ).get("src/components/home.tsx")
    ).toContain('from "@solidjs/web"')
    // In a workspace the page stays the app's, its tokens the package's.
    const workspace = composeProject(
      { template: "tanstack-start", monorepo: "turbo", tooling: "eslint" },
      versions
    )
    expect(workspace.get("apps/web/src/components/home.styles.ts")).toContain(
      'from "@workspace/ui/lib/kirana/tokens"'
    )
    expect(workspace.get("apps/web/src/components/home.menu.ts")).toContain(
      'from "../lib/theme"'
    )
    // TanStack Start reads the cookie on the server, and its not-found page is in the design.
    expect(workspace.get("apps/web/src/lib/theme-mode.ts")).toContain(
      "getCookie(MODE_COOKIE)"
    )
    expect(workspace.get("apps/web/src/routes/__root.tsx")).toContain(
      '<html lang="en" data-mode={mode}>'
    )
  })

  it("gives every project a theme of its own in lib/brand.ts, on <body> by a relative import", () => {
    // Where the project's own files are, in each template, under the app's folder.
    const SOURCES: Record<string, string> = {
      "next-turbopack": "",
      "react-router": "app/",
      "laravel-inertia": "resources/js/",
      nuxt: "app/",
    }
    // `<body>` given the theme: `sx` in a document, Nuxt's `<Body>`, SvelteKit's hook on the
    // static app.html, or a statement before the app mounts where `<body>` is static.
    const ON_BODY =
      /<body sx=\{brand\}>|<Body :sx="brand" \/>|"<body", `<body class="\$\{props\(brand\)\.className \?\? ""\}"`|document\.body\.(?:className = props\(brand\)\.(?:className|class) \?\? ""|classList\.add\(\s*\.\.\.\(props\(brand\)\.className)/
    for (const skeleton of everySkeleton()) {
      const id = skeletonId(skeleton)
      const files = composeProject(skeleton, versions)
      const workspace = skeleton.monorepo !== "none"
      const app = workspace ? "apps/web/" : ""
      const at = `${app}${SOURCES[skeleton.template] ?? "src/"}lib/brand.ts`
      const brand = files.get(at)
      expect(brand, id).toBeDefined()
      // The project's own file: three themes of the design system's tokens, none of them set yet,
      // read from where `init` puts the tokens (the components' package in a workspace).
      expect(brand).toContain("export const brand = [colours, fonts, corners]")
      expect(brand!.match(/defineTheme\(/g)).toHaveLength(3)
      expect(brand).toContain(
        workspace
          ? `from "${WORKSPACE.ui}/lib/kirana/tokens"`
          : 'from "@/lib/kirana/tokens"'
      )
      // Imported by a relative path, which a workspace's aliases leave in the app, where the file
      // is: an alias would send it to the components' package.
      const importers = [...files].filter(([, text]) => /\bbrand\b/.test(text))
      for (const [path, text] of importers) {
        expect(text, `${id} ${path}`).not.toMatch(
          /["'](?:@\/|@workspace\/ui\/)lib\/brand["']/
        )
      }
      const imports = importers.filter(([path, text]) =>
        [...text.matchAll(/(?:from |import )"(\.\.?\/[^"]*\/?brand)"/g)].some(
          (found) => `${posix.join(posix.dirname(path), found[1]!)}.ts` === at
        )
      )
      const applied = imports.filter(([, text]) => ON_BODY.test(text))
      expect(applied.length, id).toBe(1)
      const [path, text] = applied[0]!
      const { document } = APPS[skeleton.template]
      // Where the document is markup a framework renders, the theme is there; where it is static
      // HTML, a script or the server's hook writes it.
      if (/\.(?:tsx|astro|vue)$/.test(document))
        expect(path, id).toBe(`${app}${document}`)
      else expect(files.get(`${app}${document}`), id).not.toMatch(/brand/)
      // SvelteKit's hook gives `<html>` the design system's styles too, as `init` would write
      // it, so `init` leaves the hook as it is.
      if (skeleton.template === "sveltekit")
        expect(text).toContain("props(htmlStyles).className")
      // The Angular CLI's builders compile no entry: the statement is in a module it imports.
      if (skeleton.template === "angular-cli") {
        expect(path).toBe(`${app}src/body.ts`)
        expect(files.get(`${app}src/main.ts`)).toMatch(/^import "\.\/body"$/m)
      }
    }
    // SolidStart's document is the server's alone: the client's entry imports the theme too, so
    // the client's stylesheet holds it.
    expect(
      composeProject(
        { template: "solid-start", monorepo: "none", tooling: "eslint" },
        versions
      ).get("src/app.tsx")
    ).toMatch(/^import "\.\/lib\/brand"$/m)
  })

  it("ships what an install needs to pass where a tool differs", () => {
    // Vite+ names `vite` once, as its core: SolidStart lists it as a dependency.
    const start = JSON.parse(
      composeProject(
        { template: "solid-start", monorepo: "none", tooling: "vite-plus" },
        versions
      ).get("package.json")!
    )
    expect(start.dependencies.vite).toBeUndefined()
    expect(start.devDependencies.vite).toContain("vite-plus-core")
    // SvelteKit's link rule is off: an installed navigation's addresses are data.
    const kit = composeProject(
      { template: "sveltekit", monorepo: "none", tooling: "eslint" },
      versions
    )
    expect(kit.get("eslint.config.js")).toContain(
      '"svelte/no-navigation-without-resolve": "off"'
    )
    // pnpm's own files stay in pnpm's layout.
    expect(kit.get(".prettierignore")).toContain(
      "pnpm-lock.yaml\npnpm-workspace.yaml\n"
    )
  })

  it("keeps every tooling off an agent's vendored skills", () => {
    const of = (tooling: "eslint" | "oxlint" | "biome") =>
      composeProject(
        { template: "vite-react", monorepo: "none", tooling },
        versions
      )
    expect(of("eslint").get(".prettierignore")).toContain(
      ".agents\n.claude\nskills-lock.json\n"
    )
    expect(of("eslint").get("eslint.config.js")).toContain('"**/.agents"')
    for (const file of [".oxlintrc.json", ".oxfmtrc.json"])
      expect(JSON.parse(of("oxlint").get(file)!).ignorePatterns).toEqual(
        expect.arrayContaining([
          "**/.agents/**",
          "**/.claude/**",
          "**/skills-lock.json",
        ])
      )
    expect(JSON.parse(of("biome").get("biome.json")!).files.includes).toEqual(
      expect.arrayContaining(["!**/.agents", "!**/skills-lock.json"])
    )
    // What git ignores is the app's own output alone.
    expect(
      composeProject(
        { template: "vite-react", monorepo: "turbo", tooling: "eslint" },
        versions
      ).get(".gitignore")
    ).not.toContain(".agents")
  })

  it("gives every project its editor's settings, for the tooling it chose", () => {
    const FORMATTER = {
      eslint: "esbenp.prettier-vscode",
      oxlint: "oxc.oxc-vscode",
      biome: "biomejs.biome",
      "vite-plus": "oxc.oxc-vscode",
    }
    for (const skeleton of everySkeleton()) {
      const files = composeProject(skeleton, versions)
      const id = skeletonId(skeleton)
      const extensions = JSON.parse(files.get(".vscode/extensions.json")!)
      const settings = JSON.parse(files.get(".vscode/settings.json")!)
      expect(extensions.recommendations, id).toContain("kirana-style.kirana")
      expect(extensions.recommendations, id).toContain(
        FORMATTER[skeleton.tooling]
      )
      // Nothing is both asked for and unwanted, and Tailwind's is never asked for.
      for (const unwanted of extensions.unwantedRecommendations)
        expect(extensions.recommendations, id).not.toContain(unwanted)
      expect(extensions.unwantedRecommendations, id).toContain(
        "bradlc.vscode-tailwindcss"
      )
      expect(settings["editor.defaultFormatter"], id).toBe(
        FORMATTER[skeleton.tooling]
      )
      // At the project's root, also in a workspace.
      expect(files.has("apps/web/.vscode/settings.json"), id).toBe(false)
    }
  })

  it("writes Solid 2's packages and JSX for its template, in the app and packages/ui", () => {
    const files = composeProject(
      { template: "vite-solid2", monorepo: "turbo", tooling: "oxlint" },
      versions
    )
    for (const path of ["apps/web", "packages/ui"]) {
      const manifest = JSON.parse(files.get(`${path}/package.json`)!)
      expect(manifest.dependencies["solid-js"]).toMatch(/^\^2\./)
      expect(manifest.dependencies["@solidjs/web"]).toMatch(/^\^2\./)
      expect(
        JSON.parse(files.get(`${path}/tsconfig.json`)!).compilerOptions
          .jsxImportSource
      ).toBe("@solidjs/web")
    }
    expect(
      JSON.parse(files.get("apps/web/package.json")!).devDependencies[
        "@solidjs/vite-plugin"
      ]
    ).toMatch(/^\^3\./)
    expect(files.get("apps/web/vite.config.ts")).toContain(
      'from "@solidjs/vite-plugin"'
    )
  })

  it("puts the app in a workspace's apps/web, the components in packages/ui", () => {
    const turbo = composeProject(
      { template: "tanstack-start", monorepo: "turbo", tooling: "biome" },
      versions
    )
    expect(turbo.has("turbo.json")).toBe(true)
    // pnpm's workspace file in pnpm's archive alone; npm, Yarn and Bun read `workspaces`.
    expect(turbo.has("pnpm-workspace.yaml")).toBe(false)
    const pnpm = composeProject(
      { template: "tanstack-start", monorepo: "turbo", tooling: "biome" },
      versions,
      { manager: "pnpm" }
    )
    expect([...pnpm.keys()].filter((path) => !turbo.has(path))).toEqual([
      "pnpm-workspace.yaml",
    ])
    // A font's package goes into the app that imports it (`init`): nothing hoisted.
    expect(pnpm.get("pnpm-workspace.yaml")).not.toContain("publicHoistPattern")
    expect(pnpm.get("pnpm-workspace.yaml")).toContain("strictDepBuilds: false")
    // A single app's pnpm archive has the setting alone, no workspace.
    const single = composeProject(
      { template: "analog-angular", monorepo: "none", tooling: "vite-plus" },
      versions,
      { manager: "pnpm" }
    )
    expect(single.get("pnpm-workspace.yaml")).not.toContain("packages:")
    expect(single.get("pnpm-workspace.yaml")).toContain(
      "strictDepBuilds: false"
    )
    expect(turbo.has("bunfig.toml")).toBe(false)
    const root = JSON.parse(turbo.get("package.json")!)
    expect(root.scripts).toMatchObject({
      build: "turbo build",
      typecheck: "turbo typecheck",
      lint: "biome lint .",
    })
    // `init --template` fills the package manager and goes on in the app.
    expect(root.packageManager).toBe("{packageManager}")
    expect(root["kirana-template"]).toEqual({
      project: "apps/web",
      substitute: [
        "README.md",
        "AGENTS.md",
        "apps/web/src/components/home.content.ts",
      ],
      // What the starter page imports, added by `init` with the design system.
      items: ["button"],
    })
    expect(root.devDependencies["@kirana-style/biome-plugin"]).toBe("0.4.1")
    // The tooling at the root, over every package; the app keeps dev, build and its type check.
    expect(turbo.has("biome.json")).toBe(true)
    expect(turbo.has("apps/web/biome.json")).toBe(false)
    const app = JSON.parse(turbo.get("apps/web/package.json")!)
    expect(app.name).toBe("web")
    expect(app.scripts.typecheck).toBe("tsc --noEmit")
    expect(app.scripts.lint).toBeUndefined()
    const ui = JSON.parse(turbo.get("packages/ui/package.json")!)
    expect(ui.name).toBe("@workspace/ui")
    expect(ui.scripts.typecheck).toBe("tsc --noEmit")
    expect(ui.dependencies.react).toBeDefined()
    expect(
      JSON.parse(turbo.get("packages/ui/tsconfig.json")!).compilerOptions.paths
    ).toEqual({ "@workspace/ui/*": ["./src/*"] })
    const vitePlus = composeProject(
      { template: "vite-svelte", monorepo: "vite-plus", tooling: "vite-plus" },
      versions
    )
    expect(vitePlus.get("vite.config.ts")).toContain("kirana/diagnostics")
    // The app's config holds the plugins, with Vite's defineConfig; the root's the checks.
    expect(vitePlus.get("apps/web/vite.config.ts")).not.toContain(
      "kirana/diagnostics"
    )
    expect(vitePlus.get("apps/web/vite.config.ts")).toContain('from "vite"')
    expect(JSON.parse(vitePlus.get("package.json")!).scripts.check).toBe(
      "vp check"
    )
  })

  it("gives every skeleton its tooling and workspace alone", () => {
    const configs: Record<string, string[]> = {
      eslint: ["eslint.config.js", ".prettierrc", ".prettierignore"],
      oxlint: [".oxlintrc.json", ".oxfmtrc.json"],
      biome: ["biome.json"],
      "vite-plus": [],
    }
    const tools: [RegExp, string][] = [
      [/(^|\s)(eslint|prettier)(\s|$)/, "eslint"],
      [/(^|\s)(oxlint|oxfmt)(\s|$)/, "oxlint"],
      [/(^|\s)biome(\s|$)/, "biome"],
      [/(^|\s)vp (check|lint|fmt)(\s|$)/, "vite-plus"],
    ]
    for (const skeleton of everySkeleton()) {
      const id = skeletonId(skeleton)
      const files = composeProject(skeleton, versions)
      const workspace = skeleton.monorepo !== "none"
      // Each configuration the tooling asked for at the root, and no other tooling's anywhere.
      for (const [tooling, names] of Object.entries(configs))
        for (const path of files.keys()) {
          const name = path.split("/").at(-1)!
          if (!names.includes(name)) continue
          expect(
            tooling === skeleton.tooling && path === name,
            `${id}: ${path}`
          ).toBe(true)
        }
      for (const name of configs[skeleton.tooling]!)
        expect(files.has(name), `${id}: ${name}`).toBe(true)
      // Vite+'s lint settings in the one config Vite+ checks from.
      for (const [path, content] of files) {
        if (!path.endsWith("vite.config.ts")) continue
        const own =
          skeleton.tooling === "vite-plus" && path === "vite.config.ts"
        expect(content.includes("lint: {"), `${id}: ${path}`).toBe(own)
      }
      // The scripts call the chosen tool and no other, the lint and format ones at the root.
      for (const [path, content] of files) {
        if (!path.endsWith("package.json")) continue
        const manifest = JSON.parse(content) as {
          scripts?: Record<string, string>
          devDependencies?: Record<string, string>
          workspaces?: string[]
        }
        for (const [script, command] of Object.entries(manifest.scripts ?? {}))
          for (const [pattern, tool] of tools)
            if (pattern.test(command))
              expect(tool, `${id}: ${path} ${script}`).toBe(skeleton.tooling)
        if (path === "package.json") {
          expect(manifest.scripts?.lint, id).toBeDefined()
          expect(manifest.scripts?.format, id).toBeDefined()
          expect(Array.isArray(manifest.workspaces), id).toBe(workspace)
        } else {
          expect(manifest.scripts?.lint, `${id}: ${path}`).toBeUndefined()
          expect(manifest.scripts?.format, `${id}: ${path}`).toBeUndefined()
        }
        expect(
          "turbo" in (manifest.devDependencies ?? {}),
          `${id}: ${path}`
        ).toBe(skeleton.monorepo === "turbo" && path === "package.json")
      }
      // A workspace's app in apps/web and the components' package in packages/ui; a single app
      // has neither.
      for (const path of ["apps/web/package.json", "packages/ui/package.json"])
        expect(files.has(path), `${id}: ${path}`).toBe(workspace)
      expect(files.has("turbo.json"), id).toBe(skeleton.monorepo === "turbo")
      expect(files.has("pnpm-workspace.yaml"), id).toBe(
        skeleton.monorepo === "vite-plus"
      )
      expect(
        [...files.keys()].some((path) => path.endsWith(".gitkeep")),
        id
      ).toBe(false)
    }
  })

  // What each package manager's archive has that npm's has not.
  const SETTINGS = {
    npm: [],
    pnpm: ["pnpm-workspace.yaml"],
    yarn: [".yarnrc.yml"],
  }
  const PACKED = [undefined, "pnpm", "yarn"]

  it("writes a workspace's README for the package manager that starts it", () => {
    const skeleton = {
      template: "vite-vue",
      monorepo: "turbo",
      tooling: "oxlint",
    } as const
    // npm's archive serves every manager without one of its own.
    expect(packedManagers(skeleton)).toEqual(PACKED)
    const npm = composeProject(skeleton, versions)
    for (const manager of packedManagers(skeleton)) {
      const files = composeProject(skeleton, versions, { manager })
      const readme = files.get("README.md")!
      // `init` writes the running manager's commands in place of these.
      expect(readme).toContain("{run} dev")
      expect(readme).toContain("{exec} kirana-style ui add button")
      expect(readme).not.toMatch(/\b(npx|npm|pnpm|yarn|bunx?)\b/)
      // Only each manager's own settings differ between the archives.
      const differ = [...files.keys()].filter(
        (path) => files.get(path) !== npm.get(path)
      )
      expect(differ).toEqual(SETTINGS[manager ?? "npm"])
    }
    // A Vite+ monorepo's one archive is Vite+'s own.
    const vitePlus = composeProject(
      { template: "vite-vue", monorepo: "vite-plus", tooling: "vite-plus" },
      versions
    ).get("README.md")!
    // From the root, with Vite+'s own commands: no `cd`, and `vpr`, since `vp dev` at the root
    // is Vite+'s dev server, not the script.
    expect(vitePlus).toContain("vp -C apps/web exec kirana-style ui add button")
    expect(vitePlus).toContain("vpr dev")
    expect(vitePlus).not.toContain("cd apps/web")
    expect(vitePlus).not.toMatch(/\bvp run\b/)
    expect(vitePlus).not.toMatch(/\b(npx|npm|pnpm|yarn|bunx?)\b/)
  })

  it("gives every project a README and an AGENTS.md in the runner's commands", () => {
    for (const skeleton of everySkeleton()) {
      const files = composeProject(skeleton, versions)
      const root = JSON.parse(files.get("package.json")!)
      // `init` fills the placeholders in both, and in the starter page's words.
      const listed: string[] = root["kirana-template"].substitute
      expect(listed.slice(0, 2)).toEqual(["README.md", "AGENTS.md"])
      expect(listed).toHaveLength(3)
      expect(listed[2]).toMatch(/components\/home\.content\.ts$/)
      const words = files.get(listed[2]!)!
      // The starter page's commands are the README's, from the project's root.
      const add = words.match(/code: "(.*kirana-style ui add card)"/)?.[1]
      const preset = words.match(
        /code: "(.*kirana-style ui preset <code>)"/
      )?.[1]
      const expected =
        skeleton.tooling === "vite-plus"
          ? skeleton.monorepo === "none"
            ? "vpx"
            : "vp -C apps/web exec"
          : skeleton.monorepo === "none"
            ? "{exec}"
            : "cd apps/web && {exec}"
      expect(add, skeletonId(skeleton)).toBe(
        `${expected} kirana-style ui add card`
      )
      expect(preset).toBe(`${expected} kirana-style ui preset <code>`)
      expect(words).not.toMatch(/__\w+_COMMAND__|\bnpx\b/)
      for (const name of ["README.md", "AGENTS.md"]) {
        const text = files.get(name)!
        expect(text, `${skeletonId(skeleton)} ${name}`).toBeDefined()
        expect(text).not.toMatch(/\b(npx|npm|pnpm|yarn|bunx?)\b/)
        expect(text).not.toContain("\u2014")
        // The rules a project is built by: typed states, tokens, the formatter first.
        expect(text).toContain("@kirana-style/states")
        expect(text).toMatch(/format/)
      }
      // Every script the README and AGENTS.md name is one the project has.
      const named = [
        ...files.get("AGENTS.md")!.matchAll(/^(?:\{run\}|vpr) (\S+)$/gm),
        ...files.get("README.md")!.matchAll(/^(?:\{run\}|vpr) (\S+)$/gm),
      ].map((match) => match[1]!)
      expect(named.length).toBeGreaterThan(4)
      // One order everywhere: the formatter, then Kirana's check, then the rest.
      const agents = files.get("AGENTS.md")!
      expect(agents.indexOf(" format\n")).toBeLessThan(
        agents.indexOf(
          skeleton.tooling === "vite-plus" ? " prepush\n" : " styles\n"
        )
      )
      expect(files.get("README.md")!).toMatch(/ format\n\S+ styles\n/)
      // The guide to a mode switch, so an agent does not write its own.
      expect(agents).toContain("/docs/design-system/dark-mode")
      // The title is the project's name, which `init` writes in the placeholder's place.
      expect(files.get("README.md")!).toMatch(/^# \{name\}\n/)
      // `prepush` is Vite+'s task, in `vite.config.ts`; every other name is a script.
      for (const script of named.filter((name) => name !== "prepush"))
        expect(
          root.scripts[script],
          `${skeletonId(skeleton)} ${script}`
        ).toBeDefined()
    }
  })

  it("ships TanStack's route tree, so a type check passes before the first build", () => {
    for (const template of [
      "tanstack-start",
      "tanstack-start-solid",
    ] as const) {
      const framework = template === "tanstack-start" ? "react" : "solid"
      for (const monorepo of ["none", "turbo"] as const) {
        const files = composeProject(
          { template, monorepo, tooling: "oxlint" },
          versions
        )
        const prefix = monorepo === "none" ? "" : "apps/web/"
        expect(files.get(`${prefix}src/routeTree.gen.ts`)).toContain(
          `declare module "@tanstack/${framework}-router"`
        )
        // In the formatter's quotes, as the plugin writes it again on \`dev\` and \`build\`.
        expect(files.get(`${prefix}src/routeTree.gen.ts`)).not.toContain("'")
        expect(files.get(`${prefix}vite.config.ts`)).toContain(
          'router: { quoteStyle: "double", semicolons: false }'
        )
        // An address no route matches has a page, so the router does not warn of none.
        expect(files.get(`${prefix}src/routes/__root.tsx`)).toContain(
          "notFoundComponent: NotFound"
        )
        // Git keeps it; the formatter and the linter leave it alone.
        expect(files.get(".gitignore")).not.toContain("routeTree.gen.ts")
      }
    }
  })

  it("packs a Yarn archive installing into node_modules wherever Get Code offers Yarn", () => {
    // Most skeletons' tools fail on Yarn's default linker, Plug'n'Play (`YARNRC`): a project
    // started with Yarn sets the linker.
    for (const skeleton of everySkeleton()) {
      const id = skeletonId(skeleton)
      const managers = packedManagers(skeleton)
      expect(managers.includes("yarn"), id).toBe(
        runnersFor(skeleton).includes("yarn")
      )
      for (const manager of managers) {
        const yarnrc = composeProject(skeleton, versions, { manager }).get(
          ".yarnrc.yml"
        )
        if (manager === "yarn")
          expect(yarnrc, id).toMatch(/^nodeLinker: node-modules$/m)
        else expect(yarnrc, `${id} ${manager ?? "npm"}`).toBeUndefined()
      }
    }
  })

  it("type-checks a workspace's app with the components' package outside it", () => {
    // An `outDir` without a `rootDir` makes TypeScript 6 take the app's folder for the root, and
    // refuse every file of `packages/ui` the app imports (TS6059).
    for (const skeleton of everySkeleton().filter(
      (entry) => entry.monorepo !== "none"
    ))
      for (const [path, content] of composeProject(skeleton, versions))
        if (/^apps\/web\/tsconfig[^/]*\.json$/.test(path))
          expect(
            /"outDir"/.test(content) && !/"rootDir"/.test(content),
            `${skeletonId(skeleton)}: ${path}`
          ).toBe(false)
  })

  it("composes every skeleton deterministically", () => {
    for (const skeleton of everySkeleton()) {
      const once = composeProject(skeleton, versions)
      const twice = composeProject(skeleton, versions)
      expect([...once]).toEqual([...twice])
      expect(once.has("package.json")).toBe(true)
    }
  })
})

describe("tar", () => {
  it("round-trips the files under one folder", () => {
    const files = new Map([
      ["package.json", "{}\n"],
      ["src/deep/".padEnd(120, "x") + "/file.ts", "export {}\n"],
    ])
    const archive = tar(files, "skeleton")
    expect(archive.length % 512).toBe(0)
    const back = untar(archive)
    expect([...back.keys()].sort()).toEqual(
      [...files.keys()].map((name) => `skeleton/${name}`).sort()
    )
    expect(back.get("skeleton/package.json")).toBe("{}\n")
  })
})

describe("commands", () => {
  it("writes the one step for each runner", () => {
    const design = { ...DEFAULT_DESIGN_SYSTEM, base: "aria" } as const
    const alone = projectSteps(
      resolveChoices({ base: "aria", tooling: "oxlint", pointer: true }),
      design
    )
    const npm = commandLines(alone, "npm")
    expect(npm).toHaveLength(1)
    expect(npm[0]).toMatch(
      /^npx @kirana-style\/registry init --template @kirana\/vite-react--none--oxlint my-app --framework react --base aria --preset \S+ --pointer(?: --registry \S+)?$/
    )
    expect(npm[0]).not.toContain("--workspace")
    // A workspace: `init` goes on in the app and installs into the package.
    const workspace = projectSteps(
      resolveChoices({ monorepo: "vite-plus" }),
      DEFAULT_DESIGN_SYSTEM
    )
    const vp = commandLines(workspace, "vp")
    expect(vp).toHaveLength(1)
    expect(vp[0]).toMatch(
      /^vpx @kirana-style\/registry init --template @kirana\/vite-react--vite-plus--vite-plus my-app /
    )
    expect(vp[0]).toMatch(/ --workspace packages\/ui(?: |$)/)
    expect(commandLines(workspace, "pnpm")[0]).toMatch(/^pnpm dlx /)
    expect(commandLines(workspace, "bun")[0]).toMatch(/^bunx /)
    expect(commandLines(workspace, "yarn")[0]).toMatch(/^yarn dlx /)
  })

  it("creates the project in the folder asked for, or the one the command runs in", () => {
    const line = (directory?: string) =>
      commandLines(
        projectSteps(resolveChoices({ directory }), DEFAULT_DESIGN_SYSTEM),
        "npm"
      )[0]!
    expect(line()).toContain("--eslint my-app --framework")
    expect(line("shop-web")).toContain("--eslint shop-web --framework")
    expect(line(".")).toContain("--eslint . --framework")
    // A name a shell would not take as it stands is never written into the command.
    expect(line("my app; rm -rf ~")).toContain("--eslint my-app --framework")
    expect(line("  ")).toContain("--eslint my-app --framework")

    const here = agentPrompt(
      resolveChoices({ directory: ".", monorepo: "turbo" }),
      DEFAULT_DESIGN_SYSTEM,
      "npm"
    )
    expect(here).toContain("1. Work in this folder, which must be empty")
    expect(here).toContain("4. Read `AGENTS.md`")
    expect(here).toContain("from the app (`apps/web`;")
    expect(here).not.toMatch(/^\s*cd /m)
    expect(here).not.toContain("my-app")
    const named = agentPrompt(
      resolveChoices({ directory: "shop-web" }),
      DEFAULT_DESIGN_SYSTEM,
      "npm"
    )
    expect(named).toContain("   cd shop-web")
    expect(named).toContain("shop-web/AGENTS.md")
  })

  it("names the design's icons in the prompt, and carries them in the preset", () => {
    const design = { ...DEFAULT_DESIGN_SYSTEM, iconLibrary: "tabler" as const }
    const choices = resolveChoices({})
    const prompt = agentPrompt(choices, design, "npm")
    expect(prompt).toMatch(/^Set up Kirana UI for me: .+, its icons Tabler\.$/m)
    expect(prompt.split(/\s/)).toContain(encodePreset(design))
    expect(encodePreset(design)).not.toBe(encodePreset(DEFAULT_DESIGN_SYSTEM))
  })

  it("writes a prompt an agent can follow, in the runner's own commands", () => {
    const choices = resolveChoices({ framework: "vue", base: "reka" })
    const prompt = agentPrompt(choices, DEFAULT_DESIGN_SYSTEM, "pnpm")
    // What it sets up is named as the dialog names it.
    expect(prompt).toMatch(/^Set up Kirana UI for me: Vue on .+, with Reka UI /)
    // The one command is Get Code's, word for word.
    expect(prompt).toContain(
      commandLines(
        projectSteps(choices, {
          ...DEFAULT_DESIGN_SYSTEM,
          framework: "vue",
          base: "reka",
        }),
        "pnpm"
      )[0]
    )
    // Every command is the runner's: nothing left in npm's spelling.
    expect(prompt).toContain(
      "pnpm dlx skills add kirana-style/kirana-ui --skill kirana-ui --yes"
    )
    expect(prompt).toContain("pnpm exec kirana-style ui add card")
    expect(prompt).not.toMatch(/\bnpx\b/)
    // The project's own rules are the skeleton's `AGENTS.md`, which the agent reads.
    expect(prompt).toContain("my-app/AGENTS.md")
    // The headless library's skill, on its base alone.
    expect(prompt).not.toContain("kirana-ui-primitives")
    expect(
      agentPrompt(
        resolveChoices({ base: "kirana" }),
        DEFAULT_DESIGN_SYSTEM,
        "npm"
      )
    ).toContain(
      "npx skills add kirana-style/kirana-ui --skill kirana-ui-primitives --yes"
    )
    // Format first, then the rest in the guide's order.
    expect(prompt).toMatch(
      /`format`, then `styles`, `lint`, `typecheck` and `build`/
    )
    // On Vite+ in its monorepo: from the root, and the checks as one task.
    const onVitePlus = agentPrompt(
      resolveChoices({ monorepo: "vite-plus", tooling: "vite-plus" }),
      DEFAULT_DESIGN_SYSTEM,
      "vp"
    )
    expect(onVitePlus).toContain("vp -C apps/web exec kirana-style ui add card")
    expect(onVitePlus).toContain("`vpr prepush`")
    // The design is the choices' own: a page's preset on another framework would win over the
    // flags, since a preset's code carries its framework and base.
    const elsewhere = agentPrompt(
      choices,
      { ...DEFAULT_DESIGN_SYSTEM, framework: "react", base: "base" },
      "pnpm"
    )
    expect(elsewhere).toBe(prompt)
    expect(prompt).toContain(".agents/skills/kirana-ui/SKILL.md")
    // It stops where a step fails, and never touches a project it was not asked about.
    expect(prompt).toContain("stop and ask me before you change it")
    expect(prompt).toContain("Do not work around it")
    expect(prompt).not.toContain("\u2014")
    // In a workspace the component is added from the app; in Vite+'s, to the app from the root.
    const workspace = agentPrompt(
      resolveChoices({ monorepo: "turbo" }),
      DEFAULT_DESIGN_SYSTEM,
      "pnpm"
    )
    expect(workspace).toContain("my-app/apps/web")
    expect(workspace).toContain("packages/ui")
    expect(
      agentPrompt(
        resolveChoices({ monorepo: "vite-plus" }),
        DEFAULT_DESIGN_SYSTEM,
        "vp"
      )
    ).toContain("from the project's root (`my-app`")
    // Every choice of Get Code's is the prompt's too: where the app sits, what checks it, the
    // switches as the command's flags, and the base's own direction.
    expect(prompt).toContain(
      "as a single app, checked with ESLint + Prettier, its icons Lucide."
    )
    expect(onVitePlus).toContain(
      "in a Vite+ monorepo, checked with Vite+, its icons Lucide."
    )
    const switches = agentPrompt(
      resolveChoices({ tooling: "biome", pointer: true, rtl: true }),
      DEFAULT_DESIGN_SYSTEM,
      "npm"
    )
    expect(switches).toContain("--none--biome")
    expect(switches).toContain("--pointer --rtl")
    // Vite's React app is wrapped in the provider by `init --rtl`; Astro's page is not, so the
    // prompt gives the step.
    expect(switches).not.toContain("right to left")
    const onAstro = agentPrompt(
      resolveChoices({ template: "astro-react", rtl: true }),
      DEFAULT_DESIGN_SYSTEM,
      "npm"
    )
    expect(onAstro).toContain("Kirana Primitives' DirectionProvider")
    expect(prompt).not.toContain("right to left")
  })

  it("offers a CI workflow as an option of a project Vite+ checks", () => {
    const vitePlus = resolveChoices({ tooling: "vite-plus", ci: true })
    expect(vitePlus.ci).toBe(true)
    const [line] = commandLines(
      projectSteps(vitePlus, DEFAULT_DESIGN_SYSTEM),
      "npm"
    )
    expect(line).toContain("--none--vite-plus my-app --with ci --framework")
    // No other tooling's archive carries the workflow, so the choice does not stand there.
    const eslint = resolveChoices({ tooling: "eslint", ci: true })
    expect(eslint.ci).toBe(false)
    expect(
      commandLines(projectSteps(eslint, DEFAULT_DESIGN_SYSTEM), "npm")[0]
    ).not.toContain("--with")
    // The archive holds the file and its root package.json declares the option.
    for (const monorepo of ["none", "vite-plus"] as const) {
      const files = composeProject(
        { template: "vite-react", monorepo, tooling: "vite-plus" },
        versions
      )
      const workflow = files.get(".github/workflows/ci.yml")!
      expect(workflow).toContain("- run: vp run prepush")
      expect(workflow).toContain("group: ci-${{ github.ref }}")
      // Every action at a release's commit, the runner an image.
      for (const [, pin] of workflow.matchAll(/uses: \S+@(\S+)/g))
        expect(pin).toMatch(/^[0-9a-f]{40}$/)
      expect(workflow).not.toContain("-latest")
      const root = JSON.parse(files.get("package.json")!) as {
        "kirana-template": {
          options: Record<string, { title: string; files: string[] }>
        }
      }
      expect(root["kirana-template"].options).toEqual({
        ci: {
          title: "CI workflow",
          description: expect.any(String),
          files: [".github/workflows/ci.yml"],
        },
      })
    }
    const plain = composeProject(
      { template: "vite-react", monorepo: "none", tooling: "eslint" },
      versions
    )
    expect(plain.has(".github/workflows/ci.yml")).toBe(false)
    expect(plain.get("package.json")!).not.toContain('"options"')
  })

  it("offers the runners a skeleton can start with", () => {
    expect(runnersFor({ monorepo: "none", tooling: "eslint" })).toContain(
      "deno"
    )
    // A Turborepo's root names the running package manager, which Kirana cannot read under Deno.
    const turbo = runnersFor({ monorepo: "turbo", tooling: "biome" })
    expect(turbo).not.toContain("deno")
    expect(turbo).toEqual(["npm", "pnpm", "yarn", "bun", "vp"])
    expect(runnersFor({ monorepo: "vite-plus", tooling: "vite-plus" })).toEqual(
      ["vp"]
    )
    expect(runnersFor({ monorepo: "none", tooling: "vite-plus" })).toEqual([
      "vp",
    ])
  })

  it("offers every template of the catalog a skeleton", () => {
    for (const templates of Object.values(TEMPLATES))
      for (const template of templates)
        expect(
          everySkeleton().some((entry) => entry.template === template)
        ).toBe(true)
  })
})
