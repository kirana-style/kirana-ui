/**
 * The two checks a demo of Kirana Primitives is held to (`apps/preview-primitives/DEMOS.md`), run
 * against the built preview in a real browser:
 *
 * - **same**: the three stylings (CSS Modules, Tailwind, Kirana) compute the same, element for
 *   element, at rest, with the first control focused from the keys (its ring), after the
 *   demo's first control is pressed, and with the site's theme set against the system's (dark on
 *   a light system, light on a dark one), where each styling must follow the site;
 * - **still**: nothing moves when that control is pressed, hovered or right-clicked, nor after
 *   Escape.
 *
 *   bun scripts/primitives-demo-checks.ts [<slug> …] [--only same|still]
 *
 * Every demo unless some are named (`vp run primitives:demos` builds the preview and runs them
 * all). Needs `vp run build:primitives` first (the preview in `preview/primitives/` in the site's
 * static files, `siteStatic`); it serves that folder itself and stops with it.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, join } from "node:path"
import { parseArgs } from "node:util"

import { chromium } from "playwright"
import type { Frame, Page } from "playwright"

import { siteStatic } from "../packages/vite-config/site-output.js"

const ROOT = join(import.meta.dirname, "..")
const DEMOS = join(ROOT, "apps", "preview-primitives", "src", "demos")
const SITE = siteStatic
const STYLINGS = ["css", "tailwind", "kirana"] as const
/** Pages open at once: each check waits more than it works. */
const CONCURRENCY = 4

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { only: { type: "string" } },
})
if (values.only && values.only !== "same" && values.only !== "still") {
  console.error("primitives-demo-checks: --only takes same or still")
  process.exit(2)
}
if (!existsSync(join(SITE, "preview", "primitives", "index.html"))) {
  console.error(
    `primitives-demo-checks: no built preview (${SITE}preview/primitives): run \`vp run build:primitives\``
  )
  process.exit(2)
}
const every = readdirSync(DEMOS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
const unknown = positionals.filter((slug) => !every.includes(slug))
if (unknown.length > 0) {
  console.error(`primitives-demo-checks: no demo named ${unknown.join(", ")}`)
  process.exit(2)
}
const slugs = positionals.length > 0 ? positionals : every

const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}

/** The built site, and a page of frames: one demo in each styling, side by side. */
const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost")
  if (url.pathname === "/__frames") {
    // Nothing of the request is written into the page: the demo and the stylings are the entries
    // of this script's own lists that the request names, and anything else is refused. The demo
    // is a folder's name, so it is written encoded all the same.
    const asked = url.searchParams.get("demo")
    const demo = every.find((slug) => slug === asked)
    const wanted = (url.searchParams.get("stylings") ?? "").split(",")
    const stylings = STYLINGS.filter((styling) => wanted.includes(styling))
    if (!demo || stylings.length === 0) {
      response.writeHead(400).end("no such demo or styling")
      return
    }
    response.writeHead(200, { "content-type": "text/html" })
    response.end(
      `<!doctype html><body style="margin:0;display:grid;grid-template-columns:repeat(${stylings.length},1fr);gap:6px">${stylings
        .map(
          (styling) =>
            `<iframe name="${styling}" src="/preview/primitives/?demo=${encodeURIComponent(demo)}&style=${styling}" style="width:100%;height:400px;border:0;background:#fff"></iframe>`
        )
        .join("")}</body>`
    )
    return
  }
  const path = decodeURIComponent(url.pathname)
  const file = [path, `${path}.html`, join(path, "index.html")]
    .map((candidate) => join(SITE, candidate))
    .find(
      (candidate) =>
        candidate.startsWith(SITE) &&
        existsSync(candidate) &&
        statSync(candidate).isFile()
    )
  if (!file) {
    response.writeHead(404).end("not found")
    return
  }
  response.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
  })
  response.end(readFileSync(file))
})
// This machine alone: the server is the check's own, never one a network reaches.
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

/** The properties the three stylings must agree on; an element's box is compared too. */
const PROPERTIES = [
  "display",
  "position",
  "padding",
  "margin",
  "border",
  "border-radius",
  "background-color",
  "color",
  "font-size",
  "font-weight",
  "line-height",
  "opacity",
  "box-shadow",
  "gap",
  "align-items",
  "justify-content",
  "cursor",
  "outline",
  "transform",
  "overflow",
  "flex-direction",
  "text-align",
  "inset",
]

/**
 * A demo's first control: what a reader would press first. A radio's or a checkbox's hidden
 * native input (`aria-hidden`) is the form's, not a control a reader presses.
 */
const CONTROL =
  "#app button, #app [role=button], #app [role=switch], #app [role=checkbox], #app [role=combobox], #app [role=tab]:not([aria-selected=true]), #app [role=radio]:not([aria-checked=true]), #app textarea, #app input:not([aria-hidden=true])"
/** For stillness, anything that takes focus counts. */
const FOCUSABLE = `${CONTROL}, #app a, #app [tabindex]`

type Read = { error: string; elements: [string, string[]][] }

/** Every element of the demo with its computed values and box; hidden form inputs left out. */
function read(frame: Frame): Promise<Read> {
  return frame.evaluate((properties) => {
    const app = document.getElementById("app")
    const elements = [...document.body.querySelectorAll("*")].filter(
      (element) =>
        !["SCRIPT", "STYLE"].includes(element.tagName) &&
        // The frame's own box, which the preview holds by its top edge from the first use.
        element !== app &&
        !(
          element instanceof HTMLInputElement &&
          (element.type === "hidden" ||
            element.getAttribute("aria-hidden") === "true" ||
            (element.tabIndex < 0 &&
              element.getBoundingClientRect().width <= 1))
        )
    )
    // Tailwind writes every shadow as a list led by its ring's and inset's slots, each an empty
    // shadow that draws nothing: what is drawn is the rest.
    const drawn = (shadows: string) =>
      shadows
        .replaceAll(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(?:, )?/g, "")
        .replace(/, $/, "") || "none"
    const tidy = (property: string, value: string) =>
      property === "border-radius" && parseFloat(value) >= 9999
        ? "full"
        : (property === "border" && value.startsWith("0px")) ||
            (property === "outline" && / none /.test(` ${value} `))
          ? "none"
          : property === "box-shadow"
            ? drawn(value)
            : value
    return {
      error: app?.childElementCount
        ? ""
        : document.body.innerText.slice(0, 120) || "empty",
      elements: elements.map((element): [string, string[]] => {
        const computed = getComputedStyle(element)
        const box = element.getBoundingClientRect()
        const role = element.getAttribute("role")
        return [
          element.tagName.toLowerCase() + (role ? `[${role}]` : ""),
          [
            ...properties.map((property) =>
              tidy(property, computed.getPropertyValue(property))
            ),
            `${Math.round(box.width)}x${Math.round(box.height)}`,
          ],
        ]
      }),
    }
  }, PROPERTIES)
}

/** The page of frames for a demo, each frame's demo drawn. */
async function open(page: Page, slug: string, stylings: readonly string[]) {
  await page.goto(
    `${origin}/__frames?demo=${slug}&stylings=${stylings.join(",")}`,
    { waitUntil: "load" }
  )
  const frames = stylings.map((styling) => page.frame({ name: styling })!)
  await Promise.all(
    frames.map((frame) =>
      frame
        .waitForFunction(
          () => document.getElementById("app")?.childElementCount,
          undefined,
          { timeout: 10_000 }
        )
        .catch(() => undefined)
    )
  )
  // Fonts and the first transitions settle.
  await page.waitForTimeout(600)
  return frames
}

/**
 * The site's theme set against the system's: the reader's choice, which the preview takes from the
 * site's cookie and sets as the page's `color-scheme`. A stylesheet whose `light-dark()` a build
 * lowered follows the system instead, in every styling it was lowered in.
 */
const AGAINST = [
  { state: "dark on a light system", theme: "dark", system: "light" },
  { state: "light on a dark system", theme: "light", system: "dark" },
] as const
/** What a theme decides, read again where one styling is compared with itself. */
const COLOURS = ["color", "background-color"]

async function same(page: Page, slug: string): Promise<string[]> {
  let frames = await open(page, slug, STYLINGS)
  const report: string[] = []
  let rest: Read | undefined
  for (const state of [
    "at rest",
    "pressed",
    "focused",
    ...AGAINST.map((against) => against.state),
  ]) {
    if (state === "pressed") {
      for (const frame of frames)
        await frame.evaluate(
          (selector) => document.querySelector<HTMLElement>(selector)?.click(),
          CONTROL
        )
      await page.waitForTimeout(700)
    }
    // Focused from the keys, on frames drawn afresh, one at a time: a frame's ring is drawn only
    // while the page's focus is in it, so each is read as soon as it has it.
    const reads: Read[] = []
    if (state === "focused") {
      frames = await open(page, slug, STYLINGS)
      for (const [at, frame] of frames.entries()) {
        await page.locator(`iframe[name="${STYLINGS[at]}"]`).focus()
        await page.keyboard.press("Tab")
        await page.waitForTimeout(250)
        reads.push(await read(frame))
      }
    }
    const against = AGAINST.find((one) => one.state === state)
    if (against) {
      await page.emulateMedia({ colorScheme: against.system })
      await page
        .context()
        .addCookies([
          { name: "kirana-theme", value: against.theme, url: origin },
        ])
      frames = await open(page, slug, STYLINGS)
      // The choice reached each frame, or the comparison below would be of the system's scheme.
      const schemes = await Promise.all(
        frames.map((frame) =>
          frame.evaluate(
            () => getComputedStyle(document.documentElement).colorScheme
          )
        )
      )
      schemes.forEach((scheme, at) => {
        if (scheme !== against.theme)
          report.push(
            `${state}: ${STYLINGS[at]} has the colour scheme ${scheme}`
          )
      })
    }
    const [css, ...others] =
      state === "focused" ? reads : await Promise.all(frames.map(read))
    if (state === "at rest") rest = css
    // Light is what a page with no choice draws on a light system, which the first read was: the
    // light theme on a dark system must give the same colours, or every styling follows the
    // system and they agree with one another all the same.
    if (
      against?.theme === "light" &&
      rest?.elements.length === css!.elements.length
    )
      css!.elements.forEach(([tag, found], index) => {
        COLOURS.forEach((property) => {
          const at = PROPERTIES.indexOf(property)
          const wanted = rest!.elements[index]![1][at]
          if (found[at] !== wanted)
            report.push(
              `${state}: css ${tag} ${property}: ${found[at]} (at rest: ${wanted})`
            )
        })
      })
    ;[css!, ...others].forEach(({ error }, at) => {
      if (error) report.push(`${state}: ${STYLINGS[at]} did not draw: ${error}`)
    })
    others.forEach(({ elements }, other) => {
      const styling = STYLINGS[other + 1]!
      if (elements.length !== css!.elements.length) {
        report.push(
          `${state}: ${styling} draws ${elements.length} elements, css ${css!.elements.length}`
        )
        return
      }
      elements.forEach(([tag, found], index) => {
        found.forEach((value, at) => {
          const wanted = css!.elements[index]![1][at]
          // Focus stays in the frame pressed last, so its ring is read at rest only.
          if (
            value !== wanted &&
            !(state === "pressed" && PROPERTIES[at] === "outline")
          )
            report.push(
              `${state}: ${styling} ${tag} ${PROPERTIES[at] ?? "box"}: ${value} (css: ${wanted})`
            )
        })
      })
    })
  }
  return [...new Set(report)]
}

async function still(page: Page, slug: string): Promise<string[]> {
  const [frame] = await open(page, slug, ["css"])
  const place = () =>
    frame!.evaluate((selector) => {
      const element = document.querySelector(selector)
      if (!element) return null
      const box = element.getBoundingClientRect()
      return [box.left, box.top] as const
    }, FOCUSABLE)
  type Place = Awaited<ReturnType<typeof place>>
  // Half a pixel or less is not a move: a control laid out on a half pixel (163.5) reads a hair
  // to either side of it from one layout to the next, which rounding would call a pixel.
  const differs = (a: Place, b: Place) =>
    a === null || b === null
      ? a !== b
      : Math.abs(a[0] - b[0]) > 0.5 || Math.abs(a[1] - b[1]) > 0.5
  const say = (at: Place) =>
    at === null ? "none" : at.map((value) => value.toFixed(2)).join(",")
  const act = (kind: "press" | "hover" | "context" | "escape") =>
    frame!.evaluate(
      ([selector, action]) => {
        const element = document.querySelector<HTMLElement>(selector!)
        if (!element) return
        const box = element.getBoundingClientRect()
        const at = {
          bubbles: true,
          clientX: box.left + 4,
          clientY: box.top + 4,
          pointerType: "mouse",
        }
        if (action === "hover") {
          element.dispatchEvent(new PointerEvent("pointerenter", at))
          element.dispatchEvent(new PointerEvent("pointermove", at))
          element.dispatchEvent(new MouseEvent("mouseenter", at))
          element.dispatchEvent(new MouseEvent("mousemove", at))
          element.focus()
        } else if (action === "context")
          element.dispatchEvent(
            new MouseEvent("contextmenu", { ...at, button: 2 })
          )
        else if (action === "escape")
          (document.activeElement ?? document.body).dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
          )
        else element.click()
      },
      [FOCUSABLE, kind] as const
    )
  const moved: string[] = []
  const rest = await place()
  for (const kind of ["press", "hover", "context"] as const) {
    await act(kind)
    for (const wait of [150, 800]) {
      await page.waitForTimeout(wait)
      const now = await place()
      if (differs(now, rest))
        moved.push(`${kind}, ${wait} ms on: ${say(rest)} to ${say(now)}`)
    }
    await act("escape")
    await page.waitForTimeout(500)
    const after = await place()
    if (differs(after, rest))
      moved.push(`${kind}, then Escape: ${say(rest)} to ${say(after)}`)
    // A press that opened nothing Escape closes (a toggle) is pressed back.
    if (kind === "press") {
      await act("press")
      await page.waitForTimeout(400)
      await act("escape")
      await page.waitForTimeout(300)
    }
  }
  return [...new Set(moved)]
}

// Without the GPU, so headless Chrome keeps drawing frames; the installed Chrome where
// Playwright's own is not.
const args = ["--disable-gpu", "--disable-software-rasterizer"]
const browser = await chromium
  .launch({ args })
  .catch(() => chromium.launch({ channel: "chrome", args }))
let failed = 0
const failures: string[] = []
try {
  const checks = [
    ...(values.only === "still" ? [] : [["same", same] as const]),
    ...(values.only === "same" ? [] : [["still", still] as const]),
  ]
  const jobs = slugs.flatMap((slug) =>
    checks.map(([name, check]) => ({ slug, name, check }))
  )
  // A few pages at a time, each check on a page of its own; reported in the demos' order.
  const reports: string[][] = []
  let next = 0
  let printed = 0
  const print = () => {
    for (; printed < jobs.length && reports[printed]; printed++) {
      const { slug, name } = jobs[printed]!
      const report = reports[printed]!
      if (report.length === 0) console.log(`${name} ${slug}`)
      else {
        failed++
        failures.push(
          `NOT ${name.toUpperCase()} ${slug}\n  ${report.slice(0, 30).join("\n  ")}${report.length > 30 ? `\n  … ${report.length - 30} more` : ""}`
        )
        console.log(failures.at(-1))
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, async () => {
      while (next < jobs.length) {
        const index = next++
        const { slug, check } = jobs[index]!
        // A check reads after fixed waits, which a busy runner can outlast: one that fails is run
        // once more on a fresh page, and what it reports then stands.
        let report: string[] = []
        for (let attempt = 0; attempt < 2; attempt++) {
          const page = await browser.newPage({
            viewport: { width: 1200, height: 760 },
          })
          report = await check(page, slug).catch((error: unknown) => [
            String(error).slice(0, 200),
          ])
          await page.close()
          if (report.length === 0) break
        }
        reports[index] = report
        print()
      }
    })
  )
} finally {
  await browser.close()
  server.close()
}
// Again at the end, where a long log is read first.
if (failures.length > 0) console.log(`\n${failures.join("\n")}`)
console.log(
  `primitives-demo-checks: ${slugs.length} demo(s), ${failed} check(s) failed`
)
process.exit(failed === 0 ? 0 : 1)
