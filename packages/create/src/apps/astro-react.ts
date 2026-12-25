import type { AppSkeleton } from "../app.ts"
import { FAVICON, reactStarter } from "../starter.ts"

export const astroReact: AppSkeleton = {
  template: "astro-react",
  framework: "react",
  title: "Kirana on Astro with React",
  source: "src",
  document: "src/layouts/Layout.astro",
  output: "dist",
  files: {
    ...reactStarter("src"),
    "public/favicon.svg": FAVICON,
    "astro.config.mjs": `import react from "@astrojs/react"
import kirana from "@kirana-style/astro"
import { defineConfig } from "astro/config"

// Kirana ahead of React, so an island reaches React's compiler with \`sx\` already a class.
export default defineConfig({ integrations: [kirana(), react()] })
`,
    "src/layouts/Layout.astro": `---
import "@kirana-style/core/stylesheet.css"

import { brand } from "../lib/brand"
import { MODE_SCRIPT } from "../lib/theme"

/** The layout every page renders in: the root document, which \`kirana-style ui init\` sets up. */
const { title } = Astro.props
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <!-- Before the first paint: the saved colour mode on <html>. -->
    <script is:inline set:html={MODE_SCRIPT} />
    <title>{title}</title>
  </head>
  <!-- The project's own theme (lib/brand.ts), over the design's values on <html>. -->
  <body sx={brand}>
    <slot />
  </body>
</html>
`,
    "src/pages/index.astro": `---
import { Home } from "../components/home.tsx"
import Layout from "../layouts/Layout.astro"
---

<Layout title="Kirana on Astro with React">
  <!-- A React island: rendered on the server, hydrated on load for the colour-mode switch. -->
  <Home client:load />
</Layout>
`,
  },
  dependencies: ["@astrojs/react", "astro", "react", "react-dom"],
  devDependencies: ["@types/react", "@types/react-dom", "typescript"],
  kirana: { devDependencies: ["@kirana-style/astro"] },
  scripts: {
    dev: "astro dev",
    build: "astro build",
    preview: "astro preview",
  },
  // `astro check` reads `.astro` files too, through its language server; `tsc` the islands.
  typecheck: "tsc --noEmit",
  tsconfig: {
    extends: "astro/tsconfigs/strict",
    compilerOptions: {
      jsx: "react-jsx",
      jsxImportSource: "react",
      noEmit: true,
      types: ["@kirana-style/core/react"],
    },
    include: [".astro/types.d.ts", "src"],
    exclude: ["dist"],
  },
  ignore: [".astro/"],
}
