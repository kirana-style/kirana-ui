import type { AppSkeleton } from "../app.ts"
import { FAVICON, MODE_SCRIPT, vueStarter } from "../starter.ts"

export const nuxt: AppSkeleton = {
  template: "nuxt",
  framework: "vue",
  title: "Kirana on Nuxt",
  // Nuxt maps `@/*` and `~/*` to `app/` itself, in the tsconfigs `nuxt prepare` writes.
  source: null,
  // Nuxt renders `<html>` from the `<Html>` app.vue renders, where `init` sets the design
  // system's attributes and `:sx`; and `<body>` from its `<Body>`, which takes the project's theme.
  document: "app/app.vue",
  output: ".output/public",
  files: {
    ...vueStarter("app"),
    "public/favicon.svg": FAVICON,
    "nuxt.config.ts": `import kirana from "@kirana-style/vite"

export default defineNuxtConfig({
  css: ["@kirana-style/core/stylesheet.css"],
  app: {
    head: {
      link: [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
      // Before the first paint: the saved colour mode on <html> (app/lib/theme.ts).
      script: [{ innerHTML: ${JSON.stringify(MODE_SCRIPT)}, tagPosition: "head" }],
    },
  },
  // Components are auto-imported from their .vue files alone: an installed component's folder
  // also has an index.ts, which would give Nuxt the same name twice.
  components: [{ path: "~/components", extensions: ["vue"] }],
  vite: { plugins: [kirana()] },
})
`,
    "app/app.vue": `<script setup lang="ts">
import Home from "./components/Home.vue"
import { brand } from "./lib/brand"
</script>

<template>
  <Html lang="en" />
  <!-- The project's own theme (lib/brand.ts), over the design's values on <html>. -->
  <Body :sx="brand" />
  <Home />
</template>
`,
  },
  dependencies: ["nuxt", "vue"],
  devDependencies: ["typescript", "vue-tsc"],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: {
    dev: "nuxt dev",
    build: "nuxt build",
    generate: "nuxt generate",
    preview: "nuxt preview",
    postinstall: "nuxt prepare",
  },
  typecheck: "nuxt typecheck",
  // Nuxt 4's starter: it references what `nuxt prepare` writes in `.nuxt`.
  tsconfig: {
    files: [],
    references: [
      { path: "./.nuxt/tsconfig.app.json" },
      { path: "./.nuxt/tsconfig.server.json" },
      { path: "./.nuxt/tsconfig.shared.json" },
      { path: "./.nuxt/tsconfig.node.json" },
    ],
  },
  ignore: [".nuxt/", ".output/", ".data/"],
}
