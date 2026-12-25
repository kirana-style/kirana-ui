import type { AppSkeleton } from "../app.ts"
import { FAVICON, HEAD, angularStarter } from "../starter.ts"

export const angularCli: AppSkeleton = {
  template: "angular-cli",
  framework: "angular",
  title: "Kirana on the Angular CLI",
  source: "src",
  document: "src/index.html",
  output: "dist/app/browser",
  files: {
    ...angularStarter("src"),
    "public/favicon.svg": FAVICON,
    "angular.json": `{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": { "analytics": false },
  "newProjectRoot": "projects",
  "projects": {
    "app": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@kirana-style/angular:application",
          "options": {
            "browser": "src/main.ts",
            "index": "src/index.html",
            "tsConfig": "tsconfig.app.json",
            "assets": [{ "glob": "**/*", "input": "public" }],
            "outputPath": "dist/app"
          },
          "configurations": {
            "production": { "outputHashing": "all" },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@kirana-style/angular:dev-server",
          "configurations": {
            "production": { "buildTarget": "app:build:production" },
            "development": { "buildTarget": "app:build:development" }
          },
          "defaultConfiguration": "development"
        }
      }
    }
  }
}
`,
    "src/index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD}
    <title>Kirana on the Angular CLI</title>
    <base href="/" />
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
`,
    // No stylesheet import: Kirana's builders list `.kirana/kirana.css` in angular.json's
    // `styles`, where `init` lists the design system's stylesheets and fonts after it.
    "src/main.ts": `import "./body"
import { bootstrapApplication } from "@angular/platform-browser"

import { App } from "./app/app"

bootstrapApplication(App)
`,
    // Beside the entry, as `init` writes `document.ts` for `<html>`: Kirana's builders compile
    // the modules the entry imports, not the entry, so a call to `props()` goes there.
    "src/body.ts": `import { props } from "@kirana-style/core"

import { brand } from "./lib/brand"

/** \`<body>\`'s classes from the project's own theme (\`lib/brand.ts\`), before the app boots. */
document.body.className = props(brand).className ?? ""
`,
    "src/app/app.ts": `import { Component } from "@angular/core"

import { Home } from "../components/home"

@Component({
  selector: "app-root",
  imports: [Home],
  template: \`<app-home />\`,
})
export class App {}
`,
    // No `outDir`: with one, TypeScript 6 takes the app's folder for `rootDir` and refuses a
    // workspace's `packages/ui` (TS6059); the checker emits nothing, the build has its own.
    "tsconfig.app.json": `{
  "extends": "./tsconfig.json",
  "compilerOptions": { "types": [] },
  "files": ["src/main.ts"],
  "include": ["src/**/*.d.ts"]
}
`,
  },
  dependencies: [
    "@angular/common",
    "@angular/compiler",
    "@angular/core",
    "@angular/platform-browser",
    "rxjs",
    "tslib",
  ],
  devDependencies: [
    "@angular/build",
    "@angular/cli",
    "@angular/compiler-cli",
    { name: "typescript", version: "~6.0.0" },
  ],
  kirana: { dependencies: ["@kirana-style/angular"] },
  scripts: { dev: "ng serve", build: "ng build" },
  typecheck: "tsc -p tsconfig.app.json --noEmit",
  tsconfig: {
    compileOnSave: false,
    compilerOptions: {
      strict: true,
      experimentalDecorators: true,
      moduleResolution: "bundler",
      isolatedModules: true,
      importHelpers: true,
      target: "ES2022",
      module: "preserve",
      skipLibCheck: true,
      // Not `allowImportingTsExtensions`, which needs `noEmit` (TS5096), while the build's
      // tsconfig extends this one and emits: `kirana.config.ts`'s import of the design system
      // ends in `.ts`, and `init` allows it with `rewriteRelativeImportExtensions`.
    },
    angularCompilerOptions: {
      strictInjectionParameters: true,
      strictInputAccessModifiers: true,
      strictTemplates: true,
    },
  },
  ignore: [".kirana/", ".angular/", "out-tsc/"],
}
