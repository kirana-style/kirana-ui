import { createRequire, registerHooks } from "node:module"
import { pathToFileURL } from "node:url"

import { transformAsync } from "@babel/core"
import linkPartialDeclarations from "@angular/compiler-cli/linker/babel"
import { kiranaAngular } from "@kirana-style/angular/vite"
import {
  previewChunks,
  previewFonts,
  previewOutDir,
  previewPages,
} from "@workspace/vite-config/preview"
import { defineConfig } from "vite-plus"
import type { Plugin } from "vite-plus"

/**
 * Analog's plugin imports `typescript` without declaring it, so Bun's isolated install hands it the
 * workspace's TypeScript 7, which has no JavaScript API; Angular's compiler needs 6. This build's
 * `typescript` is this app's own (6), for every importer, before Analog loads.
 */
const typescript = pathToFileURL(
  createRequire(import.meta.url).resolve("typescript")
).href
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === "typescript"
      ? { url: typescript, format: "commonjs", shortCircuit: true }
      : next(specifier, context),
})
const { default: angular } = await import("@analogjs/vite-plugin-angular")

/**
 * Angular's linker on an installed package that ships partial declarations (`ɵɵngDeclare…`) outside
 * the Angular Package Format's `fesm2022` folder, such as `@ui-sdk/angular`'s `dist/*.js`. Analog's
 * build links only files under a `fesm20…` path, and its development server links every
 * dependency it optimizes, so such a package works in development and, built, asks for Angular's
 * runtime compiler, which a production bundle lacks ("JIT compiler unavailable"); its declarations
 * also hold Angular's whole core as a namespace, which the first load then carries.
 */
function linkPackages(): Plugin {
  return {
    name: "link-partial-declarations",
    apply: "build",
    transform: {
      filter: { id: /[\\/]node_modules[\\/].*\.m?js(?:\?|$)/ },
      async handler(code, id) {
        if (/fesm20/.test(id) || !code.includes("\u0275\u0275ngDeclare")) return
        const linked = await transformAsync(code, {
          filename: id.split("?")[0],
          configFile: false,
          babelrc: false,
          compact: false,
          sourceMaps: false,
          plugins: [linkPartialDeclarations],
        })
        return linked?.code ? { code: linked.code, map: null } : undefined
      },
    },
  }
}

/**
 * The Angular preview: the registry's Angular items (NG Primitives', Kirana Primitives' and
 * ui-sdk's) on their own page. Analog's plugin
 * compiles Angular from its own program on disk (`tsconfig.app.json`, which takes the registry's
 * Angular files in), and Kirana's runs after it on what Angular emitted (`kiranaAngular`). Built
 * into the `ui` Worker's static files with a page per item and the showcase
 * (`@workspace/vite-config/preview`). The build script runs Angular's compiler first (`ngc
 * --noEmit`): on a type error Analog leaves the file to Angular's runtime compiler, which a
 * production bundle lacks, so the page would fail in the browser with the build passing.
 */
export default defineConfig({
  base: "/preview/angular/",
  build: {
    outDir: previewOutDir("angular"),
    emptyOutDir: true,
    target: ["es2022"],
    // A chunk per component, not per item: the Worker's 20,000 static files.
    rolldownOptions: previewChunks(),
  },
  resolve: { mainFields: ["module"] },
  // The examples load lazily, one per page: scanned up front, their dependencies are bundled before
  // the first page asks for one, rather than found then, when Vite re-bundles and the lazy import
  // fails until the page reloads.
  optimizeDeps: {
    entries: [
      "index.html",
      "../../registry/bases/angular-ng/**/*.ts",
      "../../registry/bases/angular-kirana/**/*.ts",
      "../../registry/bases/angular-uisdk/**/*.ts",
    ],
  },
  plugins: [
    angular({ tsconfig: "tsconfig.app.json" }),
    linkPackages(),
    kiranaAngular(),
    // The fonts from the site's own assets, not a copy per app.
    previewFonts(),
    previewPages({
      framework: "angular",
      base: "ng",
      extension: ".ts",
      extra: ["showcase", "charts"],
    }),
    previewPages({ framework: "angular", base: "kirana", extension: ".ts" }),
    previewPages({ framework: "angular", base: "uisdk", extension: ".ts" }),
  ],
})
