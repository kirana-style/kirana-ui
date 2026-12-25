import type { AppSkeleton } from "../app.ts"
import { TANSTACK_ROUTER, tanstackRouteTree } from "../app.ts"
import { FAVICON, reactStarter } from "../starter.ts"

/** The not-found page's words: the title's two halves, the second in the primary colour. */
const NOT_FOUND = {
  heading: ["Nothing", "here"],
  text: "This address leads to no page. It may have moved, or it was never written.",
  link: "Back to the start",
}

export const tanstackStart: AppSkeleton = {
  template: "tanstack-start",
  framework: "react",
  title: "Kirana on TanStack Start",
  source: "src",
  document: "src/routes/__root.tsx",
  output: "dist/client",
  files: {
    ...reactStarter("src"),
    "public/favicon.svg": FAVICON,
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
    // The guide's step 6: the cookie read on the server, so \`data-mode\` is in the HTML it sends.
    "src/lib/theme-mode.ts": `import { createIsomorphicFn } from "@tanstack/react-start"
import { getCookie } from "@tanstack/react-start/server"

import { MODE_COOKIE, isMode, readMode } from "./theme"
import type { Mode } from "./theme"

/** The saved colour mode: from the request on the server, from \`document.cookie\` in the browser. */
export const getMode = createIsomorphicFn()
  .server((): Mode => {
    const value = getCookie(MODE_COOKIE)
    return isMode(value) ? value : "system"
  })
  .client((): Mode => readMode(document.cookie))
`,
    "src/routes/__root.tsx": `import { props as styleProps } from "@kirana-style/core"
import kiranaCss from "@kirana-style/core/stylesheet.css?url"
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from "@tanstack/react-router"

import { home } from "../components/home.styles"
import { brand } from "../lib/brand"
import { getMode } from "../lib/theme-mode"

export const Route = createRootRoute({
  // The reader's colour mode from the cookie, before the document renders.
  beforeLoad: () => ({ mode: getMode() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kirana on TanStack Start" },
    ],
    links: [
      { rel: "stylesheet", href: kiranaCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
})

/** The page an address no route matches gets, in the starter's design. */
function NotFound() {
  return (
    <div sx={home.page}>
      <main sx={[home.frame, home.hero]}>
        <span sx={home.label}>404</span>
        <h1 sx={home.title} dir="auto">
          ${NOT_FOUND.heading[0]} <span sx={home.word}>${NOT_FOUND.heading[1]}</span>.
        </h1>
        <p sx={home.lede} dir="auto">
          ${NOT_FOUND.text}
        </p>
        {/* A component from a package does not read sx: it takes the style as props. */}
        <Link to="/" {...styleProps(home.secondary)}>
          ${NOT_FOUND.link}
        </Link>
      </main>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const { mode } = Route.useRouteContext()
  return (
    <html lang="en" data-mode={mode}>
      <head>
        <HeadContent />
      </head>
      {/* The project's own theme (lib/brand.ts), over the design's values on <html>. */}
      <body sx={brand}>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
`,
    "src/routes/index.tsx": `import { createFileRoute } from "@tanstack/react-router"

import { Home } from "../components/home"

export const Route = createFileRoute("/")({ component: Home })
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
