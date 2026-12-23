// @ts-check
/**
 * The Vite setup every app in this repo shares: TanStack Start, React, the
 * TanStack devtools, and Kirana compiled by `@kirana-style/vite`.
 *
 * Plain ESM rather than TypeScript, so Vite's config loader can import it from
 * the workspace without transpiling a dependency.
 */
import { existsSync } from "node:fs"
import { cloudflare } from "@cloudflare/vite-plugin"
import kirana from "@kirana-style/vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { lazyPlugins } from "vite-plus"

/**
 * Hugeicons' package entry, for every bundler but webpack, is one module holding every icon, and a
 * build puts a module in one chunk: each icon any page or lazy chunk imports would land in the
 * chunk every page loads, the Hugeicons shapes `registry/icons/hugeicons.ts` loads only for a
 * design that draws them included. Its other entry, which it gives webpack, re-exports one module
 * per icon, which the build splits like any other module; the build takes that one. The dev server
 * keeps the single module, which its dependency optimizer bundles once.
 * @returns {import("vite").Plugin}
 */
function hugeiconsPerIcon() {
  return {
    name: "kirana-ui:hugeicons-per-icon",
    apply: "build",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (source !== "@hugeicons/core-free-icons") return null
      const resolved = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      })
      if (!resolved) return null
      const perIcon = resolved.id.replace(/\/index\.js$/, "/index.barrel.js")
      return perIcon !== resolved.id && existsSync(perIcon)
        ? { ...resolved, id: perIcon }
        : resolved
    },
  }
}

/**
 * @param {{ cloudflare?: boolean, prerender?: boolean, pages?: string[], elsewhere?: string[], dynamic?: (path: string) => boolean, plugins?: import("vite").PluginOption[] }} [options]
 *   `cloudflare`: the app deploys as a Cloudflare Worker (its `cloudflare.config.ts`); `vite dev`, `vite build` and `vite preview` then run the server half
 *   inside workerd, the runtime production uses, so a Node-only API fails locally rather than after
 *   deploying. `prerender`: `vite build` renders every page it can reach from `/` into the static
 *   files, which are served without running the server; `pages` adds paths no link reaches, and
 *   `elsewhere` names the path prefixes another build writes into the same static files (a
 *   preview app's), which the crawl leaves alone, as it leaves the `.md` and `.txt` files the app
 *   writes itself. `dynamic` names the paths the server answers on each request (a redirect that
 *   depends on the reader), which the crawl does not write: written, the file would be served in
 *   the server's place.
 *   `plugins`: the app's own, ahead of Kirana's.
 * @returns {import("vite").UserConfigFnObject}
 */
export function defineAppConfig(options = {}) {
  return defineConfig(() => ({
    resolve: { tsconfigPaths: true },
    // Vite DevTools (the build's chunks and duplicated packages, the plugins' transforms, the
    // task graph and its cache misses), only when asked for: `KIRANA_UI_DEVTOOLS=1 vp dev` or
    // `… vp build`. Never in CI or a deploy, whose static files and budgets it would change.
    devtools: process.env.KIRANA_UI_DEVTOOLS === "1",
    // With it, the dev stylesheet's source map too: the browser's Styles pane then names the file and
    // line of the key behind each rule. Over 3 MB for the registry, sent again with every change.
    dev: { sourcemap: { css: process.env.KIRANA_UI_DEVTOOLS === "1" } },
    // `vp run` reads every package's config to find its tasks; `lazyPlugins` leaves the plugins
    // (and the native engine the Kirana plugin opens) out of that read and in for every build,
    // dev server and test.
    plugins: lazyPlugins(() => [
      // First: it takes over the "ssr" environment before TanStack Start configures it.
      ...(options.cloudflare
        ? [cloudflare({ viteEnvironment: { name: "ssr" } })]
        : []),
      // Console piping is off: it sends client logs to the terminal and server
      // logs back to the browser console, so one `console.error` echoes between
      // the two and multiplies until the tab is closed. Everything else the
      // devtools do is kept.
      devtools({ consolePiping: { enabled: false } }),
      hugeiconsPerIcon(),
      ...(options.plugins ?? []),
      // Ahead of the framework plugins, so modules reach them already compiled.
      // Layers, targets and diagnostics come from each app's kirana.config.ts.
      kirana(),
      tanstackStart({
        router: { quoteStyle: "double", semicolons: false },
        pages: (options.pages ?? []).map((path) => ({ path })),
        ...(options.prerender
          ? {
              prerender: {
                enabled: true,
                crawlLinks: true,
                failOnError: true,
                // A static file the app writes itself (a docs page's markdown twin, `llms.txt`)
                // is copied as it is: crawled, its text would be read for links, the relative
                // links in its code samples included.
                filter: (/** @type {{ path: string }} */ { path }) =>
                  !/\.(md|txt)$/.test(path.split(/[?#]/)[0] ?? path) &&
                  !(options.elsewhere ?? []).some((prefix) =>
                    path.startsWith(prefix)
                  ) &&
                  !options.dynamic?.(path.split(/[?#]/)[0] ?? path),
                // `docs.html`, not `docs/index.html`: Cloudflare serves the first at `/docs` and
                // redirects `/docs` to `/docs/` for the second.
                autoSubfolderIndex: false,
              },
            }
          : {}),
      }),
      viteReact(),
    ]),
    build: {
      cssMinify: true,
      minify: true,
      // No source maps beside the bundles: each is a static file, and the Worker serves 20,000 at
      // most. The code is open source; build with one to read a trace.
      sourcemap: false,
      // Kirana's browser floor (Chrome 123, Safari 17.5, Firefox 120), the first versions with
      // `light-dark()`. Vite's default target is older, so its CSS minifier would rewrite
      // `light-dark()` in plain stylesheets into `--lightningcss-light/dark` switches that nothing
      // sets, and every colour written there would vanish in production only.
      cssTarget: ["chrome123", "safari17.5", "firefox120"],
      // An SVG imported with `?url` (a product's logo) stays a file: an
      // `<img>` fetches it once, cached for every page, where inlined it would be text in a chunk
      // every page parses whether it draws the logo or not. Other assets under 4 KB inline.
      assetsInlineLimit: (file) => (file.endsWith(".svg") ? false : undefined),
    },
  }))
}
