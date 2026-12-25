import type { AppSkeleton } from "../app.ts"
import { FAVICON, reactStarter } from "../starter.ts"

export const reactRouter: AppSkeleton = {
  template: "react-router",
  framework: "react",
  title: "Kirana on React Router",
  source: "app",
  document: "app/root.tsx",
  output: "build/client",
  files: {
    ...reactStarter("app"),
    "public/favicon.svg": FAVICON,
    "app/root.tsx": `import "@kirana-style/core/stylesheet.css"
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router"

import { brand } from "./lib/brand"
import { MODE_SCRIPT } from "./lib/theme"

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The script below writes the saved colour mode on <html> before React reads it.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <title>Kirana on React Router</title>
        <Meta />
        <Links />
      </head>
      {/* The project's own theme (lib/brand.ts), over the design's values on <html>. */}
      <body sx={brand}>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}
`,
    "app/routes.ts": `import { index } from "@react-router/dev/routes"
import type { RouteConfig } from "@react-router/dev/routes"

export default [index("routes/home.tsx")] satisfies RouteConfig
`,
    "app/routes/home.tsx": `import { Home } from "../components/home"

export default function HomeRoute() {
  return <Home />
}
`,
    "react-router.config.ts": `import type { Config } from "@react-router/dev/config"

// Single-page mode: the build is static files. Set \`ssr: true\` for a server.
export default { ssr: false } satisfies Config
`,
  },
  dependencies: [
    "@react-router/node",
    // What the `start` script runs, once `ssr: true` gives the build a server.
    "@react-router/serve",
    "isbot",
    "react",
    "react-dom",
    "react-router",
  ],
  devDependencies: [
    "@react-router/dev",
    "@types/react",
    "@types/react-dom",
    "typescript",
    "vite",
  ],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: {
    dev: "react-router dev",
    build: "react-router build",
    start: "react-router-serve ./build/server/index.js",
  },
  // `.react-router/types` is written by the first `dev` or `build` (`react-router typegen`).
  typecheck: "react-router typegen && tsc --noEmit",
  vite: {
    imports: ['import { reactRouter } from "@react-router/dev/vite"'],
    plugins: ["kirana()", "reactRouter()"],
    note: "Kirana before React Router, so routes and the root reach it as source.",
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
      rootDirs: [".", "./.react-router/types"],
      types: ["@kirana-style/core/react", "vite/client"],
    },
    include: ["app", "*.ts", ".react-router/types/**/*"],
  },
  ignore: ["build/", ".react-router/"],
}
