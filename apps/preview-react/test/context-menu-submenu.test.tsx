/**
 * A context menu's submenu opens where shadcn/ui's does, on Base UI and ui-sdk: 4px below the top of
 * its row.
 */
import { expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)

/** The part's top in whole pixels, once it has slid in. */
const top = (slot: string) => {
  const element = part(slot)
  if (!element || element.getAnimations().length > 0) return undefined
  return Math.round(element.getBoundingClientRect().top)
}

/** The context menu's example with its submenu open. */
async function openSubmenu(base: string) {
  const { container, errors } = await mountItem(base, "context-menu-submenu")
  const region = [...container.querySelectorAll("*")]
    .filter((element) => /right click here/i.test(element.textContent ?? ""))
    .pop()!
  await userEvent.click(region, { button: "right" })
  await expect.poll(() => part("context-menu-sub-trigger")).not.toBeNull()
  await userEvent.hover(part("context-menu-sub-trigger")!)
  await expect.poll(() => top("context-menu-sub-content")).toBeDefined()
  return { errors }
}

it.each(["base", "uisdk"])("%s: the submenu opens 4px down", async (base) => {
  const { errors } = await openSubmenu(base)
  await expect
    .poll(() => top("context-menu-sub-content"))
    .toBe(top("context-menu-sub-trigger")! + 4)
  expect(errors).toEqual([])
})
