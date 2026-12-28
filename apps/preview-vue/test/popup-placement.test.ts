/**
 * Where Ark UI's popups open, against Base UI's: a context menu's corner is at the pointer, back
 * inside the viewport where its side has no room and above the pointer where it has none below; its
 * submenu starts 4px below its row's top; and an `alignOffset` moves a popup aligned to its
 * trigger's end past that end. Base UI also leaves its `alignOffset` between the pointer and the
 * context menu, 4px, which Ark UI's menu cannot.
 */
import { describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** The bases whose popups are Ark UI's. */
const BASES = ["ark"] as const

/** How far a popup stays from the viewport's edges. */
const EDGE = 5

/** The box of the popup `slot`, to the pixel; nothing before it is on the page. */
function box(slot: string) {
  const popup = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
  // Its positioner's: the popup itself scales as it opens.
  const rect = popup?.parentElement?.getBoundingClientRect()
  if (!rect?.width) return undefined
  return {
    left: Math.round(rect.left),
    top: Math.round(rect.top),
    right: Math.round(rect.right),
    bottom: Math.round(rect.bottom),
  }
}

/** Mounts the context menu's example, its trigger over the whole viewport, and presses it there. */
async function press(base: (typeof BASES)[number], x: number, y: number) {
  const mounted = await mountItem(base, "context-menu-submenu")
  const trigger = mounted.container.querySelector<HTMLElement>(
    '[data-slot="context-menu-trigger"]'
  )!
  Object.assign(trigger.style, {
    position: "fixed",
    inset: "0",
    width: "auto",
    height: "auto",
    maxWidth: "none",
    aspectRatio: "auto",
  })
  // Where the engine says the press was.
  const at = { x: 0, y: 0 }
  trigger.addEventListener(
    "contextmenu",
    (event) => {
      at.x = Math.round(event.clientX)
      at.y = Math.round(event.clientY)
    },
    { capture: true, once: true }
  )
  await userEvent.click(trigger, { button: "right", position: { x, y } })
  return { ...mounted, at }
}

describe.each(BASES)("%s", (base) => {
  it("context-menu-submenu: the menu's corner is at the pointer", async () => {
    const { at, errors } = await press(base, 400, 300)
    await expect
      .poll(() => box("context-menu-content"))
      .toMatchObject({ left: at.x, top: at.y })
    expect(errors).toEqual([])
  })

  it("context-menu-submenu: at the right edge the menu moves back over the pointer", async () => {
    const { at, errors } = await press(base, innerWidth - 10, 300)
    await expect
      .poll(() => box("context-menu-content"))
      .toMatchObject({ right: innerWidth - EDGE, top: at.y })
    expect(errors).toEqual([])
  })

  it("context-menu-submenu: at the bottom edge the menu opens above the pointer", async () => {
    const { at, errors } = await press(base, 400, innerHeight - 10)
    await expect
      .poll(() => box("context-menu-content"))
      .toMatchObject({ left: at.x, bottom: at.y })
    expect(errors).toEqual([])
  })

  it("context-menu-submenu: the submenu starts 4px below its row's top", async () => {
    const { errors } = await press(base, 400, 300)
    await expect.poll(() => box("context-menu-content")).toBeDefined()
    const row = document.querySelector<HTMLElement>(
      '[data-slot="context-menu-sub-trigger"]'
    )!
    await userEvent.hover(row)
    await expect
      .poll(() => box("context-menu-sub-content")?.top)
      .toBe(Math.round(row.getBoundingClientRect().top + 4))
    expect(errors).toEqual([])
  })

  it("date-picker-input: an offset along the end moves the popup past it", async () => {
    const { container, errors } = await mountItem(base, "date-picker-input")
    const trigger = container.querySelector<HTMLElement>(
      '[aria-haspopup="dialog"]'
    )!
    await userEvent.click(trigger)
    // `align="end" alignOffset={-8}`.
    await expect
      .poll(() => box("popover-content")?.right)
      .toBe(Math.round(trigger.getBoundingClientRect().right + 8))
    expect(errors).toEqual([])
  })
})
