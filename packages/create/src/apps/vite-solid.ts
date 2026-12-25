import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, solidStarter } from "../starter.ts"

export const viteSolid: AppSkeleton = {
  template: "vite-solid",
  framework: "solid",
  title: "Kirana on Vite + Solid",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...solidStarter("src", "solid-js/web"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on Vite + Solid</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "src/main.tsx": `import "@kirana-style/core/stylesheet.css"
import { props } from "@kirana-style/core"
import { render } from "solid-js/web"

import { App } from "./App"
import { brand } from "./lib/brand"

// The project's own theme (lib/brand.ts) on <body>, before the app renders into it.
document.body.className = props(brand).class ?? ""

render(() => <App />, document.getElementById("root")!)
`,
    "src/App.tsx": `import { Home } from "./components/home"

export function App() {
  return <Home />
}
`,
    "src/vite-env.d.ts": `/// <reference types="vite/client" />
`,
  },
  dependencies: ["solid-js"],
  devDependencies: ["typescript", "vite", "vite-plugin-solid"],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "tsc --noEmit",
  vite: {
    imports: ['import solid from "vite-plugin-solid"'],
    plugins: ["kirana()", "solid()"],
    note: "Kirana before Solid's plugin: `sx` compiles to `class`, as Solid's JSX spells it.",
  },
  tsconfig: {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "preserve",
      jsxImportSource: "solid-js",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["vite/client", "@kirana-style/core/solid"],
    },
    include: ["src", "*.ts"],
  },
}
