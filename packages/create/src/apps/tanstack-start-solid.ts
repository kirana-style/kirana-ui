import type { AppSkeleton } from "../app.ts"
import { TANSTACK_ROUTER_OPTIONS, tanstackRouteTree } from "../app.ts"
import { FAVICON, solidStarter } from "../starter.ts"

/** The not-found page's words: the title's two halves, the second in the primary colour. */
const NOT_FOUND = {
  heading: ["Nothing", "here"],
  text: "This address leads to no page. It may have moved, or it was never written.",
  link: "Back to the start",
}

export const tanstackStartSolid: AppSkeleton = {
  template: "tanstack-start-solid",
  framework: "solid",
  title: "Kirana on TanStack Start with Solid",
  source: "src",
  document: "src/routes/__root.tsx",
  output: "dist/client",
  files: {
    ...solidStarter("src"),
    "public/favicon.svg": FAVICON,
    "src/routeTree.gen.ts": tanstackRouteTree("solid"),
    "src/router.tsx": `import { createRouter } from "@tanstack/solid-router"

import { routeTree } from "./routeTree.gen"

export function getRouter() {
  return createRouter({ routeTree })
}

declare module "@tanstack/solid-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
`,
    "src/routes/__root.tsx": `import kiranaCss from "@kirana-style/core/stylesheet.css?url"
import { HeadContent, Scripts, createRootRoute } from "@tanstack/solid-router"
import type { JSX } from "solid-js"
import { HydrationScript } from "solid-js/web"

import { home } from "../components/home.styles"
import { brand } from "../lib/brand"
import { MODE_SCRIPT } from "../lib/theme"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kirana on TanStack Start with Solid" },
    ],
    links: [
      { rel: "stylesheet", href: kiranaCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootDocument,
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
        <a sx={home.secondary} href="/">
          ${NOT_FOUND.link}
        </a>
      </main>
    </div>
  )
}

function RootDocument(props: { children: JSX.Element }) {
  return (
    <html lang="en">
      <head>
        <HydrationScript />
        {/* Before the first paint: the saved colour mode on <html>. A constant of this project,
            not a reader's input. */}
        {/* eslint-disable-next-line solid/no-innerhtml */}
        <script innerHTML={MODE_SCRIPT} />
      </head>
      {/* The project's own theme (lib/brand.ts), over the design's values on <html>. */}
      <body sx={brand}>
        <HeadContent />
        {props.children}
        <Scripts />
      </body>
    </html>
  )
}
`,
    "src/routes/index.tsx": `import { createFileRoute } from "@tanstack/solid-router"

import { Home } from "../components/home"

export const Route = createFileRoute("/")({ component: Home })
`,
  },
  dependencies: ["@tanstack/solid-router", "@tanstack/solid-start", "solid-js"],
  devDependencies: ["typescript", "vite", "vite-plugin-solid"],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: { dev: "vite dev", build: "vite build", preview: "vite preview" },
  // `routeTree.gen.ts` comes with the skeleton; `dev` and `build` write it again.
  typecheck: "tsc --noEmit",
  vite: {
    imports: [
      'import { tanstackStart } from "@tanstack/solid-start/plugin/vite"',
      'import viteSolid from "vite-plugin-solid"',
    ],
    plugins: [
      "kirana()",
      `tanstackStart({ prerender: { enabled: true, failOnError: true }, router: ${TANSTACK_ROUTER_OPTIONS} })`,
      "viteSolid({ ssr: true })",
    ],
    note: "Kirana ahead of the framework plugins, so routes reach Solid's compiler with `sx` already a class; the build prerenders `/` into dist/client.",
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
  ignore: [".tanstack/", ".nitro/", ".output/"],
  generated: ["src/routeTree.gen.ts"],
}
