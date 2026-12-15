import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, angularStarter } from "../starter.ts"

export const analogAngular: AppSkeleton = {
  template: "analog-angular",
  framework: "angular",
  title: "Kirana on Analog",
  source: "src",
  document: "index.html",
  output: "dist",
  files: {
    ...angularStarter("src"),
    "public/favicon.svg": FAVICON,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on Analog</title>
    <base href="/" />
  </head>
  <body>
    <app-root></app-root>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    "src/main.ts": `import "@kirana-style/core/stylesheet.css"
import { bootstrapApplication } from "@angular/platform-browser"
import { provideFileRouter } from "@analogjs/router"

import { App } from "./app/app"

bootstrapApplication(App, { providers: [provideFileRouter()] })
`,
    "src/vite-env.d.ts": `/// <reference types="vite/client" />
`,
    "src/app/app.ts": `import { Component } from "@angular/core"
import { RouterOutlet } from "@angular/router"

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: \`<router-outlet />\`,
})
export class App {}
`,
    "src/app/pages/index.page.ts": `import { Component } from "@angular/core"

import { Home } from "../../components/home"

@Component({
  selector: "app-index",
  imports: [Home],
  template: \`<app-home />\`,
})
export default class IndexPage {}
`,
    // No `outDir`: with one, TypeScript 6 takes the app's folder for `rootDir` and refuses a
    // workspace's `packages/ui` (TS6059); the checker emits nothing, the build has its own.
    "tsconfig.app.json": `{
  "extends": "./tsconfig.json",
  "compilerOptions": { "types": [] },
  "files": ["src/main.ts"],
  "include": ["src/**/*.d.ts", "src/app/pages/**/*.page.ts"]
}
`,
  },
  dependencies: [
    "@analogjs/router",
    "@angular/common",
    "@angular/compiler",
    "@angular/core",
    "@angular/platform-browser",
    "@angular/platform-server",
    "@angular/router",
    "rxjs",
    "tslib",
  ],
  devDependencies: [
    "@analogjs/platform",
    "@analogjs/vite-plugin-angular",
    "@angular/build",
    "@angular/compiler-cli",
    "@babel/core",
    { name: "typescript", version: "~6.0.0" },
    "vite",
  ],
  kirana: { dependencies: ["@kirana-style/angular"] },
  scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
  typecheck: "tsc -p tsconfig.app.json --noEmit",
  vite: {
    imports: [
      'import analog from "@analogjs/platform"',
      'import angular from "@analogjs/vite-plugin-angular"',
      'import linker from "@angular/compiler-cli/linker/babel"',
      'import { transformAsync } from "@babel/core"',
      'import { kiranaAngular } from "@kirana-style/angular/vite"',
    ],
    code: `
/**
 * Angular's linker on an installed package that ships partial declarations
 * outside the Angular Package Format's \`fesm2022\` folder, as
 * \`@ui-sdk/angular\` does. Analog's build links only files under a
 * \`fesm20…\` path, so such a package's components would ask for Angular's
 * runtime compiler, which a production build leaves out; in development,
 * Vite's dependency optimizer links every package already.
 */
function linkPartialDeclarations() {
  return {
    name: "link-partial-declarations",
    apply: "build" as const,
    transform: {
      filter: { id: /[\\\\/]node_modules[\\\\/].*\\.m?js(?:\\?|$)/ },
      async handler(code: string, id: string) {
        if (/fesm20/.test(id) || !code.includes("\\u0275\\u0275ngDeclare")) {
          return null
        }
        const linked = await transformAsync(code, {
          filename: id.split("?")[0],
          configFile: false,
          babelrc: false,
          plugins: [linker],
        })
        return linked?.code ? { code: linked.code, map: null } : null
      },
    },
  }
}
`,
    plugins: [
      "analog({ ssr: false })",
      "angular()",
      "linkPartialDeclarations()",
      "kiranaAngular()",
    ],
    options: [
      'build: { target: ["es2022"] }',
      'resolve: { mainFields: ["module"], tsconfigPaths: true }',
    ],
    note: "Kirana after Analog: Angular compiles each file from disk, and Kirana compiles what it emitted.",
  },
  tsconfig: {
    compileOnSave: false,
    compilerOptions: {
      ignoreDeprecations: "6.0",
      strict: true,
      experimentalDecorators: true,
      moduleResolution: "bundler",
      isolatedModules: true,
      importHelpers: true,
      target: "ES2022",
      module: "ES2022",
      lib: ["ES2022", "dom"],
      useDefineForClassFields: false,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
    },
    angularCompilerOptions: {
      strictInjectionParameters: true,
      strictInputAccessModifiers: true,
      strictTemplates: true,
    },
  },
  ignore: [".kirana/", "out-tsc/"],
}
