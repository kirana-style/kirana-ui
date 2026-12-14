/**
 * The anatomy view (`?view=anatomy`): the live component, opened, with a named line to each of
 * its parts. Every part's element carries its name (`data-part`, written by the build from the
 * demo's own markup), so the picture is read from the component and cannot disagree with it. A
 * name and its part light each other when either is under the pointer.
 */
import "./anatomy.css"
import { partsOf } from "./parts.ts"

const SVG = "http://www.w3.org/2000/svg"
const GAP = 26
const REACH = 30

/** How many parts deep an element holds others: none for a part with no part inside it. */
function levels(element: Element): number {
  let most = 0
  for (const inner of element.querySelectorAll("[data-part]")) {
    let depth = 0
    for (
      let up: Element | null = inner;
      up && up !== element;
      up = up.parentElement
    )
      if (up.hasAttribute("data-part")) depth++
    most = Math.max(most, depth)
  }
  return most
}

interface Entry {
  part: string
  elements: Element[]
  box: DOMRect
}

const visible = (element: Element) => {
  const box = element.getBoundingClientRect()
  return (
    box.width > 0 &&
    box.height > 0 &&
    (element as HTMLElement).checkVisibility?.({ opacityProperty: true }) !==
      false
  )
}

/** Four corners, from the top left round: top left, top right, bottom right, bottom left. */
type Corners = [number, number, number, number]

/** How close two edges are to count as one: a positioner round its popup, a list in its box. */
const NEAR = 2

/** A part's corners as drawn: never more than half its smaller side (a pill's 9999px is that). */
const radii = (element: Element): Corners => {
  const style = getComputedStyle(element)
  const box = element.getBoundingClientRect()
  const most = Math.min(box.width, box.height) / 2
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map((value) => Math.min(parseFloat(value) || 0, most)) as Corners
}

/** How far in from each of `outer`'s corners `inner`'s is: the larger of the two sides' gaps. */
const gaps = (outer: DOMRect, inner: DOMRect): Corners => {
  const left = inner.left - outer.left
  const top = inner.top - outer.top
  const right = outer.right - inner.right
  const bottom = outer.bottom - inner.bottom
  return [
    Math.max(left, top),
    Math.max(right, top),
    Math.max(right, bottom),
    Math.max(left, bottom),
  ]
}

/**
 * The corners a part reads as having, so its outline is concentric with what is seen: its own;
 * anything lying on its edge with a rounder one (a popup in its positioner, a rounded box in a
 * square panel), carried out by the gap; or, for a part inside a rounded box that clips it (a scroller's content), that box's
 * corner less the gap.
 */
function shapeOf(element: Element, box: DOMRect): Corners {
  const corners = radii(element)
  // Any element inside, not only a part: a panel round a rounded box of the demo's own.
  for (const inner of element.querySelectorAll("*")) {
    if (!visible(inner)) continue
    const own = radii(inner)
    gaps(box, inner.getBoundingClientRect()).forEach((gap, at) => {
      if (gap >= -0.5 && gap <= NEAR)
        corners[at] = Math.max(corners[at]!, own[at]! + Math.max(gap, 0))
    })
  }
  for (
    let up = element.parentElement;
    up && up !== document.body;
    up = up.parentElement
  ) {
    const own = radii(up)
    if (own.every((radius) => radius === 0)) continue
    gaps(up.getBoundingClientRect(), box).forEach((gap, at) => {
      if (gap >= -0.5 && gap <= NEAR)
        corners[at] = Math.max(corners[at]!, own[at]! - Math.max(gap, 0))
    })
    break
  }
  return corners
}

/**
 * A rounded rectangle with a corner of its own at each corner: an outline drawn `out` beyond a
 * part takes each of the part's corners plus `out`, so the two are concentric (a square corner
 * takes `out` alone).
 */
function outlinePath(box: DOMRect, out: number, corners: Corners): string {
  const x = box.x - out
  const y = box.y - out
  const w = box.width + out * 2
  const h = box.height + out * 2
  const most = Math.min(w, h) / 2
  const [a, b, c, d] = corners.map((radius) =>
    Math.max(0, Math.min(radius + out, most))
  ) as Corners
  return `M ${x + a} ${y} H ${x + w - b} A ${b} ${b} 0 0 1 ${x + w} ${y + b} V ${y + h - c} A ${c} ${c} 0 0 1 ${x + w - c} ${y + h} H ${x + d} A ${d} ${d} 0 0 1 ${x} ${y + h - d} V ${y + a} A ${a} ${a} 0 0 1 ${x + a} ${y} Z`
}

/**
 * What of an element its scrolling or clipping ancestors leave in view: none when it is scrolled
 * out of them (the first messages of a scroller opened at its end). The page and its body are
 * not counted, and a fixed element escapes them all.
 */
function inView(element: Element): DOMRect | undefined {
  const box = element.getBoundingClientRect()
  let { left, top, right, bottom } = box
  if (getComputedStyle(element).position !== "fixed")
    for (
      let up = element.parentElement;
      up && up !== document.body && up !== document.documentElement;
      up = up.parentElement
    ) {
      const style = getComputedStyle(up)
      if (style.overflowX === "visible" && style.overflowY === "visible")
        continue
      const clip = up.getBoundingClientRect()
      if (style.overflowX !== "visible") {
        left = Math.max(left, clip.left)
        right = Math.min(right, clip.right)
      }
      if (style.overflowY !== "visible") {
        top = Math.max(top, clip.top)
        bottom = Math.min(bottom, clip.bottom)
      }
    }
  return right - left >= 1 && bottom - top >= 1
    ? new DOMRect(left, top, right - left, bottom - top)
    : undefined
}

/** What a wire must not run across, besides the parts: a control or a picture of the demo's own. */
const PIECE =
  "button, input, textarea, select, a, img, svg, canvas, [role=option], [role=tab], [role=menuitem]"

/** How far a wire keeps from what it must not cross. */
const CLEAR = 3

/** A part, a control or a line of text, where the picture shows it. */
interface Obstacle {
  box: DOMRect
  node: Node
}

/**
 * Everything a wire must not run across: each part, each control and each line of text, as far
 * as its scroller leaves it in view. What covers the whole frame (a backdrop) is not counted.
 */
function obstacles(): Obstacle[] {
  const found: Obstacle[] = []
  const covers = (box: DOMRect) =>
    box.width >= window.innerWidth - 4 && box.height >= window.innerHeight - 4
  for (const element of document.body.querySelectorAll(
    `[data-part], ${PIECE}`
  )) {
    if (!visible(element)) continue
    const box = inView(element)
    if (box && !covers(box)) found.push({ box, node: element })
  }
  // The words, line by line: a name pointed at inside a sentence ("Reviewed by @ada") is not
  // struck through the words beside it.
  const range = document.createRange()
  const shown = new Map<Element, DOMRect | undefined>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const holder = text.parentElement
    if (!holder || !text.textContent?.trim()) continue
    if (!shown.has(holder))
      shown.set(holder, visible(holder) ? inView(holder) : undefined)
    const room = shown.get(holder)
    if (!room) continue
    range.selectNodeContents(text)
    for (const line of range.getClientRects()) {
      const left = Math.max(line.left, room.left)
      const right = Math.min(line.right, room.right)
      const top = Math.max(line.top, room.top)
      const bottom = Math.min(line.bottom, room.bottom)
      if (right - left > 0.5 && bottom - top > 0.5)
        found.push({
          box: new DOMRect(left, top, right - left, bottom - top),
          node: text,
        })
    }
  }
  return found
}

/** Whether a wire to `element` must keep off `obstacle`: anything but the part, what it holds and what holds it. */
const apart = (obstacle: Obstacle, element: Element) =>
  !(
    element.contains(obstacle.node) ||
    (obstacle.node instanceof Element && obstacle.node.contains(element))
  )

/** Whether a straight run of the wire to `element`, across or up and down, keeps off everything it must. */
function clear(
  list: Obstacle[],
  element: Element,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): boolean {
  // Kept clear across the run, not along it: it starts on the part's own outline.
  const across = y1 === y2
  const left = Math.min(x1, x2) - (across ? 0 : CLEAR)
  const right = Math.max(x1, x2) + (across ? 0 : CLEAR)
  const top = Math.min(y1, y2) - (across ? CLEAR : 0)
  const bottom = Math.max(y1, y2) + (across ? CLEAR : 0)
  return !list.some(
    ({ box, node }) =>
      box.left < right &&
      box.right > left &&
      box.top < bottom &&
      box.bottom > top &&
      apart({ box, node }, element)
  )
}

/** A straight stretch of an outline, across or up and down. */
type Line = [number, number, number, number]

/** The straight edges of an outline, where a wire must not run along it. */
function linesOf(ring: Ring): Line[] {
  const [a, b, c, d] = ring.corners
  const lines: Line[] = [
    [ring.left + a, ring.top, ring.right - b, ring.top],
    [ring.left + d, ring.bottom, ring.right - c, ring.bottom],
    [ring.left, ring.top + a, ring.left, ring.bottom - d],
    [ring.right, ring.top + b, ring.right, ring.bottom - c],
  ]
  // A pill's ends are round all the way: they have no straight to run along.
  return lines.filter(([x1, y1, x2, y2]) => x2 - x1 + (y2 - y1) >= 1)
}

/** Whether a run lies along an outline's edge, closer than a wire keeps: a line on a line. */
const along = (lines: Line[], x1: number, y1: number, x2: number, y2: number) =>
  lines.some(([a, b, c, d]) =>
    y1 === y2
      ? b === d &&
        Math.abs(b - y1) < CLEAR &&
        Math.min(a, c) < Math.max(x1, x2) - 2 &&
        Math.max(a, c) > Math.min(x1, x2) + 2
      : a === c &&
        x1 === x2 &&
        Math.abs(a - x1) < CLEAR &&
        Math.min(b, d) < Math.max(y1, y2) - 2 &&
        Math.max(b, d) > Math.min(y1, y2) + 2
  )

type Side = "left" | "right"
type Edge = Side | "top" | "bottom"

/** A part's outline: its box drawn `out` beyond the part, with a corner of its own at each corner. */
interface Ring {
  left: number
  top: number
  right: number
  bottom: number
  corners: Corners
}

/** How far out a part's outline is drawn: a part that holds others further out than they are. */
const outOf = (element: Element) => 3 + Math.min(levels(element), 3) * 4

function ringOf(element: Element, box: DOMRect): Ring {
  const out = outOf(element)
  const most = Math.min(box.width + out * 2, box.height + out * 2) / 2
  return {
    left: box.left - out,
    top: box.top - out,
    right: box.right + out,
    bottom: box.bottom + out,
    corners: shapeOf(element, box).map((radius) =>
      Math.max(0, Math.min(radius + out, most))
    ) as Corners,
  }
}

const within = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high)

/** The straight stretch of an outline's edge, as places along it: one place on a circle. */
function stretch(ring: Ring, edge: Edge): [number, number] {
  const [a, b, c, d] = ring.corners
  const [from, to] =
    edge === "left"
      ? [ring.top + a, ring.bottom - d]
      : edge === "right"
        ? [ring.top + b, ring.bottom - c]
        : edge === "top"
          ? [ring.left + a, ring.right - b]
          : [ring.left + d, ring.right - c]
  if (from <= to) return [from, to]
  return [(from + to) / 2, (from + to) / 2]
}

/** The point of an outline's edge at a place along it, on the corner's arc where it rounds off. */
function onRing(ring: Ring, edge: Edge, at: number): [number, number] {
  const [a, b, c, d] = ring.corners
  const inset = (radius: number, into: number) =>
    into > 0 ? radius - Math.sqrt(Math.max(0, radius ** 2 - into ** 2)) : 0
  if (edge === "left" || edge === "right") {
    const y = within(at, ring.top, ring.bottom)
    const [upper, lower] = edge === "left" ? [a, d] : [b, c]
    const off = Math.max(
      inset(upper, ring.top + upper - y),
      inset(lower, y - (ring.bottom - lower))
    )
    return [edge === "left" ? ring.left + off : ring.right - off, y]
  }
  const x = within(at, ring.left, ring.right)
  const [first, second] = edge === "top" ? [a, b] : [d, c]
  const off = Math.max(
    inset(first, ring.left + first - x),
    inset(second, x - (ring.right - second))
  )
  return [x, edge === "top" ? ring.top + off : ring.bottom - off]
}

/**
 * How a wire reaches a part from its name's side of the picture: `t` is the height of its run
 * across to the part, `tail` the points from there to the dot on the part's outline (one when it
 * runs straight in at a side, two when it comes in over the top or under the bottom).
 */
interface Route {
  part: string
  element: Element
  box: DOMRect
  ring: Ring
  side: Side
  t: number
  /** The heights its run in may take instead, still clear: one for a way in over or under. */
  range: [number, number]
  /** Of those, the ones on the straight of the part's edge, which it meets square on. */
  square: [number, number]
  tail: [number, number][]
  cost: number
}

/**
 * The ways in to a part from one side, each clear of everything the wire must not cross: straight
 * in at the side, level with the name where it can; or, where something stands beside the part
 * (a button between two others, a link inside a sentence), out of its top or bottom edge and
 * along the gap above or below it.
 */
function routes(
  list: Obstacle[],
  solid: Obstacle[],
  lines: Line[],
  part: string,
  element: Element,
  box: DOMRect,
  side: Side,
  lane: number
): Route[] {
  const ring = ringOf(element, box)
  const found: Route[] = []
  const wanted = box.top + Math.min(box.height / 2, 14)
  const square = stretch(ring, side)
  const start = within(wanted, square[0], square[1])
  // A wire may meet the edge a little way round a corner too, where two parts the same height
  // (a slider and its track) would otherwise be met at the one height.
  const [upper, lower] =
    side === "left"
      ? [ring.corners[0], ring.corners[3]]
      : [ring.corners[1], ring.corners[2]]
  const from = Math.max(ring.top + 1, square[0] - upper * 0.4)
  const to = Math.min(ring.bottom - 1, square[1] + lower * 0.4)
  straight: for (
    let step = 0;
    step <= Math.max(start - from, to - start);
    step++
  )
    for (const y of step ? [start - step, start + step] : [start]) {
      // Square on where it can be; round the corner only when that is all there is.
      if ((y < square[0] || y > square[1]) && step <= square[1] - square[0])
        continue
      if (y < from || y > to) continue
      const [x] = onRing(ring, side, y)
      // The heights it may take instead are those clear of the demo; other wires are kept
      // clear of when the names are placed.
      const opens = (at: number) =>
        at >= from &&
        at <= to &&
        clear(solid, element, onRing(ring, side, at)[0], at, lane, at) &&
        !along(lines, onRing(ring, side, at)[0], at, lane, at)
      if (!opens(y) || !clear(list, element, x, y, lane, y)) continue
      let low = y
      let high = y
      while (opens(low - 1)) low--
      while (opens(high + 1)) high++
      found.push({
        part,
        element,
        box,
        ring,
        side,
        t: y,
        range: [low, high],
        square,
        tail: [[x, y]],
        cost: step * 0.2,
      })
      break straight
    }
  for (const edge of ["top", "bottom"] as const) {
    const [low, high] = stretch(ring, edge)
    const middle = (low + high) / 2
    const places = [
      ...new Set(
        [middle, (low + middle) / 2, (middle + high) / 2, low, high].map(
          (spot) => Math.round(spot * 2) / 2
        )
      ),
    ]
    const away = edge === "top" ? -1 : 1
    for (const x of places) {
      const [, y0] = onRing(ring, edge, x)
      // The first height clear across to the side, then the middle of the gap it opens on.
      let first: number | undefined
      let last = 0
      for (let run = CLEAR + 3; run <= 140; run++) {
        const y = y0 + away * run
        if (y < 8 || y > window.innerHeight - 8) break
        if (!clear(list, element, x, y0, x, y) || along(lines, x, y0, x, y))
          break
        if (
          clear(list, element, x, y, lane, y) &&
          !along(lines, x, y, lane, y)
        ) {
          first ??= y
          last = y
          if (Math.abs(last - first) >= 14) break
        } else if (first !== undefined) break
      }
      if (first === undefined) continue
      const t = Math.round((first + last) / 2)
      found.push({
        part,
        element,
        box,
        ring,
        side,
        t,
        range: [t, t],
        square: [t, t],
        tail: [
          [x, t],
          [x, y0],
        ],
        cost: 30 + Math.abs(t - y0),
      })
      break
    }
  }
  return found
}

/**
 * The elements the frame's bottom edge holds in place (a toast in its corner, a drawer): found by
 * lowering that edge for a moment, through a body that holds what is fixed, which moves them and
 * nothing else.
 */
function held(elements: Element[]): Element[] {
  const body = document.body.style
  const before = elements.map(
    (element) => element.getBoundingClientRect().bottom
  )
  const [contain, height] = [body.contain, body.height]
  body.contain = "layout"
  body.height = `${window.innerHeight + 100}px`
  const moved = elements.filter(
    (element, at) => element.getBoundingClientRect().bottom - before[at]! > 99
  )
  body.contain = contain
  body.height = height
  return moved
}

/** How far apart two wires run in, where they run in side by side. */
const SPACE = 8

/**
 * Where each name on one side goes, top to bottom in the order given, and which of its ways in
 * its wire takes: as near level with where the wire runs in as it can be (level, so it runs
 * straight in, where the part allows it), never over the demo, a gap apart; the wires run in in
 * the order of their names, a little apart, so that none crosses another, nor runs past a name no
 * lane gets past. Found for all the names of the side at once, so a long name with room only
 * above the demo moves the ones above it up, rather than lying over a part.
 */
function arrange(
  wires: Route[][],
  places: number[],
  widths: number[],
  top: number,
  side: Side,
  free: (x: number, y: number, wide: number) => boolean,
  floor: (part: string) => [number, boolean],
  limit: number,
  extra: (at: number, y: number) => number
): { rows: number[]; picks: number[]; ins: number[]; cost: number } {
  const count = wires.length
  if (!count) return { rows: [], picks: [], ins: [], cost: 0 }
  const heights: number[] = []
  for (let y = top; y <= window.innerHeight + 300; y += 2) heights.push(y)
  const base = (at: number, y: number) => {
    const [lowest, hard] = floor(wires[at]![0]!.part)
    const over = Math.max(0, y - lowest)
    return (
      (free(places[at]!, y, widths[at]!) ? 0 : 1e5) +
      (hard ? (over ? 1e5 + over : 0) : over * 3) +
      extra(at, y)
    )
  }
  // Whether a name reaches so far towards the demo that no lane gets past it.
  const reaches = (at: number) =>
    side === "left"
      ? places[at]! + widths[at]! + 5 > limit
      : places[at]! - 5 < limit
  const costs: number[][] = []
  const from: number[][] = []
  const picks: number[][] = []
  const ran: number[][] = []
  for (let at = 0; at < count; at++) {
    costs[at] = []
    from[at] = []
    picks[at] = []
    ran[at] = []
    heights.forEach((y, row) => {
      let best = Infinity
      let choice = 0
      let pick = 0
      let run = y
      const consider = (prior: number, above: number) => {
        const upper = heights[above]!
        const before = at ? ran[at - 1]![above]! : -Infinity
        const low = Math.min(upper, before)
        const high = Math.max(upper, before)
        // The wire above runs down past this name, where no lane gets past it, or from inside a
        // name no lane gets past, across where this one leaves its name.
        const passed =
          at &&
          high - low >= 1 &&
          (reaches(at) || reaches(at - 1)) &&
          y - 14 < high &&
          y + 14 > low
            ? 1e4
            : 0
        wires[at]!.forEach((route, option) => {
          const level = within(y, route.range[0], route.range[1])
          const next = Math.min(route.range[1], Math.max(level, before + SPACE))
          let cost =
            prior +
            passed +
            route.cost +
            Math.abs(y - level) +
            (next - level) * 0.5 +
            Math.max(0, route.square[0] - next, next - route.square[1]) * 2 +
            // Level with the middle of the part where nothing else decides.
            Math.abs(next - route.t) * 0.1
          if (at) {
            // Where it cannot run in below the one above, the two cross.
            if (next < before + SPACE) cost += 1e4
            // Nor does it leave its name along the run of the one above.
            if (Math.abs(y - before) < SPACE && Math.abs(next - y) >= 1)
              cost += 30
            // Up from its name past the name above, where no lane gets past one of them.
            if (
              (reaches(at) || reaches(at - 1)) &&
              next < y - 11 &&
              next < upper + 14
            )
              cost += 1e4
          }
          if (cost < best) {
            best = cost
            choice = above
            pick = option
            run = next
          }
        })
      }
      if (!at) consider(0, row)
      else
        for (let above = 0; heights[above]! <= y - GAP; above++)
          if (costs[at - 1]![above]! < best)
            consider(costs[at - 1]![above]!, above)
      costs[at]![row] = best + base(at, y)
      from[at]![row] = choice
      picks[at]![row] = pick
      ran[at]![row] = run
    })
  }
  let row = 0
  costs[count - 1]!.forEach((cost, at) => {
    if (cost < costs[count - 1]![row]!) row = at
  })
  const cost = costs[count - 1]![row]!
  const rows: number[] = []
  const chosen: number[] = []
  const ins: number[] = []
  for (let at = count - 1; at >= 0; at--) {
    rows[at] = heights[row]!
    chosen[at] = picks[at]![row]!
    ins[at] = ran[at]![row]!
    row = from[at]![row]!
  }
  return { rows, picks: chosen, ins, cost }
}

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time))

/**
 * Demos whose first control opens what the picture should show, but says nothing of it in its
 * attributes (no `aria-haspopup`, no `aria-expanded`): the tour's start button, the editable
 * text, which a press puts into editing.
 */
const PRESSED: Record<string, string> = {
  tour: "button",
  editable: '[data-part="Editable.Preview"]',
}

/** Opens what the component opens, so its popup's parts are in the picture. */
async function open(name: string): Promise<void> {
  const stage = document.getElementById("stage")
  if (!stage) return
  if (name === "context-menu") {
    // Opened on its area, by a secondary press: no control says so.
    const area = stage.querySelector<HTMLElement>("[data-part]")
    if (!area) return
    const place = area.getBoundingClientRect()
    const secondary = {
      bubbles: true,
      cancelable: true,
      button: 2,
      buttons: 2,
      clientX: place.left + 24,
      clientY: place.top + 24,
      pointerType: "mouse",
    }
    area.dispatchEvent(new PointerEvent("pointerdown", secondary))
    area.dispatchEvent(new MouseEvent("mousedown", secondary))
    area.dispatchEvent(new MouseEvent("contextmenu", secondary))
    return
  }
  if (name === "trigger-menu") {
    // Opened by a trigger typed in its field, which no press does: type one, as a person does.
    const field = stage.querySelector<HTMLTextAreaElement | HTMLInputElement>(
      "textarea, input"
    )
    if (!field) return
    field.focus({ preventScroll: true })
    field.setSelectionRange(field.value.length, field.value.length)
    document.execCommand("insertText", false, "@")
    return
  }
  // A demo opened by a press that nothing on its control announces: pressed as a reader would.
  const press = PRESSED[name]
  if (press) {
    stage.querySelector<HTMLElement>(press)?.click()
    return
  }
  // What says it opens something comes first; a demo with none is used by its first control.
  const first =
    stage.querySelector<HTMLElement>(
      '[aria-haspopup], [aria-expanded="false"]'
    ) ??
    stage.querySelector<HTMLElement>(
      "button, [role=combobox], a, [data-part][tabindex]"
    )
  if (!first) return
  const box = first.getBoundingClientRect()
  const at = {
    bubbles: true,
    cancelable: true,
    clientX: box.left + 4,
    clientY: box.top + 4,
    pointerType: "mouse",
  }
  if (name === "tooltip" || name === "hover-card") {
    first.dispatchEvent(new PointerEvent("pointerenter", at))
    first.dispatchEvent(new PointerEvent("pointermove", at))
    first.focus({ preventScroll: true })
  } else if (name === "toast") {
    first.click()
    await wait(200)
    // A toast leaves when its time is up: the pointer over the list holds it there.
    const list = document.querySelector<HTMLElement>(
      '[data-part="Toast.Viewport"]'
    )
    list?.dispatchEvent(new PointerEvent("pointerenter", at))
    list?.dispatchEvent(new MouseEvent("mouseenter", at))
    list?.dispatchEvent(new PointerEvent("pointermove", at))
  } else if (
    first.hasAttribute("aria-haspopup") ||
    first.getAttribute("aria-expanded") === "false"
  ) {
    first.click()
    await wait(60)
    if (first.getAttribute("aria-expanded") === "false") {
      first.focus({ preventScroll: true })
      first.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })
      )
    }
  }
}

export async function anatomy(
  name: string,
  source: string,
  hold: (top: number) => void
): Promise<void> {
  document.documentElement.dataset.view = "anatomy"
  // Outside `<body>`: a modal makes everything else in the body inert, and the names stay usable.
  const layer = document.createElement("div")
  layer.id = "anatomy"
  const drawing = document.createElementNS(SVG, "svg")
  const rest = document.createElement("div")
  rest.className = "rest"
  layer.append(drawing, rest)
  document.documentElement.append(layer)
  // Every part the demo writes: one that draws no element, or is not shown just now (a mark
  // for a choice not made), is named under the picture, so none is left out.
  const written = partsOf(source)
  // Once the frame has its size: the demo is held where it is, then opened.
  for (
    let tries = 0;
    tries < 100 &&
    !(
      window.innerHeight > 100 && document.getElementById("stage")?.offsetHeight
    );
    tries++
  )
    await new Promise((resolve) => setTimeout(resolve, 30))
  hold(64)
  await open(name)
  await wait(120)
  // Drawn as large as the frame has room for beside the names: the demos are sized in `rem`, the
  // pane they stand on too.
  const first = [...document.querySelectorAll("#stage, [data-part]")]
    .map((element) => element.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.width < window.innerWidth - 4)
  const natural =
    Math.max(...first.map((box) => box.right)) -
    Math.min(...first.map((box) => box.left))
  // Room on each side for the longest name beside its wire: a frame too narrow for both draws
  // the demo smaller, so no name lies over a part.
  await document.fonts.load('12px "JetBrains Mono Variable"').catch(() => [])
  const measure = document.createElement("canvas").getContext("2d")
  if (measure) measure.font = '12px "JetBrains Mono Variable", monospace'
  const longest = Math.max(
    0,
    ...[...document.querySelectorAll<HTMLElement>("[data-part]")]
      .filter(visible)
      .map((element) => measure?.measureText(element.dataset.part!).width ?? 0)
  )
  // The pill's padding, a short wire and the frame's margin beside the name itself.
  const beside = Math.max(160, longest + 40)
  const scale = Math.min(
    1.4,
    Math.max(0.75, (window.innerWidth - beside * 2) / Math.max(natural, 1))
  )
  document.documentElement.style.fontSize = `${Math.round(16 * scale * 10) / 10}px`
  // What is placed against a trigger is placed again at the new size.
  window.dispatchEvent(new Event("resize"))
  await wait(120)

  const names = new Map<string, HTMLElement>()
  let last = ""
  const activate = (part: string | undefined) => {
    if (part) layer.dataset.active = part
    else delete layer.dataset.active
    for (const node of layer.querySelectorAll("[data-for]"))
      node.classList.toggle(
        "active",
        (node as HTMLElement | SVGElement).dataset.for === part
      )
  }
  const nameOf = (part: string) => {
    let label = names.get(part)
    if (!label) {
      label = document.createElement("span")
      label.className = "name"
      label.dataset.for = part
      label.textContent = part
      label.addEventListener("pointerenter", () => activate(part))
      label.addEventListener("pointerleave", () => activate(undefined))
      names.set(part, label)
      layer.append(label)
    }
    return label
  }
  // The parts the frame's bottom edge holds in place (a toast in its corner, a drawer), and the
  // band they take above it: what else is drawn stands clear of that band, and the picture is
  // only as tall as the two together.
  let anchored = new Set<string>()
  let band = 0
  // The parts named in the corner, which cover the frame.
  let corner = new Set<string>()

  function draw() {
    const found = new Map<string, Element[]>()
    for (const element of document.querySelectorAll("[data-part]")) {
      if (!visible(element)) continue
      const part = (element as HTMLElement).dataset.part!
      found.set(part, [...(found.get(part) ?? []), element])
    }
    // Of a part written many times, the line goes to one in view, the first that a wire reaches
    // cleanly: an item scrolled out of its scroller is not pointed at, nor outlined outside it.
    // A part with none in view keeps them all.
    const all: Entry[] = [...found].map(([part, each]) => {
      const shown = each.filter((element) => inView(element))
      const elements = shown.length ? shown : each
      return {
        part,
        elements,
        box: inView(elements[0]!) ?? elements[0]!.getBoundingClientRect(),
      }
    })
    // A part that covers the frame (a backdrop) has no edge to draw a line to: it is named in
    // the corner, and the others are laid out without it.
    const covers = (box: DOMRect) =>
      box.width >= window.innerWidth - 4 && box.height >= window.innerHeight - 4
    const entries = all.filter(({ box }) => !covers(box))
    const whole = all.filter(({ box }) => covers(box))
    corner = new Set(whole.map(({ part }) => part))
    const key = all
      .map(
        ({ part, box }) =>
          `${part}:${Math.round(box.x)},${Math.round(box.y)},${Math.round(box.width)},${Math.round(box.height)}`
      )
      .join("|")
    if (key === last) return
    last = key
    const width = window.innerWidth
    const height = window.innerHeight
    anchored = new Set(
      held([...entries].map(({ elements }) => elements[0]!)).map(
        (element) => (element as HTMLElement).dataset.part!
      )
    )
    const list = obstacles()
    // The names stand clear of the whole demo, its own text too, not only of its parts.
    const around = document.getElementById("stage")?.getBoundingClientRect()
    const left = Math.min(
      around?.left ?? Infinity,
      ...entries.map(({ box }) => box.left)
    )
    const right = Math.max(
      around?.right ?? -Infinity,
      ...entries.map(({ box }) => box.right)
    )
    // Where the wires turn towards their parts, on each side: the lane nearest the names.
    const lane = { left: left - REACH + 10, right: right + REACH - 10 }
    // A name goes to the side its part is nearer, the two sides kept even.
    const sides: Record<Side, Route[][]> = { left: [], right: [] }
    const middle = (left + right) / 2
    // A demo against an edge of the frame (a toast in its corner) has room on one side only.
    const roomLeft = left > 140 || left >= width - right
    const roomRight = width - right > 140 || width - right > left
    const choice = new Map<Entry, Side>()
    const count: Record<Side, number> = { left: 0, right: 0 }
    for (const entry of [...entries].sort(
      (a, b) => a.box.top - b.box.top || a.box.left - b.box.left
    )) {
      const centre = entry.box.left + entry.box.width / 2
      const wanted =
        centre < middle - 4 ? "left" : centre > middle + 4 ? "right" : undefined
      const chosen: Side = !roomRight
        ? "left"
        : !roomLeft
          ? "right"
          : wanted && count[wanted] <= Math.ceil(entries.length / 2)
            ? wanted
            : count.left <= count.right
              ? "left"
              : "right"
      choice.set(entry, chosen)
      count[chosen]++
    }
    // The wires are found innermost part first, where there is least room, each clear of those
    // found before it: no two run along one another, nor cross where another way is clear.
    const wires: Obstacle[] = []
    const lines = entries.flatMap(({ elements, box }) =>
      linesOf(ringOf(elements[0]!, box))
    )
    const depth = (entry: Entry) => levels(entry.elements[0]!)
    for (const entry of [...entries].sort(
      (a, b) =>
        depth(a) - depth(b) ||
        a.box.width * a.box.height - b.box.width * b.box.height
    )) {
      const chosen = choice.get(entry)!
      const other: Side = chosen === "left" ? "right" : "left"
      // The cleanest way in: straight in from its side, else from the other, else over or under
      // what stands beside it; of a part written many times, to the first that has one. The
      // others from the same side are kept, for the names to be placed with.
      let best: Route | undefined
      const ways: Route[] = []
      for (const avoid of [[...list, ...wires], list]) {
        entry.elements.slice(0, 12).forEach((element, nth) => {
          const box = inView(element) ?? element.getBoundingClientRect()
          for (const side of [chosen, other]) {
            if (side !== chosen && !(side === "left" ? roomLeft : roomRight))
              continue
            for (const route of routes(
              avoid,
              list,
              lines,
              entry.part,
              element,
              box,
              side,
              lane[side]
            )) {
              route.cost += (side === chosen ? 0 : 8) + nth * 6
              ways.push(route)
              if (!best || route.cost < best.cost) best = route
            }
          }
        })
        if (best) break
      }
      if (!best) {
        // Nothing is clear: straight in at its side, as near level with it as the outline allows.
        const element = entry.elements[0]!
        const ring = ringOf(element, entry.box)
        const [from, to] = stretch(ring, chosen)
        const y = within(
          entry.box.top + Math.min(entry.box.height / 2, 14),
          from,
          to
        )
        best = {
          part: entry.part,
          element,
          box: entry.box,
          ring,
          side: chosen,
          t: y,
          range: [y, y],
          square: [y, y],
          tail: [onRing(ring, chosen, y)],
          cost: 1e5,
        }
        ways.push(best)
      }
      // Its runs inside the picture, for the wires found after it to keep clear of.
      const mark = document.createComment(entry.part)
      const [[x, t], ...then] = best.tail as [
        [number, number],
        ...[number, number][],
      ]
      const reach = lane[best.side]
      wires.push({
        box: new DOMRect(Math.min(x, reach), t, Math.abs(reach - x), 0),
        node: mark,
      })
      if (then.length)
        wires.push({
          box: new DOMRect(
            x,
            Math.min(t, then[0]![1]),
            0,
            Math.abs(t - then[0]![1])
          ),
          node: mark,
        })
      sides[best.side].push([
        best,
        ...ways
          .filter((route) => route !== best && route.side === best!.side)
          .sort((a, b) => a.cost - b.cost)
          .slice(0, 5),
      ])
    }
    drawing.replaceChildren()
    const kept = new Set<string>()
    const rings = entries.map(({ elements, box }) => ringOf(elements[0]!, box))
    // What a name must not lie over: the pane, the parts' outlines, the demo's controls and words.
    const taken = [
      ...(around
        ? [
            new DOMRect(
              around.left - 7,
              around.top - 7,
              around.width + 14,
              around.height + 14
            ),
          ]
        : []),
      ...rings.map(
        (ring) =>
          new DOMRect(
            ring.left,
            ring.top,
            ring.right - ring.left,
            ring.bottom - ring.top
          )
      ),
      ...list.map(({ box }) => box),
    ]
    const free = (x: number, y: number, wide: number) =>
      !taken.some(
        (box) =>
          box.left < x + wide + 3 &&
          box.right > x - 3 &&
          box.top < y + 14 &&
          box.bottom > y - 14
      )
    // The names of what the bottom edge holds stay level with it; the others stay above them and
    // above the list of what is not in the picture.
    const floor = (part: string): [number, boolean] =>
      anchored.has(part)
        ? [height - 44, true]
        : [
            height -
              44 -
              band -
              (rest.childElementCount ? rest.offsetHeight + 12 : 0),
            false,
          ]
    for (const side of ["left", "right"] as const) {
      let edge = side === "left" ? left - REACH : right + REACH
      // The lanes stay off the demo and its outlines and the pane's rim; a name that reaches as
      // far as that has none past it.
      const limit =
        side === "left"
          ? Math.min(
              (around?.left ?? Infinity) - 7,
              ...rings.map((ring) => ring.left)
            ) - 3
          : Math.max(
              (around?.right ?? -Infinity) + 7,
              ...rings.map((ring) => ring.right)
            ) + 3
      const placeOf = (part: string) => {
        const wide = nameOf(part).offsetWidth
        return side === "left"
          ? Math.max(6, edge - wide)
          : Math.min(width - 6 - wide, edge)
      }
      const blocking = ([route]: Route[]) => {
        const from = placeOf(route!.part)
        return side === "left"
          ? from + nameOf(route!.part).offsetWidth + 5 > limit
          : from - 5 < limit
      }
      // Below the names in the corner, on the left.
      const top = side === "left" && whole.length ? 26 + whole.length * GAP : 18
      // Top to bottom as their wires run in, in the order of these that crosses least: with the
      // names no lane gets past first or last, or by the top or the foot of where each runs in.
      const level = ([a]: Route[], [b]: Route[]) =>
        a!.range[0] + a!.range[1] - b!.range[0] - b!.range[1] ||
        a!.box.left - b!.box.left
      const orders = [
        [...sides[side]].sort(level),
        [...sides[side]].sort(
          (a, b) => Number(blocking(b)) - Number(blocking(a)) || level(a, b)
        ),
        [...sides[side]].sort(
          (a, b) => Number(blocking(a)) - Number(blocking(b)) || level(a, b)
        ),
        // By the top of where each may run in, then its foot: a part that holds the others
        // first, where they all run in close together (a toast).
        [...sides[side]].sort(
          ([a], [b]) => a!.range[0] - b!.range[0] || a!.range[1] - b!.range[1]
        ),
        [...sides[side]].sort(
          ([a], [b]) => a!.range[1] - b!.range[1] || a!.range[0] - b!.range[0]
        ),
      ]
      let best: (ReturnType<typeof arrange> & { order: Route[][] }) | undefined
      for (const order of orders) {
        const widths = order.map(([route]) => nameOf(route!.part).offsetWidth)
        const places = order.map(([route]) => placeOf(route!.part))
        const inners = places.map((from, at) =>
          side === "left" ? from + widths[at]! : from
        )
        const blocks = (at: number) =>
          side === "left" ? inners[at]! + 5 > limit : inners[at]! - 5 < limit
        let placed = arrange(
          order,
          places,
          widths,
          top,
          side,
          free,
          floor,
          limit,
          () => 0
        )
        // Placed again where a wire would run past a name no lane gets past, with those places
        // ruled out.
        for (let again = 0; again < 2; again++) {
          const legs = placed.rows.map((y, at) => [
            Math.min(y, placed.ins[at]!),
            Math.max(y, placed.ins[at]!),
          ])
          const passed = (at: number, y: number) =>
            blocks(at) &&
            legs.some(
              ([low, high], other) =>
                other !== at &&
                high! - low! >= 1 &&
                y - 14 < high! &&
                y + 14 > low!
            )
              ? 1e4
              : 0
          const extra = placed.rows.reduce(
            (sum, y, at) => sum + passed(at, y),
            0
          )
          if (!extra) break
          const next = arrange(
            order,
            places,
            widths,
            top,
            side,
            free,
            floor,
            limit,
            passed
          )
          if (next.cost >= placed.cost + extra) break
          placed = next
        }
        if (!best || placed.cost < best.cost) best = { ...placed, order }
      }
      const { order, rows, picks, ins } = best!
      const routed = order.map((options, at) => options[picks[at]!]!)
      const widths = routed.map((route) => nameOf(route.part).offsetWidth)
      let places = routed.map((route) => placeOf(route.part))
      let inners = places.map((from, at) =>
        side === "left" ? from + widths[at]! : from
      )
      // Each wire runs in level with its name where its part allows it; the one pointed at is
      // the one outlined at rest.
      routed.forEach((route, at) => {
        const entry = entries.find(({ part }) => part === route.part)!
        entry.elements = [
          route.element,
          ...entry.elements.filter((element) => element !== route.element),
        ]
        if (route.tail.length > 1) return
        route.t = ins[at]!
        route.tail = [onRing(route.ring, side, route.t)]
      })
      // The wires' runs up and down: two that pass one another each have a lane of their own,
      // ordered so that neither crosses the other, a lower name's lane nearer the demo when both
      // go up, an upper one's when both go down.
      const lanes = routed.map(() => 0)
      const spans = routed.map((route, at): [number, number] => [
        Math.min(route.t, rows[at]!),
        Math.max(route.t, rows[at]!),
      ])
      const passes = (a: number, b: number) =>
        spans[a]![1] - spans[a]![0] >= 1 &&
        spans[b]![1] - spans[b]![0] >= 1 &&
        spans[a]![0] < spans[b]![1] - 1 &&
        spans[b]![0] < spans[a]![1] - 1
      const up = (at: number) => routed[at]!.t < rows[at]!
      for (let at = 0; at < routed.length; at++)
        if (up(at))
          for (let before = 0; before < at; before++)
            if (up(before) && passes(at, before))
              lanes[at] = Math.max(lanes[at]!, lanes[before]! + 1)
      for (let at = routed.length - 1; at >= 0; at--)
        if (!up(at))
          for (let after = at + 1; after < routed.length; after++)
            if (!up(after) && passes(at, after))
              lanes[at] = Math.max(lanes[at]!, lanes[after]! + 1)
      // One going up past one going down, where nothing else was clear: they cross, square on,
      // rather than run along one another.
      for (let at = 0; at < routed.length; at++)
        for (let before = 0; before < at; before++)
          if (up(at) !== up(before) && passes(at, before))
            if (lanes[at] === lanes[before]) lanes[at] = lanes[before]! + 1
      const toward = side === "left" ? 1 : -1
      const beyond = (a: number, b: number) => (side === "left" ? a > b : a < b)
      const legged = (at: number) => spans[at]![1] - spans[at]![0] >= 1
      const outward = routed
        .map((_, at) => at)
        .sort((a, b) => lanes[a]! - lanes[b]!)
      let upright: boolean[] = []
      let xs: number[] = []
      // Where the lanes go for names whose side faces the demo at `edge`: where they need more
      // room than the demo leaves, the names stand further out, once.
      const lay = (outmost: number) => {
        // A name too long for its wire to leave it across, to a lane off the demo: the wire
        // leaves it from its top or its foot, inside it.
        upright = routed.map(
          (_, at) => legged(at) && beyond(inners[at]! + toward * 5, limit)
        )
        // How near the names each lane may be: past every name its run up or down passes, and
        // past its own, which it leaves across.
        const bounds = routed.map((_, at) => {
          let x = outmost
          const [low, high] = spans[at]!
          if (!legged(at)) return x
          rows.forEach((row, other) => {
            if (other !== at && row - 11 < high && row + 11 > low)
              if (beyond(inners[other]! + toward * 5, x))
                x = inners[other]! + toward * 5
          })
          if (!upright[at] && beyond(inners[at]! + toward * 5, x))
            x = inners[at]! + toward * 5
          return x
        })
        // The lanes, outermost first, each a step further in than the ones it passes; closer
        // together where the demo leaves less room.
        for (const step of [5, 4, 3]) {
          xs = []
          for (const at of outward) {
            let x = bounds[at]!
            for (const other of outward) {
              if (other === at) break
              if (lanes[other]! < lanes[at]! && passes(at, other))
                if (!beyond(x, xs[other]! + toward * (step - 0.5)))
                  x = xs[other]! + toward * step
            }
            xs[at] = x
          }
          if (!xs.some((x, at) => !upright[at] && beyond(x, limit))) break
        }
      }
      lay(lane[side])
      const over = Math.max(0, ...xs.map((x) => (x - limit) * toward))
      if (over > 0) {
        edge -= toward * over
        places = routed.map((route) => placeOf(route.part))
        inners = places.map((from, at) =>
          side === "left" ? from + widths[at]! : from
        )
        lay(lane[side] - toward * over)
      }
      routed.forEach((route, at) => {
        const y = rows[at]!
        const from = places[at]!
        kept.add(route.part)
        const label = nameOf(route.part)
        label.style.right = ""
        label.style.left = `${from}px`
        label.style.top = `${y - 11}px`
        // The side of the name that faces the demo, and the lane its wire runs up or down in.
        const inner = inners[at]!
        const [low, high] = spans[at]!
        let x = beyond(xs[at]!, limit) ? limit : xs[at]!
        if (upright[at]) x = within(x, from + 12, from + widths[at]! - 12)
        const [into, ...then] = route.tail
        let path: string
        if (high - low < 1) path = `M ${inner} ${route.t} H ${into![0]}`
        else if (upright[at])
          path = `M ${x} ${route.t < y ? y - 11 : y + 11} V ${route.t} H ${into![0]}`
        else path = `M ${inner} ${y} H ${x} V ${route.t} H ${into![0]}`
        if (then.length) path += ` V ${then[0]![1]}`
        const [dotX, dotY] = then[0] ?? into!
        // The wire is drawn twice, a light casing under a dark line, so it reads on the field
        // and on the pane alike.
        const casing = document.createElementNS(SVG, "path")
        casing.setAttribute("class", "casing")
        casing.dataset.for = route.part
        casing.setAttribute("d", path)
        const line = document.createElementNS(SVG, "path")
        line.setAttribute("class", "line")
        line.dataset.for = route.part
        line.setAttribute("d", path)
        const dot = document.createElementNS(SVG, "circle")
        dot.setAttribute("class", "dot")
        dot.dataset.for = route.part
        dot.setAttribute("cx", String(dotX))
        dot.setAttribute("cy", String(dotY))
        dot.setAttribute("r", "3")
        drawing.append(casing, line, dot)
      })
    }
    for (const entry of entries)
      entry.elements.forEach((element, nth) => {
        // What its scroller leaves in view: a list taller than its viewport is outlined where
        // it shows, not up the frame.
        const box = inView(element) ?? element.getBoundingClientRect()
        // A part that holds others is drawn further out than they are, so two outlines never
        // lie on one another; of a part written many times (an item), one is outlined at rest.
        const outline = document.createElementNS(SVG, "path")
        outline.setAttribute("class", nth ? "box more" : "box")
        outline.dataset.for = entry.part
        outline.setAttribute(
          "d",
          outlinePath(box, outOf(element), shapeOf(element, box))
        )
        drawing.prepend(outline)
      })
    whole.forEach((entry, at) => {
      kept.add(entry.part)
      const label = nameOf(entry.part)
      label.style.right = ""
      label.style.left = "12px"
      label.style.top = `${12 + at * GAP}px`
      const outline = document.createElementNS(SVG, "rect")
      outline.setAttribute("class", "box")
      outline.dataset.for = entry.part
      outline.setAttribute("x", "3")
      outline.setAttribute("y", "3")
      outline.setAttribute("width", String(width - 6))
      outline.setAttribute("height", String(height - 6))
      outline.setAttribute("rx", "12")
      drawing.prepend(outline)
    })
    for (const [part, label] of names) {
      if (kept.has(part)) continue
      label.remove()
      names.delete(part)
    }
    const none = [...written].filter((part) => !found.has(part))
    rest.replaceChildren(
      ...(none.length
        ? [
            "Not in this picture:",
            ...none.map((part) =>
              Object.assign(document.createElement("code"), {
                textContent: part,
              })
            ),
          ]
        : [])
    )
    // Above what the bottom edge holds, where there is any.
    band = Math.max(
      0,
      ...[
        ...layer.querySelectorAll<SVGGraphicsElement | HTMLElement>(
          "[data-for]"
        ),
      ]
        .filter((node) => anchored.has(node.dataset.for!))
        .map((node) => height - node.getBoundingClientRect().top + 6)
    )
    rest.style.bottom = `${10 + band}px`
    activate(layer.dataset.active)
  }

  // A part under the pointer lights its name.
  document.addEventListener("pointermove", (event) => {
    if ((event.target as Element).closest?.("#anatomy")) return
    const part = (event.target as Element).closest?.<HTMLElement>("[data-part]")
      ?.dataset.part
    if (part !== layer.dataset.active) activate(part)
  })
  draw()
  // A name too long for its side to stand beside the demo and its outlines, with room for its
  // wire: the demo is drawn smaller until it does, as far as it stays legible.
  for (let again = 0; again < 2; again++) {
    const pane = document.getElementById("stage")?.getBoundingClientRect()
    const boxes = [
      ...layer.querySelectorAll<SVGGraphicsElement>(".box:not(.more)"),
    ]
      .map((box) => box.getBoundingClientRect())
      .filter((box) => box.width < window.innerWidth - 8)
    if (pane)
      boxes.push(
        new DOMRect(
          pane.left - 7,
          pane.top - 7,
          pane.width + 14,
          pane.height + 14
        )
      )
    if (!boxes.length) break
    const left = Math.min(...boxes.map((box) => box.left))
    const right = Math.max(...boxes.map((box) => box.right))
    let short = 0
    for (const label of layer.querySelectorAll<HTMLElement>(".name")) {
      if (corner.has(label.dataset.for!)) continue
      const box = label.getBoundingClientRect()
      const room =
        box.left + box.width / 2 < (left + right) / 2
          ? left
          : window.innerWidth - right
      short = Math.max(short, box.width + 6 + 8 - room)
    }
    const now = parseFloat(document.documentElement.style.fontSize) / 16
    const next = Math.max(
      0.6,
      (now * (right - left - short * 2)) / (right - left)
    )
    if (short < 1 || next >= now - 0.01) break
    document.documentElement.style.fontSize = `${Math.round(16 * next * 10) / 10}px`
    window.dispatchEvent(new Event("resize"))
    await wait(120)
    last = ""
    draw()
  }
  // The component moves as it opens, and when the frame is resized: read again while it does.
  window.setInterval(draw, 200)
  // How tall the picture is, for the page that frames it: said once it has come to rest, and
  // again only if it grows. What the bottom edge holds is counted as the band it takes above that
  // edge, wherever the edge is, so a part placed by the frame's own height cannot chase it.
  let said = 0
  const tell = () => {
    const free = (node: Element) =>
      !anchored.has((node as HTMLElement | SVGElement).dataset.for ?? "")
    const boxes = [...layer.querySelectorAll<SVGGraphicsElement>(".box")]
      .filter(free)
      .map((box) => box.getBoundingClientRect())
      .filter((box) => box.height < window.innerHeight - 8)
    const labels = [...layer.querySelectorAll<HTMLElement>(".name")]
      .filter(free)
      .map((label) => label.getBoundingClientRect())
    if (!boxes.length && !band) return
    // The pane the demo stands on too, with its rim: what is not a part sits on it as well.
    const pane = document.getElementById("stage")?.getBoundingClientRect()
    const bottom = Math.max(
      ...boxes.map((box) => box.bottom),
      ...labels.map((box) => box.bottom),
      pane ? pane.bottom + 7 : 0
    )
    const needed = Math.ceil(
      bottom + 28 + (rest.childElementCount ? rest.offsetHeight + 22 : 0) + band
    )
    if (said && needed <= said) return
    said = needed
    window.parent.postMessage(
      { type: "kui-anatomy", name, height: needed },
      window.location.origin
    )
  }
  window.setTimeout(tell, 500)
  window.setInterval(tell, 1500)
}
