/**
 * Where Reka UI's and ui-sdk's context menus open, as Base UI's: 4px below the pointer, and the
 * submenu 4px below the top of its row. Ark UI's is `popup-placement.test.ts`.
 */
import { expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** The box of `slot`, in whole pixels, scaling and sliding in left out: read once it is still. */
const top = (slot: string) => {
  const element = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
  if (!element || element.getAnimations().length > 0) return undefined
  return Math.round(element.getBoundingClientRect().top)
}

it.each(["reka", "uisdk"] as const)(
  "%s/context-menu-submenu: the menu and its submenu open 4px down",
  async (base) => {
    const { container, errors } = await mountItem(base, "context-menu-submenu")
    const trigger = container.querySelector<HTMLElement>(
      '[data-slot="context-menu-trigger"]'
    )!
    let pressed = 0
    trigger.addEventListener(
      "contextmenu",
      (event) => (pressed = Math.round(event.clientY)),
      { capture: true, once: true }
    )
    await userEvent.click(trigger, { button: "right" })
    await expect.poll(() => top("context-menu-content")).toBe(pressed + 4)

    await userEvent.hover(
      document.querySelector('[data-slot="context-menu-sub-trigger"]')!
    )
    await expect
      .poll(() => top("context-menu-sub-content"))
      .toBe(top("context-menu-sub-trigger")! + 4)
    expect(errors).toEqual([])
  }
)
