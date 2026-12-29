import { defineConfig } from "@kirana-style/core/config"
import { registryConfig } from "@workspace/registry/core/kirana.ts"

export default defineConfig({
  // The registry's components on the site's pages and previews: its states that never meet, and
  // its one vocabulary per base.
  conditions: registryConfig.conditions,
  // The registry's reset, the docs' code colours (`base`, the docs engine's `highlight.css`) and
  // `typeset.css` (the typeset builder and its previews) sit below every Kirana rule, in
  // development and production alike.
  layers: { before: ["reset", "base", "typeset"] },
  // The docs frame, installed as source from the Kirana Docs registry (`src/components/docs`,
  // `kirana-style.lock.json`) with `scripts/frame.ts`, which writes what `@kirana` answers here:
  // this repository's own components and design system, not a second copy of them.
  ui: {
    framework: "react",
    base: "base",
    iconLibrary: "hugeicons",
    registries: {
      "@kirana": "./node_modules/.frame/{name}.json",
      "@kirana-docs": "https://docs.kirana-style.workers.dev/r/{name}.json",
    },
  },
})
