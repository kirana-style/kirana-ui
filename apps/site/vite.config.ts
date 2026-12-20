import { spawn } from "node:child_process"
import type { ChildProcess } from "node:child_process"
import {
  createReadStream,
  existsSync,
  readFileSync,
  readdirSync,
} from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import type { Plugin } from "vite-plus"
import { defineAppConfig } from "@workspace/vite-config"
import { designScript } from "@workspace/vite-config/preview"
import { shadcnStatic, siteStatic } from "@workspace/vite-config/site-output"

import { docsAddresses } from "../../scripts/sitemap"

const REGISTRY = fileURLToPath(new URL("../../registry/", import.meta.url))
const SITE = fileURLToPath(new URL(".", import.meta.url))

/**
 * The typeset builder's preview pages, `/preview/typeset/<item>` (`src/lib/typeset.ts`'s
 * `TYPESET_ITEMS`), which no link reaches. The React previews are their own app
 * (`apps/preview-react`), built into this site's static files.
 */
const TYPESET_PAGES = ["docs", "chat", "article", "changelog", "notes"].map(
  (item) => `/preview/typeset/${item}`
)

/** The previews' names: `import names from "virtual:preview-names"`. */
const PREVIEW_NAMES = "virtual:preview-names"
/** Each framework and base's blocks alone, for the blocks page: `virtual:block-names`. */
const BLOCK_NAMES = "virtual:block-names"

/** Each framework's examples, by the extension of its files, beside React's two bases. */
const EXAMPLES = {
  // ui-sdk on React, ported part by part: its previews map is a glob over these folders.
  "react/uisdk": ["react-uisdk", ".tsx"],
  // Kirana Primitives on React, ported part by part (P10).
  "react/kirana": ["react-kirana", ".tsx"],
  "vue/ark": ["vue-ark", ".vue"],
  "vue/reka": ["vue-reka", ".vue"],
  "vue/uisdk": ["vue-uisdk", ".vue"],
  "vue/kirana": ["vue-kirana", ".vue"],
  "svelte/ark": ["svelte-ark", ".svelte"],
  "svelte/bits": ["svelte-bits", ".svelte"],
  "svelte/uisdk": ["svelte-uisdk", ".svelte"],
  "svelte/kirana": ["svelte-kirana", ".svelte"],
  "solid/ark": ["solid-ark", ".tsx"],
  "solid/kirana": ["solid-kirana", ".tsx"],
  "solid/uisdk": ["solid-uisdk", ".tsx"],
  "angular/ng": ["angular-ng", ".ts"],
  "angular/kirana": ["angular-kirana", ".ts"],
  "angular/uisdk": ["angular-uisdk", ".ts"],
} as const

/**
 * `virtual:preview-names`: the items `/preview/<framework>/<base>/<item>` answers to, per
 * framework and base, read at build time: React's from each base's `previews.ts` (its keys), the
 * other frameworks' from their `examples`, `blocks` and `charts` folders, which their `previews.ts` maps whole. `/create`'s
 * explorer lists them; importing the maps themselves would put every item, and so its styles, into
 * the site's build.
 */
function previewNames(): Plugin {
  const files = {
    "react/base": `${REGISTRY}bases/react-base/previews.ts`,
    "react/aria": `${REGISTRY}bases/react-aria/previews.ts`,
  }
  return {
    name: "preview-names",
    resolveId(id) {
      if (id === PREVIEW_NAMES) return `\0${PREVIEW_NAMES}`
      if (id === BLOCK_NAMES) return `\0${BLOCK_NAMES}`
    },
    load(id) {
      if (id === `\0${BLOCK_NAMES}`) {
        const bases = {
          "react/base": ["react-base", ".tsx"],
          "react/aria": ["react-aria", ".tsx"],
          ...EXAMPLES,
        }
        return `export default ${JSON.stringify(
          Object.fromEntries(
            Object.entries(bases).map(([variant, [base, extension]]) => {
              // No watch on the folder: Vite reads a watched path as an import of the module,
              // and a folder does not resolve (the page answered 500 in development). A new
              // block or example shows after the dev server restarts.
              const blocks = `${REGISTRY}bases/${base}/blocks`
              return [
                variant,
                existsSync(blocks)
                  ? readdirSync(blocks)
                      .filter((block) =>
                        existsSync(`${blocks}/${block}/page${extension}`)
                      )
                      .sort()
                  : [],
              ]
            })
          )
        )}`
      }
      if (id !== `\0${PREVIEW_NAMES}`) return
      const react = Object.entries(files).map(([variant, file]) => {
        this.addWatchFile(file)
        const source = readFileSync(file, "utf8")
        return [
          variant,
          // A key is quoted when it is not an identifier (`"preview-02"`, but `preview`).
          [...source.matchAll(/^ {2}"?([\w-]+)"?:/gm)].map(([, name]) => name),
        ]
      })
      const others = Object.entries(EXAMPLES).map(
        ([variant, [bases, extension]]) => {
          const folder = `${REGISTRY}bases/${bases}/examples`
          const blocks = `${REGISTRY}bases/${bases}/blocks`
          const charts = `${REGISTRY}bases/${bases}/charts`
          return [
            variant,
            [
              ...readdirSync(folder)
                .filter((file) => file.endsWith(extension))
                .map((file) => file.slice(0, -extension.length)),
              ...(existsSync(blocks)
                ? readdirSync(blocks).filter((block) =>
                    existsSync(`${blocks}/${block}/page${extension}`)
                  )
                : []),
              ...(existsSync(charts)
                ? readdirSync(charts)
                    .filter((file) => file.endsWith(extension))
                    .map((file) => file.slice(0, -extension.length))
                : []),
            ].sort(),
          ]
        }
      )
      return `export default ${JSON.stringify(Object.fromEntries([...react, ...others]))}`
    },
  }
}

/**
 * `/r` in development. The registry's JSON is written into the build's static files (`r/` in
 * `siteStatic`, `vp run registry`), which the dev server does not serve, so the code panels and
 * the blocks' code read nothing there. This serves the same folder, and writes it first, without
 * the flattening check, when it is missing. It is what the last `vp run registry` wrote: a change
 * to the registry's sources shows in the code after `vp run registry` again. `/r/shadcn/` is read
 * from the `ui-shadcn` Worker's files (`shadcnStatic`), where the builder writes shadcn/ui's export.
 */
function registryInDev(): Plugin {
  const root = fileURLToPath(new URL("../../", import.meta.url))
  const folder = `${siteStatic}r/`
  let writing: Promise<void> | undefined
  const written = () =>
    (writing ??= existsSync(folder)
      ? Promise.resolve()
      : new Promise((done) => {
          spawn("bun", ["packages/builder/src/cli.ts", "--skip-check"], {
            cwd: root,
            stdio: "inherit",
          }).on("exit", () => done())
        }))
  return {
    name: "registry-in-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?")[0] ?? ""
        if (!path.startsWith("/r/")) return next()
        const from = path.startsWith("/r/shadcn/") ? shadcnStatic : siteStatic
        void written().then(() => {
          const file = join(from, decodeURIComponent(path.slice(1)))
          if (!file.startsWith(`${from}r/`) || !existsSync(file)) return next()
          response.setHeader("Content-Type", "application/json")
          createReadStream(file).pipe(response)
        })
      })
    },
  }
}

/** Each framework's preview app and the port its dev server takes (its `dev` script). */
const PREVIEW_PORTS = {
  react: 3007,
  vue: 3003,
  svelte: 3004,
  solid: 3005,
  angular: 3006,
  // Kirana Primitives' own demos, raw and styled three ways (`apps/preview-primitives`).
  primitives: 3008,
  // Solid on ui-sdk and on Kirana Primitives, on Solid 2 (`apps/preview-solid2`): `/preview/solid/uisdk/`
  // and `/preview/solid/kirana/` (`ROUTED`).
  solid2: 3009,
}

/**
 * A base served by another app than its framework's: its URLs go to that app, rewritten to the
 * app's own base path (`_redirects` serves the same page in the built site).
 */
const ROUTED: Record<string, keyof typeof PREVIEW_PORTS> = {
  "/preview/solid/uisdk/": "solid2",
  "/preview/solid/kirana/": "solid2",
}

/**
 * The previews in development: the site's dev server forwards `/preview/<framework>/` to that
 * preview app's, so the docs, `/create` and the home showcase frame them as the built site does.
 * The first request for a framework starts its dev server when none answers on its port (`vp run
 * dev` starts them all already), and the site's stops what it started. A server that does not
 * come up answers 502 rather than leaving the frame waiting: a closed port can hang a connection
 * instead of refusing it.
 */
function previewsInDev(): Plugin {
  const APPS = fileURLToPath(new URL("../", import.meta.url))
  const answers = (port: number) =>
    fetch(`http://localhost:${port}/`, { signal: AbortSignal.timeout(1000) })
      .then(() => true)
      .catch(() => false)
  const children: ChildProcess[] = []
  const ready = new Map<string, Promise<boolean>>()
  const start = async (framework: keyof typeof PREVIEW_PORTS) => {
    const port = PREVIEW_PORTS[framework]
    if (await answers(port)) return true
    // `--strictPort`: when another dev server is still taking the port, this one leaves it to it.
    const child = spawn("bun", ["run", "dev", "--strictPort"], {
      cwd: `${APPS}preview-${framework}`,
      stdio: ["ignore", "ignore", "inherit"],
    })
    children.push(child)
    for (let tries = 0; tries < 90; tries++) {
      if (await answers(port)) return true
      await new Promise((done) => setTimeout(done, 1000))
    }
    return false
  }
  return {
    name: "previews-in-dev",
    apply: "serve",
    config: () => ({
      server: {
        // The routed bases first: Vite takes the first rule a path matches.
        proxy: Object.fromEntries([
          ...Object.entries(ROUTED).map(([path, app]) => [
            path,
            {
              target: `http://localhost:${PREVIEW_PORTS[app]}`,
              ws: true,
              rewrite: (url: string) =>
                url.replace(
                  path,
                  path.replace(/^\/preview\/[a-z]+\//, `/preview/${app}/`)
                ),
            },
          ]),
          ...Object.entries(PREVIEW_PORTS).map(([framework, port]) => [
            `/preview/${framework}/`,
            { target: `http://localhost:${port}`, ws: true },
          ]),
        ]),
      },
    }),
    configureServer(server) {
      // Ahead of Vite's own middlewares, the proxy among them: it runs once the server answers.
      server.middlewares.use((request, response, next) => {
        const routed = Object.entries(ROUTED).find(([path]) =>
          request.url?.startsWith(path)
        )?.[1]
        const framework =
          routed ?? request.url?.match(/^\/preview\/([a-z0-9]+)\//)?.[1]
        if (!framework || !(framework in PREVIEW_PORTS)) return next()
        const key = framework as keyof typeof PREVIEW_PORTS
        let starting = ready.get(key)
        if (!starting) {
          starting = start(key)
          ready.set(key, starting)
        }
        void starting.then((up) => {
          if (up) return next()
          ready.delete(key)
          response.statusCode = 502
          response.end(
            `The ${framework} preview's dev server (apps/preview-${framework}, port ${PREVIEW_PORTS[key]}) did not start.`
          )
        })
      })
      server.httpServer?.once("close", () => {
        for (const child of children) child.kill()
      })
    },
  }
}

// The site deploys as the Cloudflare Worker `ui` (cloudflare.config.ts), its pages prerendered into
// the static files the Worker's assets serve: those reached from `/`, every docs page (below), and the
// typeset previews.
/**
 * Every docs page, from the documents the `content` task wrote before the build: a page per
 * framework and base is reached from `/` for React alone, the others from a menu or a table that
 * links them once the page runs. Each must be a file: drawn by the Worker instead, a page takes more
 * than the 10 ms of processing Cloudflare's free plan gives a request, and a few readers at once get
 * its error 1102. `scripts/sitemap.ts` fails the build when one is missing.
 */
const docsPages = () => {
  const documents = join(SITE, "src", "generated", "pages")
  return existsSync(documents) ? docsAddresses(documents) : []
}

/**
 * Whether a path is one of the docs' shared URLs (`/docs/components/button`): a page whose source
 * lists `variants`, which redirects to the reader's framework and base (`routes/docs.$.tsx`), so
 * the server answers it; a file the crawl wrote would be served in its place, the default
 * variant's page at the shared URL. Read from the sources, which exist before the content is
 * generated.
 */
function isSharedUrl(path: string) {
  const match = /^\/docs\/([\w-]+)\/([\w-]+)(?:\.html)?$/.exec(path)
  if (!match) return false
  const source = join(SITE, "content", "docs", match[1]!, `${match[2]}.md`)
  return existsSync(source) && /^variants:/m.test(readFileSync(source, "utf8"))
}

/** A docs page published per variant: `<section>/<framework>/<base>/<name>.json`. */
const VARIANT_DOCUMENT =
  /\/generated\/pages\/(.+)\/(?:react|vue|svelte|solid|angular)\/[\w-]+\/([\w-]+)\.json$/
const DOCS_GROUP = "virtual:docs-group:"

/**
 * A component's documents in one chunk, its variants together (`/docs/components/<framework>/
 * <base>/<item>`, the AI Elements' and the Forms guides' alike): a reader who changes framework or
 * base reads a document already loaded, and the Worker's static files hold one chunk per component
 * where they held one per variant, some 1,400 fewer. A docs page reached in the app loads about
 * 4 KB gzip more; one opened directly loads none of it, its document being in its HTML.
 *
 * Each variant's loader in `lib/documents.ts` (the glob's `() => import(…)`) imports its group, a
 * module re-exporting the group's documents, as `previewGroups` does for the React previews. A
 * Rolldown chunk group would do it in the config, but changes how every other chunk is split: the
 * home page loaded 42 files for 29, 8.7 KB gzip more.
 */
function docsGroups(): Plugin {
  /** Each group's documents, by the group's name. */
  const groups = new Map<string, string[]>()
  return {
    name: "docs-groups",
    apply: "build",
    enforce: "post",
    transform(code, id) {
      const file = id.split("?")[0]!.replaceAll("\\", "/")
      if (!file.endsWith("/src/lib/documents.ts")) return
      const folder = file.slice(0, file.lastIndexOf("/") + 1)
      const out = code.replace(
        /\(\)\s*=>\s*import\(\s*["']([^"']+\.json)["']\s*\)/g,
        (whole, relative: string) => {
          const target = join(folder, relative)
          const match = VARIANT_DOCUMENT.exec(target)
          if (!match) return whole
          const group = `${match[1]!.replaceAll("/", "-")}-${match[2]}`
          const documents = groups.get(group) ?? []
          if (!documents.includes(target)) documents.push(target)
          groups.set(group, documents)
          return `() => import(${JSON.stringify(DOCS_GROUP + group)}).then((m) => ({ default: m.d${documents.indexOf(target)} }))`
        }
      )
      return out === code ? undefined : { code: out, map: null }
    },
    resolveId(id) {
      return id.startsWith(DOCS_GROUP) ? `\0${id}` : undefined
    },
    load(id) {
      if (!id.startsWith(`\0${DOCS_GROUP}`)) return
      return (groups.get(id.slice(DOCS_GROUP.length + 1)) ?? [])
        .map(
          (file, index) =>
            `export { default as d${index} } from ${JSON.stringify(file)}`
        )
        .join("\n")
    },
  }
}

export default defineAppConfig({
  cloudflare: true,
  prerender: true,
  pages: [...TYPESET_PAGES, ...docsPages()],
  dynamic: isSharedUrl,
  // Each framework's preview app writes its own pages (`@workspace/vite-config/preview`).
  elsewhere: [
    "react",
    "vue",
    "svelte",
    "solid",
    "solid2",
    "angular",
    "primitives",
  ].map((framework) => `/preview/${framework}/`),
  plugins: [
    designScript(`${REGISTRY}core/design-script.ts`),
    previewNames(),
    docsGroups(),
    registryInDev(),
    previewsInDev(),
  ],
})
