/**
 * Popups open in place and draw what they hold from the start, on every base: a drawer on its
 * edge, a context menu at the pointer, a checked item with its mark. Each is something a part tells
 * its library before the library starts: told late, or not at all, it raises no error, so pressing
 * the example pages' triggers does not show it.
 */
import { describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { BASES, mountItem } from "./page"

/** The element `selector` finds in the page, once it is there and has a box. */
async function shown(selector: string) {
  const find = () => document.querySelector<HTMLElement>(selector)
  await expect
    .poll(() => find()?.getClientRects().length ?? 0)
    .toBeGreaterThan(0)
  return find()!
}

/** An element's box as its layout places it, before any transform. */
function laidOut(element: HTMLElement) {
  const parent = element.offsetParent?.getBoundingClientRect()
  const left = (parent?.left ?? 0) + element.offsetLeft
  const top = (parent?.top ?? 0) + element.offsetTop
  return {
    right: left + element.offsetWidth,
    bottom: top + element.offsetHeight,
  }
}

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it.each([
    { item: "drawer-demo", direction: "right", side: "right" },
    { item: "drawer-example", direction: "down", side: "bottom" },
  ] as const)(
    "$item opens on its edge, $side",
    async ({ item, direction, side }) => {
      const { container } = await mountItem(base, item)
      await userEvent.click(
        container.querySelector('[data-slot="drawer-trigger"]')!
      )
      const popup = await shown('[data-slot="drawer-popup"]')
      expect(popup.dataset.swipeDirection).toBe(direction)
      // Where its layout puts it, which the slide's transform does not move: a browser that draws
      // few frames, as WebKit on CI does, may not have finished the slide when this is read.
      const edge = side === "right" ? innerWidth : innerHeight
      await expect.poll(() => laidOut(popup)[side]).toBeCloseTo(edge, 0)
    }
  )

  it("context-menu-demo opens at the pointer", async () => {
    const { container } = await mountItem(base, "context-menu-demo")
    const trigger = container.querySelector(
      '[data-slot="context-menu-trigger"]'
    )!
    let pointer = { x: 0, y: 0 }
    trigger.addEventListener("contextmenu", (event) => {
      pointer = event as MouseEvent
    })
    await userEvent.click(trigger, {
      button: "right",
      position: { x: 40, y: 30 },
    })
    const menu = await shown('[data-slot="context-menu-content"]')
    // Its corner, a few pixels off the pointer as each base places it, not off the trigger's box.
    await expect
      .poll(() => {
        const { x, y } = menu.getBoundingClientRect()
        return Math.max(Math.abs(x - pointer.x), Math.abs(y - pointer.y))
      })
      .toBeLessThanOrEqual(8)
  })

  it.each([
    {
      item: "dropdown-menu-checkboxes",
      menu: "dropdown-menu",
      checked: [true, false, false],
    },
    { item: "menubar-checkbox", menu: "menubar", checked: [false, true] },
    { item: "context-menu-demo", menu: "context-menu", checked: [true, false] },
  ])("$item draws the mark of an item that starts checked", async (menu) => {
    const { container } = await mountItem(base, menu.item)
    await userEvent.click(
      container.querySelector(`[data-slot="${menu.menu}-trigger"]`)!,
      { button: menu.menu === "context-menu" ? "right" : "left" }
    )
    await shown(`[data-slot="${menu.menu}-content"]`)
    const items = document.querySelectorAll(
      `[data-slot="${menu.menu}-checkbox-item"]`
    )
    await expect
      .poll(() =>
        [...items].map((item) => ({
          checked: item.ariaChecked,
          mark: !!item.querySelector("svg")?.getClientRects().length,
        }))
      )
      .toEqual(
        menu.checked.map((checked) => ({
          checked: String(checked),
          mark: checked,
        }))
      )
  })
})
