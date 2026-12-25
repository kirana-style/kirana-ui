import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, solidStarter } from "../starter.ts"
import { solid2 } from "../versions.ts"

/**
 * Vite + Solid 2, from Kirana's `vite-solid2` example: Solid 2's JSX is its DOM runtime's
 * (`jsxImportSource: "@solidjs/web"`), from which Kirana's compiler knows Solid and compiles `sx`
 * to `class`, and `@kirana-style/core/solid` types `sx` there. The template Solid on ui-sdk needs.
 */
export const viteSolid2: AppSkeleton = {
  template: "vite-solid2",
  framework: "solid",
  title: "Kirana on Vite + Solid 2",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...solidStarter("src", "@solidjs/web"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on Vite + Solid 2</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "src/main.tsx": `import "@kirana-style/core/stylesheet.css"
import { props } from "@kirana-style/core"
import { render } from "@solidjs/web"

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
  dependencies: [solid2("solid-js"), solid2("@solidjs/web")],
  devDependencies: ["typescript", "vite", solid2("@solidjs/vite-plugin")],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "tsc --noEmit",
  vite: {
    imports: ['import solid from "@solidjs/vite-plugin"'],
    plugins: ["kirana()", "solid()"],
    note: "Kirana before Solid's plugin: `sx` compiles to `class`, as Solid's JSX spells it.",
  },
  tsconfig: {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "preserve",
      // In this file, not one it extends: Kirana reads it here to know Solid 2's JSX.
      jsxImportSource: "@solidjs/web",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["vite/client", "@kirana-style/core/solid"],
    },
    include: ["src", "*.ts"],
  },
}
