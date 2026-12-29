/**
 * The cards a link to the site shows where it is shared (`og:image`), one a section: the section's
 * words on a pane in front of a field, as the site's own pages draw theirs. Drawn by the Chrome that
 * is installed here and kept in the repository (`apps/site/public/share/<name>.jpg`), so neither a
 * build nor CI needs a browser; run again when the words or the look change.
 *
 *   bun scripts/share-cards.ts [<name> …]
 *
 * The fields are the site's (`apps/site/src/design/kit/bloom.ts`), written out, since its styles exist only once an app is
 * built.
 */
import { mkdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

import { chromium } from "playwright"

import type { ShareCard } from "../apps/site/src/lib/page-head"

const ROOT = join(import.meta.dirname, "..")
const OUT = join(ROOT, "apps/site/public/share")
const SIZE = { width: 1200, height: 630 }

/** A colourway: its ground, and its five shapes, as `mesh` in `kit/bloom.ts` lays them out. */
const FIELDS = {
  ember: [
    "oklch(0.74 0.16 45)",
    "oklch(0.9 0.09 70)",
    "oklch(0.68 0.21 32)",
    "oklch(0.83 0.13 55)",
    "oklch(0.7 0.12 235)",
    "oklch(0.95 0.04 80 / 0.7)",
  ],
  azure: [
    "oklch(0.5 0.2 262)",
    "oklch(0.72 0.16 240)",
    "oklch(0.38 0.2 268)",
    "oklch(0.86 0.08 225)",
    "oklch(0.6 0.2 255)",
    "oklch(0.95 0.03 230 / 0.6)",
  ],
  orchid: [
    "oklch(0.8 0.14 345)",
    "oklch(0.9 0.07 340)",
    "oklch(0.62 0.22 335)",
    "oklch(0.5 0.2 300)",
    "oklch(0.86 0.1 10)",
    "oklch(0.42 0.16 320 / 0.55)",
  ],
  iris: [
    "oklch(0.74 0.11 276)",
    "oklch(0.88 0.07 300)",
    "oklch(0.64 0.16 270)",
    "oklch(0.9 0.06 215)",
    "oklch(0.92 0.06 45)",
    "oklch(0.97 0.02 280 / 0.65)",
  ],
  citrus: [
    "oklch(0.9 0.1 95)",
    "oklch(0.72 0.16 245)",
    "oklch(0.88 0.15 95)",
    "oklch(0.97 0.02 100)",
    "oklch(0.8 0.12 230)",
    "oklch(0.85 0.14 80 / 0.7)",
  ],
  lagoon: [
    "oklch(0.7 0.11 190)",
    "oklch(0.86 0.1 150)",
    "oklch(0.55 0.13 215)",
    "oklch(0.9 0.08 100)",
    "oklch(0.66 0.14 175)",
    "oklch(0.96 0.03 180 / 0.6)",
  ],
  garnet: [
    "oklch(0.45 0.16 20)",
    "oklch(0.7 0.2 40)",
    "oklch(0.35 0.14 350)",
    "oklch(0.8 0.13 70)",
    "oklch(0.5 0.18 300)",
    "oklch(0.86 0.1 30 / 0.5)",
  ],
} as const

/** Each card: its field, its words with their second thought, and where it leads. */
const CARDS: Record<
  ShareCard,
  { field: keyof typeof FIELDS; words: string; more: string; path: string }
> = {
  home: {
    field: "ember",
    words: "A design system your agent builds with,",
    more: "and drives.",
    path: "",
  },
  docs: {
    field: "iris",
    words: "Set it up,",
    more: "and make it yours.",
    path: "/docs",
  },
  components: {
    field: "lagoon",
    words: "Every component,",
    more: "on your framework.",
    path: "/docs/components",
  },
  primitives: {
    field: "orchid",
    words: "Kirana Primitives:",
    more: "the behaviour, your styles.",
    path: "/docs/primitives",
  },
  ai: {
    field: "azure",
    words: "Let an agent use",
    more: "the page you built.",
    path: "/docs/ai",
  },
  blocks: {
    field: "garnet",
    words: "Building blocks",
    more: "for the web.",
    path: "/blocks",
  },
  charts: {
    field: "citrus",
    words: "Beautiful charts",
    more: "and graphs.",
    path: "/charts",
  },
  create: {
    field: "orchid",
    words: "Pick a design,",
    more: "get the one command.",
    path: "/create",
  },
  typeset: {
    field: "lagoon",
    words: "Typography for",
    more: "words you don't control.",
    path: "/typeset",
  },
}

const site = createRequire(join(ROOT, "apps/site/package.json"))
const font = (name: string) => {
  const file = site
    .resolve(`@fontsource-variable/${name}/package.json`)
    .replace(/package\.json$/, `files/${name}-latin-wght-normal.woff2`)
  return `url("data:font/woff2;base64,${readFileSync(file).toString("base64")}")`
}
const MARK = readFileSync(join(ROOT, "apps/site/public/favicon.svg"), "utf8")
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.1 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")`

const STYLE = `
@font-face { font-family: Geist; font-weight: 100 900; src: ${font("geist")} }
@font-face { font-family: Oxanium; font-weight: 200 800; src: ${font("oxanium")} }
* { box-sizing: border-box; margin: 0 }
body { width: ${SIZE.width}px; height: ${SIZE.height}px; overflow: hidden; font-family: Geist }
.field { position: relative; width: 100%; height: 100%; padding: 60px; isolation: isolate; overflow: hidden }
.field::before { content: ""; position: absolute; inset: -45%; z-index: -2; background-repeat: no-repeat; background-image: var(--mesh) }
.field::after { content: ""; position: absolute; inset: 0; z-index: -1; background-image: ${GRAIN}; mix-blend-mode: overlay; opacity: 0.55 }
.pane { display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: 52px 60px; border-radius: 34px; background: oklch(0.995 0.001 270); color: oklch(0.19 0.006 270); box-shadow: 0 0 0 12px oklch(1 0 0 / 0.3), 0 0 0 14px oklch(1 0 0 / 0.42), 0 50px 90px -40px oklch(0.2 0.02 270 / 0.4) }
.brand { display: flex; align-items: center; gap: 14px; font: 600 36px/1 Oxanium }
.brand svg { width: 44px; height: 44px }
.brand i { font-style: normal; font-weight: 400; color: oklch(0.47 0.006 270) }
h1 { font-weight: 500; font-size: 84px; line-height: 1.04; letter-spacing: -0.045em; text-wrap: balance }
h1 span { color: oklch(0.58 0.006 270) }
p { font-size: 30px; line-height: 1; letter-spacing: -0.01em; color: oklch(0.47 0.006 270) }
`

const html = ({ field, words, more, path }: (typeof CARDS)[ShareCard]) => {
  const [ground, a, b, c, d, e] = FIELDS[field]
  const mesh = `radial-gradient(ellipse 30% 22% at 34% 34%, ${a} 0, transparent 100%), radial-gradient(ellipse 26% 34% at 68% 36%, ${b} 0, transparent 100%), radial-gradient(ellipse 40% 20% at 56% 66%, ${c} 0, transparent 100%), radial-gradient(ellipse 22% 26% at 30% 70%, ${d} 0, transparent 100%), radial-gradient(ellipse 62% 12% at 50% 50%, ${e} 0, transparent 100%)`
  return `<!doctype html><meta charset="utf-8"><style>${STYLE}</style><div class="field" style="background-color:${ground};--mesh:${mesh}"><div class="pane"><div class="brand">${MARK}<span>kirana <i>ui</i></span></div><h1>${words} <span>${more}</span></h1><p>ui.kirana.style${path}</p></div></div>`
}

mkdirSync(OUT, { recursive: true })
const asked = process.argv.slice(2)
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu", "--disable-software-rasterizer"],
})
try {
  const page = await browser.newPage({ viewport: SIZE })
  for (const [name, card] of Object.entries(CARDS)) {
    if (asked.length > 0 && !asked.includes(name)) continue
    await page.setContent(html(card))
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const path = join(OUT, `${name}.jpg`)
    await page.screenshot({ path, type: "jpeg", quality: 86 })
    console.log(`${name}: ${Math.round(readFileSync(path).length / 1024)} KB`)
  }
} finally {
  await browser.close()
}
