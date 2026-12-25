import type { AppSkeleton } from "../app.ts"
import { FAVICON, reactStarter } from "../starter.ts"

export const nextTurbopack: AppSkeleton = {
  template: "next-turbopack",
  framework: "react",
  title: "Kirana on Next.js",
  source: ".",
  document: "app/layout.tsx",
  output: ".next/static",
  files: {
    ...reactStarter(".", { client: true }),
    "next.config.mjs": `import { withKirana } from "@kirana-style/next"

// Next.js on Turbopack, its default bundler: the loader compiles modules, and @kirana-style/postcss
// writes the stylesheet at \`@kirana;\` in app/globals.css.
export default withKirana({})
`,
    "postcss.config.mjs": `// Turbopack runs loaders, not plugins: the stylesheet is compiled here, into \`@kirana;\`.
export default { plugins: { "@kirana-style/postcss": {} } }
`,
    "app/globals.css": `/* Kirana's stylesheet, compiled from the project by @kirana-style/postcss. */
@kirana;
`,
    "app/layout.tsx": `import type { Metadata } from "next"

import { brand } from "../lib/brand"
import { MODE_SCRIPT } from "../lib/theme"
import "./globals.css"

export const metadata: Metadata = { title: "Kirana on Next.js" }

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The script below writes the saved colour mode on <html> before React reads it.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      {/* The project's own theme (lib/brand.ts), over the design's values on <html>. */}
      <body sx={brand}>{children}</body>
    </html>
  )
}
`,
    // Next.js serves \`app/icon.svg\` as the site's icon, with its \`<link>\`.
    "app/icon.svg": FAVICON,
    "app/page.tsx": `import { Home } from "../components/home"

export default function Page() {
  return <Home />
}
`,
    "next-env.d.ts": `/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
`,
  },
  dependencies: ["next", "react", "react-dom"],
  devDependencies: [
    "@types/node",
    "@types/react",
    "@types/react-dom",
    "postcss",
    "typescript",
  ],
  kirana: { devDependencies: ["@kirana-style/next", "@kirana-style/postcss"] },
  scripts: { dev: "next dev", build: "next build", start: "next start" },
  typecheck: "tsc --noEmit",
  // Next.js's own compiler options, as `next` writes them on a first run.
  tsconfig: {
    compilerOptions: {
      target: "ES2017",
      lib: ["dom", "dom.iterable", "esnext"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "preserve",
      incremental: true,
      allowImportingTsExtensions: true,
      plugins: [{ name: "next" }],
      types: ["@kirana-style/core/react"],
    },
    include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    exclude: ["node_modules"],
  },
  ignore: [".next/", "next-env.d.ts"],
}
