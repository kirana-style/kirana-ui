import { props } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import { StrictMode } from "react"
import type { ComponentType } from "react"
import { createRoot } from "react-dom/client"

import "./frame.css"
import { classes, raw } from "./styled.ts"
import type { Styles } from "./styled.ts"

type Demo = ComponentType<{ s: Styles<string> }>
type Load<Module> = () => Promise<{ default: Module }>

/**
 * A folder of demos' files, by demo: a `Map`, so a name from the address finds only a file that
 * exists, never something an object inherits.
 */
const byDemo = <Module,>(files: Record<string, Load<Module>>) =>
  new Map(
    Object.entries(files).map(([path, load]) => [
      path.split("/")[2] ?? "",
      load,
    ])
  )

// One chunk a demo and one a style of it: a page loads the one it shows.
const demos = byDemo(import.meta.glob<{ default: Demo }>("./demos/*/demo.tsx"))
const modules = byDemo(
  import.meta.glob<{ default: Record<string, string> }>(
    "./demos/*/styles.module.css"
  )
)
const tailwinds = byDemo(
  import.meta.glob<{ default: Record<string, string> }>("./demos/*/tailwind.ts")
)
const kiranas = byDemo(
  import.meta.glob<{ default: Record<string, Sx> }>("./demos/*/kirana.ts")
)

// Each demo's markup as text, for the anatomy view to read the parts it writes.
const sources = new Map(
  Object.entries(
    import.meta.glob<string>("./demos/*/demo.tsx", {
      query: "?raw",
      import: "default",
    })
  ).map(([path, load]) => [path.split("/")[2] ?? "", load])
)

const query = new URLSearchParams(location.search)
const name = query.get("demo") ?? "collapsible"
const style = query.get("style") ?? "css"

/** A demo's file of one kind, loaded: the page's demo is known to have one before this is asked. */
async function file<Module>(files: Map<string, Load<Module>>): Promise<Module> {
  const load = files.get(name)
  if (typeof load !== "function") throw new Error(`"${name}" has no such file`)
  return (await load()).default
}

/** The props that style each part, in the style the page was asked for. */
async function styles(): Promise<Styles<string>> {
  if (style === "css") {
    await import("./theme.css")
    return classes(await file(modules))
  }
  if (style === "tailwind") {
    await import("./tailwind.css")
    return classes(await file(tailwinds))
  }
  if (style === "kirana") {
    await Promise.all([
      import("./theme.css"),
      import("@kirana-style/core/stylesheet.css"),
    ])
    const handles = new Map(Object.entries(await file(kiranas)))
    return new Proxy(
      {},
      {
        get(_all, part) {
          const handle =
            typeof part === "string" ? handles.get(part) : undefined
          return handle ? props(handle) : {}
        },
      }
    ) as Styles<string>
  }
  return raw
}

// The site's colour mode, which the frame's own `prefers-color-scheme` does not follow.
const mode = /(?:^|; )kirana-theme=(light|dark)/.exec(document.cookie)?.[1]
if (mode) document.documentElement.style.colorScheme = mode
// And follows it when the reader changes it: the site's theme control tells every page of the
// site on this channel (named after the cookie). "system" hands the choice back to the browser.
if ("BroadcastChannel" in window)
  new BroadcastChannel("kirana-theme").onmessage = (event: MessageEvent) => {
    document.documentElement.style.colorScheme =
      event.data === "light" || event.data === "dark" ? event.data : ""
  }

// In the docs' frame the page is transparent over the card's field; on its own it has a ground
// (`frame.css`).
if (window.self !== window.top) document.documentElement.dataset.framed = ""

const root = document.getElementById("app")!
if (!demos.has(name)) root.textContent = "No demo has that name."
else {
  const [Demo, s] = await Promise.all([file(demos), styles()])
  // The demo is centred in the frame by its own box (`#app` in `frame.css`), never by `<body>`: a
  // popup is drawn at the end of the body, and a body that laid its children out would move the
  // demo each time one came or went.
  createRoot(root).render(
    <StrictMode>
      <div id="stage">
        <Demo s={s} />
      </div>
    </StrictMode>
  )
  // Centred as it first draws, then held by its top edge from the first time it is used: what
  // opens or grows goes downwards, and a tab or a trigger stays under the pointer when the
  // content below it changes height. Held on the first use, not on load: only then is it sure
  // that the frame has its size and the demo is drawn.
  let held = false
  const hold = (at?: number | Event) => {
    const stage = document.getElementById("stage")
    if (!stage || held) return
    held = true
    // The anatomy view asks for a place near the top, so what opens has room under it. Where it
    // is, to the fraction: a demo whose height is odd is centred on a part of a pixel, and a
    // rounded place would move it by that part on its first use.
    const top =
      typeof at === "number"
        ? at
        : stage.getBoundingClientRect().top + window.scrollY
    const edge = parseFloat(getComputedStyle(root).paddingBottom) || 0
    root.style.placeItems = "start center"
    root.style.paddingTop = `${Math.max(edge, top)}px`
    // Held by its left edge too, so a label that grows by a digit's width ("Add to basket (1)")
    // moves nothing beside it. Not in the anatomy view, which draws the demo larger, centred.
    if (typeof at !== "number") {
      const left = stage.getBoundingClientRect().left + window.scrollX
      root.style.justifyItems = "start"
      root.style.paddingLeft = `${Math.max(edge, left)}px`
    }
  }
  // A frame narrower than the demo on its pane (a phone's) draws it smaller: the demos are sized
  // in `rem`, so the root's font size scales them and their popups alike. The anatomy view sizes
  // the demo its own way.
  const fit = () => {
    const stage = document.getElementById("stage")
    if (!stage || query.get("view") === "anatomy") return
    const page = document.documentElement
    page.style.fontSize = ""
    const own = getComputedStyle(stage)
    const around = getComputedStyle(root)
    const needed =
      Math.max(
        ...[...stage.children].map((part) => part.getBoundingClientRect().width)
      ) +
      parseFloat(own.paddingLeft) +
      parseFloat(own.paddingRight)
    const room =
      root.clientWidth -
      parseFloat(around.paddingLeft) -
      parseFloat(around.paddingRight)
    if (needed > room)
      page.style.fontSize = `${Math.max(12, Math.floor((16 * room * 10) / needed) / 10)}px`
  }
  // Once React has drawn the demo, and again once its font is in.
  const drawn = () =>
    document.getElementById("stage") ? fit() : requestAnimationFrame(drawn)
  drawn()
  void document.fonts.ready.then(fit)
  window.addEventListener("resize", fit)
  for (const used of [
    "pointerover",
    "pointerdown",
    "click",
    "contextmenu",
    "keydown",
    "focusin",
  ])
    document.addEventListener(used, hold, { capture: true, once: true })
  // The anatomy view: the same demo, opened, with a named line to each part.
  const read = sources.get(name)
  if (query.get("view") === "anatomy" && typeof read === "function") {
    try {
      const [view, source] = await Promise.all([import("./anatomy.ts"), read()])
      await view.anatomy(name, source, hold)
    } catch (error) {
      document.documentElement.dataset.error = String(error)
    }
  }
}
