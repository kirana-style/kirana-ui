import { createRequire, registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"

import { transformAsync } from "@babel/core"
import linkPartialDeclarations from "@angular/compiler-cli/linker/babel"
import { kiranaAngular } from "@kirana-style/angular/vite"
import {
  browserAliases,
  browserDeps,
  browserTest,
} from "@workspace/vite-config/browser"
import {
  previewChunks,
  previewFonts,
  previewOutDir,
  previewPages,
} from "@workspace/vite-config/preview"
import { defineConfig, lazyPlugins } from "vite-plus"
import type { Plugin } from "vite-plus"
import { playwright } from "vite-plus/test/browser-playwright"

/**
 * Analog's plugin, loaded with this app's `typescript`. Analog imports `typescript` without
 * declaring it, so Bun's isolated install hands it the workspace's TypeScript 7, which has no
 * JavaScript API; Angular's compiler needs 6. Once this app's plugins load, `typescript` is this
 * app's own (6), for every importer.
 */
async function analog() {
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
  return angular
}

/** Angular's linker on an installed file's partial declarations (`ɵɵngDeclare…`), if it has any. */
async function link(code: string, id: string) {
  if (!code.includes("\u0275\u0275ngDeclare")) return
  const linked = await transformAsync(code, {
    filename: id.split("?")[0],
    configFile: false,
    babelrc: false,
    compact: false,
    sourceMaps: false,
    plugins: [linkPartialDeclarations],
  })
  return linked?.code ? { code: linked.code, map: null } : undefined
}

/**
 * The linker, in a build, on an installed package that ships partial declarations outside the
 * Angular Package Format's `fesm2022` folder, such as `@ui-sdk/angular`'s `dist/*.js`. Analog's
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
      handler: (code, id) => (/fesm20/.test(id) ? undefined : link(code, id)),
    },
  }
}

/**
 * The linker, under Vitest, on every dependency Vite optimizes: Analog links them in development
 * and leaves them in a test to Angular's runtime compiler, which the app does without.
 */
function linkTestedPackages() {
  return process.env.VITEST
    ? {
        rolldownOptions: {
          plugins: [
            {
              name: "link-partial-declarations",
              transform: {
                filter: { id: /\.m?js$/ },
                handler: link,
              },
            },
          ],
        },
      }
    : {}
}

/**
 * Under Vitest, Angular's whole program compiled before the browser opens a page. In browser mode
 * Analog puts its first compile off until a page asks for a file, and that compile holds the
 * process from start to end (half a minute on a fast machine, close to a minute on CI's runners).
 * Every page opened by then waits on it to connect, and gives up after 60 seconds, which Vitest
 * does not let a project change for the page. Asked for here, as the server starts, one file of
 * the program (the tests' setup) runs that compile before Vitest has a server to open pages on.
 * It asks after every other plugin has set the server up (`order: "post"`): a module transformed
 * before Kirana's plugin has would get a stylesheet that never updates.
 */
function compileBeforePages(): Plugin {
  return {
    name: "compile-before-pages",
    apply: "serve",
    configureServer: {
      order: "post",
      async handler(server) {
        if (process.env.VITEST) await server.warmupRequest("/test/setup.ts")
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
  resolve: {
    mainFields: ["module"],
    // The code block demos' text imports `@/components/…`, which the tests' dependency scan reads.
    alias: browserAliases(
      fileURLToPath(import.meta.resolve("@workspace/vite-config/browser-stub"))
    ),
  },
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
    // Under the browser tests, every file they can load.
    ...browserDeps([
      "test/**/*.ts",
      "../../registry/bases/angular-{ng,kirana,uisdk}/examples/*.ts",
    ]),
    ...linkTestedPackages(),
  },
  plugins: lazyPlugins(async () => [
    (await analog())({
      tsconfig: process.env.VITEST ? "tsconfig.test.json" : "tsconfig.app.json",
      // Under Vitest Analog's default is Angular's runtime compiler: the tests compile their
      // components ahead of time, as the app does.
      jit: false,
    }),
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
    compileBeforePages(),
  ]),
  // The items in a real browser (`test/`), compiled as this app compiles them: `vp run browser`.
  test: browserTest(playwright, {
    name: "browser-angular",
    setupFiles: ["test/setup.ts"],
  }),
})
