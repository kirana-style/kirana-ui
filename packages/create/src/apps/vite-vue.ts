import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, vueStarter } from "../starter.ts"

export const viteVue: AppSkeleton = {
  template: "vite-vue",
  framework: "vue",
  title: "Kirana on Vite + Vue",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...vueStarter("src"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on Vite + Vue</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    "src/main.ts": `import "@kirana-style/core/stylesheet.css"
import { props } from "@kirana-style/core"
import { createApp } from "vue"

import App from "./App.vue"
import { brand } from "./lib/brand"

// The project's own theme (lib/brand.ts) on <body>, before the app mounts in it.
document.body.className = props(brand).className ?? ""

createApp(App).mount("#app")
`,
    "src/App.vue": `<script setup lang="ts">
import Home from "./components/Home.vue"
</script>

<template>
  <Home />
</template>
`,
    "src/vite-env.d.ts": `/// <reference types="vite/client" />
`,
  },
  dependencies: ["vue"],
  devDependencies: ["@vitejs/plugin-vue", "typescript", "vite", "vue-tsc"],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "vue-tsc --noEmit",
  vite: {
    imports: ['import vue from "@vitejs/plugin-vue"'],
    plugins: ["kirana()", "vue()"],
    note: "Kirana before Vue's plugin, so each component's script reaches it as source.",
  },
  tsconfig: {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/vue", "vite/client"],
    },
    include: ["src/**/*.ts", "src/**/*.vue", "*.ts"],
  },
}
