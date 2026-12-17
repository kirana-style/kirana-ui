/**
 * A block's menu that opens as the page loads is open: a popover's controlled `open`, set in the
 * block's `onSettled`, reaches the popover.
 */
import { expect, it } from "vite-plus/test"

import { mountItem } from "./page"

it.each(["uisdk", "kirana"] as const)(
  "%s: sidebar-10's menu is open on load",
  async (base) => {
    const { errors } = await mountItem(base, "sidebar-10")
    await expect
      .poll(() => document.querySelector("[data-slot=popover-content]"))
      .not.toBeNull()
    expect(errors).toEqual([])
  }
)
