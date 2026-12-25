import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, svelteStarter } from "../starter.ts"

export const viteSvelte: AppSkeleton = {
  template: "vite-svelte",
  framework: "svelte",
  title: "Kirana on Vite + Svelte",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...svelteStarter("src"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on Vite + Svelte</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    "src/main.ts": `import "@kirana-style/core/stylesheet.css"
import { props } from "@kirana-style/core"
import { mount } from "svelte"

import App from "./App.svelte"
import { brand } from "./lib/brand"

// The project's own theme (lib/brand.ts) on <body>, before the app mounts in it.
document.body.className = props(brand).className ?? ""

mount(App, { target: document.getElementById("app")! })
`,
    "src/App.svelte": `<script lang="ts">
  import Home from "./components/Home.svelte"
</script>

<Home />
`,
    "src/vite-env.d.ts": `/// <reference types="vite/client" />
`,
    "svelte.config.js": `import { vitePreprocess } from "@sveltejs/vite-plugin-svelte"

export default { preprocess: vitePreprocess() }
`,
  },
  dependencies: ["svelte"],
  devDependencies: [
    "@sveltejs/vite-plugin-svelte",
    "svelte-check",
    "typescript",
    "vite",
  ],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "svelte-check --tsconfig ./tsconfig.json",
  vite: {
    imports: ['import { svelte } from "@sveltejs/vite-plugin-svelte"'],
    plugins: ["kirana()", "svelte()"],
    note: "Kirana before Svelte, so Svelte compiles the rewritten component.",
  },
  tsconfig: {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      verbatimModuleSyntax: true,
      allowImportingTsExtensions: true,
      types: ["@kirana-style/core/svelte", "vite/client"],
    },
    include: ["src/**/*.ts", "src/**/*.svelte", "*.ts"],
  },
}
