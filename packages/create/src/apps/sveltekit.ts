import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, svelteStarter } from "../starter.ts"

export const sveltekit: AppSkeleton = {
  template: "sveltekit",
  framework: "svelte",
  title: "Kirana on SvelteKit",
  source: "src",
  document: "src/app.html",
  output: "build",
  files: {
    ...svelteStarter("src"),
    "static/favicon.svg": FAVICON,
    "src/app.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on SvelteKit</title>
    %sveltekit.head%
  </head>
  <body>
    <div>%sveltekit.body%</div>
  </body>
</html>
`,
    // The static app.html's `<html>` and `<body>` given their classes as each page is rendered,
    // so they are in the HTML the server sends: `<html>` the design system's styles, as `init`
    // writes this hook where a project has none, and `<body>` the project's own theme.
    "src/hooks.server.ts": `import { props } from "@kirana-style/core"
import type { Handle } from "@sveltejs/kit/hooks"

import { htmlStyles } from "@/lib/kirana/document"
import { brand } from "./lib/brand"

/**
 * \`<html>\`'s classes from the design system's styles, and \`<body>\`'s from the project's own
 * theme (\`lib/brand.ts\`), which outranks the design's values on \`<html>\`: \`src/app.html\` is
 * static.
 */
export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("<html", \`<html class="\${props(htmlStyles).className ?? ""}"\`)
        .replace("<body", \`<body class="\${props(brand).className ?? ""}"\`),
  })
`,
    // Where SvelteKit imports Kirana's stylesheet: `init` imports the design system's reset and
    // the fonts here after it.
    "src/routes/+layout.svelte": `<script lang="ts">
  import "@kirana-style/core/stylesheet.css"

  let { children } = $props()
</script>

{@render children()}
`,
    "src/routes/+layout.ts": `// A static site: every page is rendered at build time. Drop it for a server.
export const prerender = true
`,
    "src/routes/+page.svelte": `<script lang="ts">
  import Home from "../components/Home.svelte"
</script>

<Home />
`,
  },
  dependencies: [],
  devDependencies: [
    "@sveltejs/adapter-static",
    "@sveltejs/kit",
    "@sveltejs/vite-plugin-svelte",
    "svelte",
    "svelte-check",
    "typescript",
    "vite",
  ],
  kirana: { devDependencies: ["@kirana-style/vite"] },
  scripts: {
    dev: "vite dev",
    build: "vite build",
    preview: "vite preview",
    prepare: "svelte-kit sync || echo ''",
  },
  // `svelte-kit sync` has run: at install (`prepare`) and by every build.
  typecheck: "svelte-check --tsconfig ./tsconfig.json",
  vite: {
    imports: [
      'import adapter from "@sveltejs/adapter-static"',
      'import { sveltekit } from "@sveltejs/kit/vite"',
    ],
    plugins: ["kirana()", "sveltekit({ adapter: adapter() })"],
    note: "Kirana before SvelteKit, so every component reaches Svelte already compiled. SvelteKit 3 takes its configuration here, and refuses a svelte.config.js.",
  },
  // SvelteKit 3's starter: it extends the `$app/tsconfig` that `svelte-kit sync` writes, and
  // maps no alias of its own (`$lib` became a package.json import), so `@/*` goes here.
  tsconfig: {
    extends: "$app/tsconfig",
    compilerOptions: {
      strict: true,
      allowImportingTsExtensions: true,
      // `types` replaces the starter's, so SvelteKit's own stay in it.
      types: ["$app/types", "@kirana-style/core/svelte"],
    },
    // The components too: Vite resolves a tsconfig alias only in a file the tsconfig compiles.
    include: ["src", "src/**/*.svelte", "*.ts"],
  },
  ignore: [".svelte-kit/", "build/"],
}
