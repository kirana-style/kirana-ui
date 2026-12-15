/** The versions a skeleton takes from this repository as it is (`scripts/own-versions.ts`). */
export type Versions = {
  /** Kirana's release: `@kirana-style/*`, `kirana-style` and the lint plugins. */
  kirana: string
  /** Vite+'s release, recorded in the templates' index too. */
  vitePlus: string
  /** What `vite` resolves to under Vite+: its core, at the version that names the Vite it bundles. */
  vite: string
  biome: string
  /** The releases Vite+ carries, which this repository's own checks pass on. */
  oxlint: string
  oxfmt: string
  /** The Node.js this repository's own checks run on. */
  node: string
  /** The CI workflow's actions, each `owner/repo@<commit> # <release>`. */
  checkout: string
  setupVp: string
}

/** Where a skeleton's files name one of `Versions`: `fillVersions` writes it there, last. */
const own = (name: keyof Versions) => `{own:${name}}`

/** A skeleton's file with the versions it has in common with this repository. */
export function fillVersions(content: string, versions: Versions): string {
  return content.replace(
    /\{own:(\w+)\}/g,
    (_, name: keyof Versions) => versions[name]
  )
}

/**
 * The packages a skeleton names and their ranges, looked up on 2026-12-15 (`npm view <name>
 * version`); what this repository has too comes from it as the skeletons are packed (`own`).
 * One table, so a bump is one line and every skeleton moves together.
 */
export const VERSIONS = {
  // Frameworks and their build.
  vite: "^8.4.4",
  react: "^19.3.1",
  "react-dom": "^19.3.1",
  "@types/react": "^19.3.4",
  "@types/react-dom": "^19.3.0",
  "@vitejs/plugin-react": "^6.3.1",
  "@tanstack/react-router": "^1.171.0",
  "@tanstack/react-start": "^1.170.1",
  "@tanstack/solid-router": "^1.170.44",
  "@tanstack/solid-start": "^1.170.1",
  "react-router": "^8.5.4",
  "@react-router/dev": "^8.5.4",
  "@react-router/node": "^8.5.4",
  "@react-router/serve": "^8.5.4",
  isbot: "^5.2.5",
  astro: "^7.5.1",
  "@astrojs/react": "^7.1.10",
  "@inertiajs/react": "^3.11.0",
  "laravel-vite-plugin": "^3.2.1",
  next: "^16.5.1",
  postcss: "^8.5.35",
  vue: "^3.5.47",
  nuxt: "^4.7.1",
  "@vitejs/plugin-vue": "^6.1.1",
  "vue-tsc": "^3.4.1",
  svelte: "^5.61.1",
  "@sveltejs/kit": "^3.5.3",
  "@sveltejs/adapter-static": "^4.0.1",
  "@sveltejs/vite-plugin-svelte": "^7.3.3",
  "svelte-check": "^4.8.1",
  "solid-js": "^1.9.21",
  "vite-plugin-solid": "^2.11.17",
  "@solidjs/meta": "^0.29.8",
  "@solidjs/router": "^1.0.3",
  "@solidjs/start": "^2.2.5",
  nitro: "^3.0.260903-beta",
  "@angular/common": "^22.3.3",
  "@angular/compiler": "^22.3.3",
  "@angular/core": "^22.3.3",
  "@angular/platform-browser": "^22.3.3",
  "@angular/platform-server": "^22.3.3",
  "@angular/router": "^22.3.3",
  "@angular/build": "^22.3.1",
  "@angular/cli": "^22.3.1",
  "@angular/compiler-cli": "^22.3.3",
  "@babel/core": "^8.1.7",
  "@analogjs/router": "^3.2.0",
  "@analogjs/platform": "^3.2.0",
  "@analogjs/vite-plugin-angular": "^3.2.0",
  rxjs: "~7.8.0",
  tslib: "^2.9.1",
  // TypeScript 6: typescript-eslint and Angular's compiler do not take 7 yet.
  typescript: "~6.0.0",
  "@types/node": "^26.6.12",
  // Tooling.
  eslint: "^10.17.0",
  "@eslint/js": "^10.0.1",
  globals: "^17.15.0",
  "typescript-eslint": "^8.76.0",
  "eslint-plugin-react-hooks": "^7.1.1",
  "eslint-plugin-react-refresh": "^0.5.8",
  "eslint-plugin-vue": "^10.13.0",
  "vue-eslint-parser": "^10.5.1",
  "eslint-plugin-svelte": "^3.24.1",
  "eslint-plugin-solid": "^0.20.1",
  "angular-eslint": "^22.8.0",
  prettier: "^3.10.3",
  "prettier-plugin-svelte": "^4.2.0",
  oxlint: `~${own("oxlint")}`,
  oxfmt: `~${own("oxfmt")}`,
  turbo: "^2.11.14",
  "vite-plus": own("vitePlus"),
} as const

export type Versioned = keyof typeof VERSIONS

/** What a Vite+ project's `vite` resolves to. */
export const VITE_PLUS_VITE = own("vite")

/**
 * Solid 2's packages, for the Solid 2 template (`vite-solid2`, which Solid on ui-sdk needs): its
 * `solid-js` cannot share Solid 1's entry above, so a skeleton names each as `{ name, version }`
 * (`solid2("solid-js")`). Looked up on 2026-11-20.
 */
export const SOLID_2 = {
  "solid-js": "^2.0.5",
  "@solidjs/web": "^2.0.5",
  "@solidjs/vite-plugin": "^3.0.1",
} as const

export const solid2 = (name: keyof typeof SOLID_2) => ({
  name,
  version: SOLID_2[name],
})

/**
 * What a Turborepo's root writes for `packageManager`, which turbo needs: `kirana-style ui init
 * --template` fills it with the package manager running it, at its version.
 */
export const PACKAGE_MANAGER = "{packageManager}"

/**
 * `.node-version` of a project Vite+ runs, which `vp` and a CI's `setup-vp` read. Without it `vp`
 * takes the newest Node.js it knows.
 */
export const NODE_VERSION = own("node")

/** Biome's schema is per release, so the package is pinned to the schema `biome.json` names. */
export const BIOME_VERSION = own("biome")
export const BIOME_SCHEMA = `https://biomejs.dev/schemas/${BIOME_VERSION}/schema.json`

/** The actions of a template's CI workflow. */
export const ACTIONS = { checkout: own("checkout"), setupVp: own("setupVp") }
