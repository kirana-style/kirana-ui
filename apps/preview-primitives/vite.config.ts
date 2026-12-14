import kirana from "@kirana-style/vite"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { previewFonts, previewOutDir } from "@workspace/vite-config/preview"
import { defineConfig, lazyPlugins } from "vite-plus"
import type { Plugin } from "vite-plus"

import { nameParts } from "./src/parts.ts"

/**
 * The primitives' previews: each `@kirana-ui/react` component drawn raw, and styled three ways
 * from one piece of markup (CSS Modules, Tailwind, Kirana), on one page the docs frame
 * (`/preview/primitives/?demo=dialog&style=tailwind`). A style's stylesheet loads only with that
 * style, so the raw one is the browser's own. Built into the `ui` Worker's static files.
 */
/**
 * Names each part on its element (`data-part="Dialog.Trigger"`), from the demo's own markup: the
 * anatomy view draws its lines to them, and a reader's inspector shows which element is which.
 */
function partNames(): Plugin {
  return {
    name: "demo-part-names",
    enforce: "pre",
    transform(code, id) {
      // The file itself, not a view of it: `?raw` is its text, which the anatomy view reads.
      if (id.includes("?") || !/\/src\/demos\/[^/]+\/demo\.tsx$/.test(id))
        return undefined
      // The library's parts only, each tag as the markup writes it: across lines, closing
      // itself, or with type arguments (`<Tour.Popup<Step> …>`).
      return nameParts(code)
    },
  }
}

export default defineConfig({
  base: "/preview/primitives/",
  build: { outDir: previewOutDir("primitives"), emptyOutDir: true },
  plugins: lazyPlugins(() => [
    partNames(),
    kirana(),
    react(),
    tailwindcss(),
    // Geist and JetBrains Mono from the site's own assets, not a copy of them.
    previewFonts(),
  ]),
})
