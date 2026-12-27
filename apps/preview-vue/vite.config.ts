import { fileURLToPath } from "node:url"

import kirana from "@kirana-style/vite"
import vue from "@vitejs/plugin-vue"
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
 * TanStack Form's `useFormId` with the two names it reads from Vue imported by name. The module
 * imports Vue's namespace and assigns it to a variable to read `useId` off it, which keeps every
 * one of Vue's exports in the frame each preview loads (12 KB gzip, with `vue-demi`'s, below). A
 * module that no longer reads so fails the build, so a release that changes it is looked at.
 */
function formIdNamed(): Plugin {
  const file = /@tanstack[\\/+]vue-form.*[\\/]useFormId\.js$/
  const replacements: [string, string][] = [
    [
      'import * as Vue from "vue";',
      'import { getCurrentInstance, useId } from "vue";',
    ],
    ["const vueUseId = Vue;", "const vueUseId = { useId };"],
    ["Vue.getCurrentInstance()", "getCurrentInstance()"],
  ]
  return {
    name: "kirana-ui:tanstack-vue-form-id",
    apply: "build",
    transform(code, id) {
      if (!file.test(id)) return
      return replacements.reduce((text, [from, to]) => {
        if (!text.includes(from))
          throw new Error(`${id}: no \`${from}\` to import by name`)
        return text.replace(from, to)
      }, code)
    },
  }
}

/**
 * The Vue preview: the registry's `vue-ark`, `vue-reka`, `vue-uisdk` and `vue-kirana` items on their own page, compiled by Kirana's adapter
 * ahead of Vue's plugin so `:sx` in templates reaches Vue as `class`. Built into the `ui` Worker's
 * static files with a page per item and the showcase (`@workspace/vite-config/preview`).
 */
export default defineConfig({
  base: "/preview/vue/",
  build: {
    outDir: previewOutDir("vue"),
    emptyOutDir: true,
    // A chunk per component, not per item: the Worker's 20,000 static files.
    rolldownOptions: previewChunks(),
  },
  plugins: lazyPlugins(() => [
    kirana(),
    vue(),
    formIdNamed(),
    // The fonts from the site's own assets, not a copy per app.
    previewFonts(),
    previewPages({
      framework: "vue",
      base: "ark",
      extension: ".vue",
      extra: ["charts"],
    }),
    previewPages({ framework: "vue", base: "reka", extension: ".vue" }),
    previewPages({ framework: "vue", base: "uisdk", extension: ".vue" }),
    previewPages({
      framework: "vue",
      base: "kirana",
      extension: ".vue",
      extra: ["showcase"],
    }),
  ]),
  // The code block demos' text imports `@/components/…`, which the tests' dependency scan reads.
  // `vue-demi` as Vue 3's own exports (`src/vue-demi.ts`), so Vue's unused ones stay out of the frame.
  resolve: {
    alias: [
      ...browserAliases(
        fileURLToPath(
          import.meta.resolve("@workspace/vite-config/browser-stub")
        )
      ),
      {
        find: /^vue-demi$/,
        replacement: fileURLToPath(new URL("src/vue-demi.ts", import.meta.url)),
      },
    ],
  },
  // Every example the tests can load.
  optimizeDeps: browserDeps([
    "test/**/*.{ts,vue}",
    "../../registry/bases/vue-{ark,reka,uisdk,kirana}/examples/*.vue",
  ]),
  // The items in a real browser (`test/`), compiled as this app compiles them: `vp run browser`.
  test: browserTest(playwright, {
    name: "browser-vue",
    setupFiles: ["test/setup.ts"],
  }),
})
