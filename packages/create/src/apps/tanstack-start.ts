import type { AppSkeleton } from "../app.ts"
import {
  NOT_FOUND,
  TANSTACK_ROUTER,
  WELCOME,
  tanstackRouteTree,
} from "../app.ts"

export const tanstackStart: AppSkeleton = {
  template: "tanstack-start",
  framework: "react",
  title: "Kirana on TanStack Start",
  source: "src",
  document: "src/routes/__root.tsx",
  output: "dist/client",
  files: {
    "src/routeTree.gen.ts": tanstackRouteTree("react"),
    "src/router.tsx": `import { createRouter } from "@tanstack/react-router"

import { routeTree } from "./routeTree.gen"

export function getRouter() {
  return createRouter({ routeTree })
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
`,
    "src/routes/__root.tsx": `import { css } from "@kirana-style/core"
import kiranaCss from "@kirana-style/core/stylesheet.css?url"
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"

const styles = {
  notFound: css({
    display: "grid",
    placeItems: "center",
    minHeight: "100svh",
    textAlign: "center",
  }),
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kirana on TanStack Start" },
    ],
    links: [{ rel: "stylesheet", href: kiranaCss }],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <main sx={styles.notFound}>
      <div>
        <h1>${NOT_FOUND.heading}</h1>
        <p>${NOT_FOUND.text}</p>
        <Link to="/">${NOT_FOUND.link}</Link>
      </div>
    </main>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
`,
    "src/routes/index.tsx": `import { css } from "@kirana-style/core"
import { createFileRoute } from "@tanstack/react-router"

const styles = {
  main: css({
    display: "grid",
    placeItems: "center",
    minHeight: "100svh",
    textAlign: "center",
  }),
  command: css({ fontFamily: "monospace" }),
}

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  return (
    <main sx={styles.main}>
      <div>
        <h1>${WELCOME.heading}</h1>
        <p>${WELCOME.text}</p>
        <code sx={styles.command}>${WELCOME.command}</code>
      </div>
    </main>
  )
}
`,
  },
  dependencies: [
    "@tanstack/react-router",
    "@tanstack/react-start",
    "react",
    "react-dom",
  ],
  devDependencies: [
    "@types/react",
    "@types/react-dom",
    "@vitejs/plugin-react",
    "typescript",
    "vite",
  ],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite dev", build: "vite build", preview: "vite preview" },
  // `routeTree.gen.ts` comes with the skeleton; `dev` and `build` write it again.
  typecheck: "tsc --noEmit",
  vite: {
    imports: [
      'import { tanstackStart } from "@tanstack/react-start/plugin/vite"',
      'import react from "@vitejs/plugin-react"',
    ],
    plugins: ["kirana()", TANSTACK_ROUTER, "react()"],
    note: "Kirana ahead of the framework plugins, so routes reach them compiled.",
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
  ignore: [".tanstack/", ".nitro/", ".output/"],
  generated: ["src/routeTree.gen.ts"],
}
