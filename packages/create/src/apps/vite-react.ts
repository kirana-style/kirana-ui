import type { AppSkeleton } from "../app.ts"
import { FAVICON, MODE_SCRIPT, reactStarter } from "../starter.ts"

const main = `import { Home } from "./components/home"

export function App() {
  return <Home />
}
`

export const viteReact: AppSkeleton = {
  template: "vite-react",
  framework: "react",
  title: "Kirana on Vite + React",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...reactStarter("src"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <!-- Before the first paint: the saved colour mode on <html> (src/lib/theme.ts). -->
    <script>
      ${MODE_SCRIPT}
    </script>
    <title>Kirana on Vite + React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "src/main.tsx": `import "@kirana-style/core/stylesheet.css"
import { props } from "@kirana-style/core"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { App } from "./App"
import { brand } from "./lib/brand"

// The project's own theme (lib/brand.ts) on <body>, before the app renders into it.
document.body.className = props(brand).className ?? ""

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
`,
    "src/App.tsx": main,
  },
  dependencies: ["react", "react-dom"],
  devDependencies: [
    "@types/react",
    "@types/react-dom",
    "@vitejs/plugin-react",
    "typescript",
    "vite",
  ],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "tsc --noEmit",
  vite: {
    imports: ['import react from "@vitejs/plugin-react"'],
    plugins: ["kirana()", "react()"],
    note: "Kirana before React's plugin, so components reach it as source.",
  },
  tsconfig: {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      types: ["vite/client", "@kirana-style/core/react"],
    },
    include: ["src", "*.ts"],
  },
}
