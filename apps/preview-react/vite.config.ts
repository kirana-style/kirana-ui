import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"

import kirana from "@kirana-style/vite"
import type * as Server from "./src/server"
import react from "@vitejs/plugin-react"
import { browserDeps, browserTest } from "@workspace/vite-config/browser"
import {
  designScript,
  previewFonts,
  previewGroups,
  previewOutDir,
} from "@workspace/vite-config/preview"
import { defineConfig, lazyPlugins } from "vite-plus"
import { playwright } from "vite-plus/test/browser-playwright"

const OUT = previewOutDir("react")
const SERVER = fileURLToPath(new URL("dist/server/", import.meta.url))
/**
 * The rewrites for the pages left out because another base's page is the same, one
 * `_redirects` rule a line, which the `build` task adds to the site's (`scripts/redirects.ts`).
 */
const REWRITES = fileURLToPath(new URL("dist/rewrites", import.meta.url))
const SCRIPT = fileURLToPath(
  new URL("../../registry/core/preview-script.ts", import.meta.url)
)

/**
 * Every item's page, `<base>/<item>.html`, which Cloudflare serves at `/preview/react/<base>/<item>`
 * without running the Worker: the server build renders each into the built `index.html`, which is
 * then removed (a name no base has is the site's 404). A page byte for byte the same as an earlier
 * base's for the item (a chart, a typography demo: an item drawing no part a base differs in) is
 * not written: a rewrite serves that base's page at its URL, and the Worker's 20,000 static files
 * hold some 700 fewer. The page reads its base and item from the URL, which a rewrite keeps.
 */
async function prerender() {
  const server = (await import(
    pathToFileURL(`${SERVER}server.js`).href
  )) as typeof Server
  const template = readFileSync(`${OUT}index.html`, "utf8")
  /** Each item's pages written, by their content's hash: the base that wrote each. */
  const written = new Map<string, Map<string, string>>()
  const rewrites: string[] = []
  for (const [base, item] of await server.previewPages()) {
    const page = await server.renderPage(template, base, item)
    const hash = createHash("sha256").update(page).digest("hex")
    const pages = written.get(item) ?? new Map<string, string>()
    written.set(item, pages)
    const same = pages.get(hash)
    if (same) {
      rewrites.push(
        `/preview/react/${base}/${item} /preview/react/${same}/${item} 200`
      )
      continue
    }
    pages.set(hash, base)
    mkdirSync(`${OUT}${base}`, { recursive: true })
    writeFileSync(`${OUT}${base}/${item}.html`, page)
  }
  rmSync(`${OUT}index.html`)
  writeFileSync(REWRITES, rewrites.map((rule) => `${rule}\n`).join(""))
}

/**
 * The React preview: the registry's React items, on every base, each on its own page, as the
 * other frameworks' previews are, apart from the site so its pages do not carry every item's styles.
 * Unlike theirs, each page is prerendered: the client build, then a server build
 * (`src/server.tsx`) that renders every item into the client's `index.html`. The client loads the
 * item before hydrating, so the prerendered item stays on screen. Built into the `ui` Worker's
 * static files (`@workspace/vite-config/preview`).
 */
export default defineConfig({
  base: "/preview/react/",
  build: {
    outDir: OUT,
    emptyOutDir: true,
    // No source maps, as every app: the Worker serves at most 20,000 static files per version.
    // Kirana's browser floor, as the site's (`@workspace/vite-config`): an older target would
    // rewrite `light-dark()` in plain stylesheets.
    cssTarget: ["chrome123", "safari17.5", "firefox120"],
  },
  environments: {
    ssr: {
      build: {
        outDir: SERVER,
        emptyOutDir: true,
        rollupOptions: { input: "src/server.tsx" },
      },
    },
  },
  // Every dependency in the server build: the workspace installs each package's own, so the
  // registry's (Base UI, Sonner…) are not reachable from this app's folder at prerender.
  ssr: { noExternal: true },
  builder: {
    async buildApp(builder) {
      await builder.build(builder.environments.client)
      await builder.build(builder.environments.ssr)
      await prerender()
    },
  },
  plugins: lazyPlugins(() => [
    designScript(SCRIPT),
    kirana(),
    react(),
    // An item's chunk is its group's, in the builds (`previewGroups`).
    previewGroups(),
    // The fonts from the site's own assets, not a copy per app.
    previewFonts(),
  ]),
  optimizeDeps: browserDeps([
    "test/**/*.{ts,tsx}",
    "src/**/*.tsx",
    "../../registry/bases/react-{base,aria,uisdk,kirana}/**/*.tsx",
  ]),
  // The items in a real browser (`test/`), compiled as this app compiles them: `vp run browser`.
  test: browserTest(playwright, {
    name: "browser-react",
    setupFiles: ["test/setup.ts"],
  }),
})
